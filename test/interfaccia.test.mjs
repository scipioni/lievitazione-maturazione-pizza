import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { avvia } from './server.mjs';
import { readFile } from 'node:fs/promises';

let srv, browser;
before(async () => {
  srv = await avvia(new URL('../app/', import.meta.url).pathname);
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium' });
});
after(async () => { await browser.close(); await srv.chiudi(); });

async function pagina(opz = {}) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT', ...opz });
  const p = await ctx.newPage();
  if (!opz.orologioVero) await p.clock.setFixedTime(ORA_FISSA);
  const errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  await p.goto(srv.url);
  return { p, ctx, errori };
}
const imposta = async (p, id, v) => { await p.fill('#' + id, String(v)); await p.dispatchEvent('#' + id, 'input'); };
// C13: le ore si impostano dagli orari: impasto, giorno e ora del forno, poi lo slider (ore di ambiente)
const programma = async (p, frigo, ambiente, inizio = '00:00') => {
  await p.evaluate(([f, a, ini]) => {
    const q = (s) => document.querySelector(s);
    const ev = (el) => el.dispatchEvent(new Event('input', { bubbles: true }));
    q('#inizio').value = ini;
    const [h, m] = ini.split(':').map(Number);
    const min = h * 60 + m + Math.round((f + a) * 60), g = Math.floor(min / 1440), r = min % 1440;
    q('#giorno').value = String(g);
    q('#ora-forno').value = String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0');
    ev(q('#ora-forno'));
    q('#maturazione').value = String(a);
    ev(q('#maturazione'));
  }, [frigo, ambiente, inizio]);
};
const ore = async (p) => p.evaluate(() => { const b = document.querySelector('#maturazione-blocco').dataset; return [+b.frigo, +b.ambiente]; });
const ORA_FISSA = new Date('2026-12-08T10:00:00'); // martedì: il forno predefinito è mercoledì alle 20:00
const grammi = async (p, sel) => parseFloat((await p.textContent(sel)).replace(/\./g, '').replace(',', '.'));

test('il piano si aggiorna a ogni modifica', async () => {
  const { p, ctx, errori } = await pagina();
  const prima = await grammi(p, '#l-fresco');
  await programma(p, 48, 6);
  assert.ok((await grammi(p, '#l-fresco')) < prima);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('prima apertura: forno alle 20:00 con almeno 18 h, 6 h di ambiente, impasto all\'ora attuale', async () => {
  const { p, ctx, errori } = await pagina();
  assert.equal(await p.inputValue('#ora-forno'), '20:00');
  assert.equal(await p.inputValue('#giorno'), '1');
  assert.deepEqual(await ore(p), [28, 6]);
  assert.equal(await p.textContent('#uscita'), 'domani alle 14:00');
  const [ora, adesso] = await p.evaluate(() => {
    const d = new Date();
    return [document.querySelector('#inizio').value, String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')];
  });
  assert.equal(ora.slice(0, 2), adesso.slice(0, 2));
  assert.match(await p.textContent('#fine'), /alle \d\d:\d\d/);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('stima della fine: 20:00 + 24 h + 6 h = dopodomani alle 02:00', async () => {
  const { p, ctx } = await pagina();
  await programma(p, 24, 6, '20:00');
  assert.equal(await p.textContent('#fine'), 'dopodomani alle 02:00');
  assert.equal(await p.textContent('#uscita'), 'domani alle 20:00');
  await programma(p, 72, 6, '20:00');
  assert.match(await p.textContent('#fine'), /^[a-zì]+ \d+ [a-z]+\.? alle 02:00$/);
  await ctx.close();
});

test('ora d\'inizio non ripristinata, valori predefiniti con il pulsante', async () => {
  const { p, ctx } = await pagina();
  await programma(p, 48, 5, '03:07');
  await imposta(p, 'impasto', 1500);
  await p.check('input[name="lievito"][value="secco"]', { force: true });
  const dose = await p.textContent('#l-secco'), w = await p.textContent('#farina-w');
  await p.reload();
  // C14: stessa ricetta (ore, quantità, lievito, W); cambiano solo gli orari: impasto adesso (10:00), forno 53 h dopo
  assert.notEqual(await p.inputValue('#inizio'), '03:07');
  assert.equal(await p.inputValue('#inizio'), '10:00');
  assert.deepEqual(await ore(p), [48, 5]);
  assert.deepEqual([await p.inputValue('#giorno'), await p.inputValue('#ora-forno')], ['2', '15:00']);
  assert.equal(await p.textContent('#uscita'), 'dopodomani alle 10:00');
  assert.deepEqual([await p.inputValue('#impasto'), await p.textContent('#l-secco'), await p.textContent('#farina-w')], ['1500', dose, w]);
  assert.ok(await p.isChecked('input[name="lievito"][value="secco"]'));
  await p.click('#predefiniti');
  assert.deepEqual([await p.inputValue('#giorno'), await p.inputValue('#ora-forno')], ['1', '20:00']);
  assert.deepEqual(await ore(p), [28, 6]);
  await ctx.close();
});

test('passaggio a teglia: idratazione 80% e stesura', async () => {
  const { p, ctx } = await pagina();
  await p.click('text=Teglia');
  assert.equal(await p.inputValue('#idratazione'), '80');
  assert.equal(await p.locator('[data-ev="stesura"]').count(), 1);
  await ctx.close();
});

test('arrotondamento e avviso della dose piccola', async () => {
  const { p, ctx } = await pagina();
  await imposta(p, 'impasto', 300);
  assert.match(await p.textContent('#l-fresco'), /^0,\d\d g$/);
  assert.match(await p.textContent('[data-ing="farina"]'), /^\d+ g$/);
  assert.equal(await p.locator('[data-avviso="dose-piccola"]').count(), 1);
  await ctx.close();
});

test('orari assoluti con il giorno', async () => {
  const { p, ctx } = await pagina();
  await programma(p, 24, 6, '20:00');
  const forno = await p.textContent('[data-ev="forno"]');
  assert.match(forno, /02:00/);
  assert.match(forno, /\+2 g/);
  assert.match(await p.textContent('[data-ev="accensione"]'), /01:15/);
  assert.match(await p.textContent('#temp-forno'), /Forno al massimo/);
  await p.click('text=Teglia');
  assert.match(await p.textContent('#temp-forno'), /Forno a 250 °C/);
  assert.match(await p.textContent('[data-ev="forno"]'), /ripiano basso/);
  await ctx.close();
});

test('ingressi non validi: errore al posto del piano', async () => {
  const { p, ctx } = await pagina();
  await programma(p, 0, 0, '10:00');
  assert.ok(await p.isVisible('#errore'));
  assert.match(await p.textContent('#errore'), /dopo l'ora dell'impasto/);
  assert.ok(await p.isHidden('#risultati'));
  await ctx.close();
});

test('360 px senza scorrimento orizzontale, tastierino numerico, tocchi da 44 px', async () => {
  const { p, ctx } = await pagina();
  const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  assert.ok(sw <= cw, sw + ' > ' + cw);
  for (const id of ['impasto', 'idratazione', 'tAmbiente', 'tFrigo']) {
    assert.equal(await p.getAttribute('#' + id, 'inputmode'), 'decimal');
    assert.ok((await p.locator('#' + id).boundingBox()).height >= 44);
  }
  for (const id of ['giorno', 'ora-forno', 'inizio', 'maturazione']) assert.ok((await p.locator('#' + id).boundingBox()).height >= 44, id);
  await ctx.close();
});

test('ultimi valori ripristinati', async () => {
  const { p, ctx } = await pagina();
  await programma(p, 48, 4, '10:00');
  await imposta(p, 'idratazione', 70);
  await p.reload();
  assert.deepEqual(await ore(p), [48, 4]);
  assert.equal(await p.inputValue('#idratazione'), '70');
  await ctx.close();
});

test('preferite: salvare, ricaricare, caricare, sostituire, eliminare', async () => {
  const { p, ctx } = await pagina();
  await p.click('text=Teglia');
  await programma(p, 40, 6, '10:00');
  await p.fill('#nome', 'Sabato <b>teglia</b>');
  await p.click('button:has-text("Salva")');
  await p.reload();
  assert.equal(await p.locator('[data-carica]').count(), 1);
  assert.match(await p.textContent('[data-carica]'), /Sabato <b>teglia<\/b>/);
  await p.click('text=Tonda napoletana');
  await programma(p, 10, 3);
  await p.click('[data-carica="0"]');
  assert.deepEqual(await ore(p), [40, 6]);
  assert.ok(await p.isChecked('input[value="teglia"]'));
  await p.fill('#nome', 'Sabato <b>teglia</b>');
  await p.click('button:has-text("Salva")');
  assert.equal(await p.locator('[data-carica]').count(), 1);
  await p.click('[data-elimina="0"]');
  assert.equal(await p.locator('[data-carica]').count(), 0);
  // D18: nel browser resta solo il segno di cancellazione, senza osservazioni
  const salvate = await p.evaluate(() => JSON.parse(localStorage.getItem('impasto:preferite')));
  assert.ok(salvate.length === 1 && salvate[0].eliminata === true && salvate[0].osservazioni.length === 0);
  await ctx.close();
});

test('C8: le ricette salvate prima degli id restano, con le osservazioni, e si possono eliminare', async () => {
  const { p, ctx } = await pagina();
  await p.evaluate(() => localStorage.setItem('impasto:preferite', JSON.stringify([{ nome: 'Vecchia', salvata: '2026-10-01T10:00:00.000Z',
    ingressi: { tipo: 'tonda', lievito: 'fresco', impasto: 1000, idratazione: 65, tAmbiente: 20, oreFrigo: 12, tFrigo: 4, oreAmbiente: 6 },
    osservazioni: [{ id: 'v1', data: '2026-10-02T12:00:00.000Z', esito: 'giusto', voto: 4 }] }])));
  await p.reload();
  assert.match(await p.textContent('[data-carica="0"]'), /Vecchia/);
  assert.match(await p.textContent('[data-riepilogo]'), /1 osservazione/);
  await p.click('[data-osserva="0"]');
  await p.click('[data-elimina-o="0:v1"]');
  assert.match(await p.textContent('[data-riepilogo]'), /Nessuna osservazione/);
  await p.click('[data-elimina="0"]');
  assert.equal(await p.locator('[data-carica]').count(), 0);
  await ctx.close();
});

test('storage bloccato: il calcolo funziona, salvataggio segnalato', async () => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await ctx.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('bloccato', 'SecurityError'); } });
  });
  const p = await ctx.newPage();
  const errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  await p.goto(srv.url);
  assert.ok((await grammi(p, '#l-fresco')) > 0);
  assert.ok(await p.isVisible('#nota-storage'));
  assert.deepEqual(errori, []);
  await ctx.close();
});

async function salvaRicetta(p, nome) {
  await p.fill('#nome', nome);
  await p.click('button:has-text("Salva")');
}
async function osserva(p, k, { esito = 'giusto', voto, quando, ore, grammi } = {}) {
  if ((await p.locator('[data-pannello="' + k + '"]').count()) === 0) await p.click('[data-osserva="' + k + '"]');
  const f = '[data-osserva-form="' + k + '"]';
  await p.check(f + ' input[name="esito"][value="' + esito + '"]', { force: true });
  if (voto) await p.selectOption(f + ' select[name="voto"]', String(voto));
  if (quando) await p.selectOption(f + ' select[name="quando"]', quando);
  if (ore != null) await p.fill(f + ' input[name="ore"]', String(ore));
  if (grammi != null) await p.fill(f + ' input[name="lievitoGrammi"]', String(grammi));
  await p.click(f + ' button[type="submit"]');
}

test('la ricetta ricorda il lievito scelto e le quantità', async () => {
  const { p, ctx } = await pagina();
  await p.check('input[name="lievito"][value="secco"]', { force: true });
  const secco = await p.textContent('#l-secco');
  await salvaRicetta(p, 'Secco');
  const r = await p.evaluate(() => JSON.parse(localStorage.getItem('impasto:preferite'))[0]);
  assert.equal(r.ingressi.lievito, 'secco');
  assert.equal(r.quantita.lievito.toFixed(2).replace('.', ',') + ' g', secco); // sotto 1 g: centesimi (C19)
  assert.match(await p.textContent('[data-carica="0"]'), /secco attivo/);
  await ctx.close();
});

test('osservazioni multiple, stima della dose e classifica', async () => {
  const { p, ctx } = await pagina();
  await p.click('text=Teglia');
  await programma(p, 24, 5);
  await salvaRicetta(p, 'Teglia 24');
  await osserva(p, 0, { esito: 'troppo', voto: 3, quando: '-1', ore: 2 });
  await osserva(p, 0, { esito: 'giusto', voto: 5, quando: '0' });
  assert.equal(await p.locator('[data-pannello="0"] [data-osservazione]').count(), 2);
  await p.click('text=Tonda napoletana');
  await salvaRicetta(p, 'Tonda 12');
  await osserva(p, 0, { esito: 'poco', voto: 2, quando: '-1', ore: 2 });
  assert.match(await p.textContent('[data-pannello="0"]'), /il calcolo dava \+\d+% di lievito/); // solo la tonda (C19)
  await p.reload();
  const nomi = await p.locator('[data-classifica]').evaluateAll((els) => els.map((e) => e.dataset.classifica));
  assert.deepEqual(nomi, ['Teglia 24', 'Tonda 12']);
  await p.check('input[name="filtro"][value="tonda"]', { force: true });
  assert.deepEqual(await p.locator('[data-classifica]').evaluateAll((els) => els.map((e) => e.dataset.classifica)), ['Tonda 12']);
  await ctx.close();
});

// l'importazione legge il file in modo asincrono: aspetta il messaggio invece di leggerlo subito
const messaggio = async (p, re) => {
  await p.waitForFunction((s) => new RegExp(s).test(document.querySelector('#msg-scambio').textContent), re.source, { timeout: 5000 }).catch(() => {});
  return p.textContent('#msg-scambio');
};

test('esportazione JSON e CSV, reimportazione senza duplicati', async () => {
  const { p, ctx } = await pagina();
  await salvaRicetta(p, 'Da esportare');
  await osserva(p, 0, { esito: 'giusto', voto: 4, grammi: 2.5 });
  const [dj] = await Promise.all([p.waitForEvent('download'), p.click('#esporta-json')]);
  assert.match(dj.suggestedFilename(), /^impasto-ricette-\d{4}-\d\d-\d\d\.json$/);
  const percorso = await dj.path();
  const dati = JSON.parse(await readFile(percorso, 'utf8'));
  assert.equal(dati.formato, 'impasto-pizza');
  assert.equal(dati.ricette[0].osservazioni[0].lievitoGrammi, 2.5);
  const [dc] = await Promise.all([p.waitForEvent('download'), p.click('#esporta-csv')]);
  const csv = await readFile(await dc.path(), 'utf8');
  assert.equal(csv.trim().split('\r\n').length, 2);
  // reimportazione nello stesso browser: nessun duplicato
  await p.setInputFiles('#importa', percorso);
  assert.match(await messaggio(p, /0 nuove, 0 aggiornate/), /0 nuove, 0 aggiornate/);
  // importazione in un browser vuoto
  const altro = await pagina();
  await altro.p.setInputFiles('#importa', percorso);
  assert.match(await messaggio(altro.p, /1 nuove/), /1 nuove/);
  assert.equal(await altro.p.locator('[data-classifica]').count(), 1);
  await altro.p.setInputFiles('#importa', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
  assert.match(await messaggio(altro.p, /non è un'esportazione/), /non è un'esportazione/);
  await altro.ctx.close();
  // C8: cancellata e poi reimportata dal backup, torna con l'osservazione
  await p.click('[data-elimina="0"]');
  assert.equal(await p.locator('[data-carica]').count(), 0);
  await p.setInputFiles('#importa', percorso);
  assert.match(await messaggio(p, /1 nuove/), /1 nuove/);
  assert.equal(await p.locator('[data-carica]').count(), 1);
  assert.match(await p.textContent('[data-riepilogo]'), /1 osservazione/);
  await ctx.close();
});

// --- C10 farina-w-miscela (D19, D20, U12) ---
const farine = async (p, a, b) => {
  if (!(await p.evaluate(() => document.querySelector('#due-farine').open))) await p.click('#due-farine summary');
  await imposta(p, 'w1', a); await imposta(p, 'w2', b);
};

test('C10: W consigliato accanto alla farina, aggiornato a ogni modifica', async () => {
  const { p, ctx, errori } = await pagina();
  await programma(p, 24, 6);
  assert.match(await p.textContent('#farina-w'), /W 300–350/);
  assert.match(await p.textContent('#farina-w'), /indicativo/);
  await programma(p, 48, 6);
  assert.match(await p.textContent('#farina-w'), /W 333–383/);
  assert.equal(await p.locator('[data-avviso^="farina"]').count(), 0);
  await programma(p, 72, 12);
  assert.equal(await p.locator('[data-avviso="farina-oltre"]').count(), 1);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C10: «Ho due farine»: grammi di ciascuna, farine troppo deboli, valore non valido', async () => {
  const { p, ctx, errori } = await pagina();
  await programma(p, 24, 6);
  const fresco = await p.textContent('#l-fresco');
  assert.equal(await p.textContent('#miscela'), '');
  await farine(p, 240, 400);
  const g1 = await grammi(p, '[data-g1]'), g2 = await grammi(p, '[data-g2]');
  assert.equal(g1 + g2, await grammi(p, '[data-ing="farina"]'));
  assert.ok(g1 > 0 && g2 > 0 && Math.abs(+(await p.textContent('[data-w-ottenuto]')) - 325) <= 1);
  assert.equal(await p.locator('[data-solo]').count(), 0);
  // obiettivo fuori dai due W: i grammi di entrambe restano, con la spiegazione sotto
  const tutta = await grammi(p, '[data-ing="farina"]');
  await farine(p, 200, 260);
  assert.deepEqual([await grammi(p, '[data-g1]'), await grammi(p, '[data-g2]')], [0, tutta]);
  assert.match(await p.textContent('[data-solo]'), /non si raggiunge.*W 260/);
  await farine(p, 330, 400);
  assert.deepEqual([await grammi(p, '[data-g1]'), await grammi(p, '[data-g2]')], [tutta, 0]);
  assert.match(await p.textContent('[data-solo]'), /solo la farina W 330.*già nell'intervallo/);
  // un solo campo: invito a inserire l'altro
  await farine(p, 330, '');
  assert.match(await p.textContent('[data-manca]'), /anche il W dell'altra/);
  assert.equal(await p.locator('[data-g1]').count(), 0);
  await farine(p, 40, 400);
  assert.match(await p.textContent('[data-w-errore]'), /tra 90 e 450/);
  assert.equal(await p.locator('[data-avviso]').count(), 0);
  assert.equal(await p.textContent('#l-fresco'), fresco);
  assert.match(await p.textContent('#farina-w'), /W 300–350/);
  // 360 px con la sezione aperta: nessuno scorrimento orizzontale, campi da 44 px
  const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  assert.ok(sw <= cw, sw + ' > ' + cw);
  for (const id of ['w1', 'w2']) {
    assert.equal(await p.getAttribute('#' + id, 'inputmode'), 'numeric');
    assert.ok((await p.locator('#' + id).boundingBox()).height >= 44);
  }
  assert.ok((await p.locator('#due-farine summary').boundingBox()).height >= 44);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C10: i W restano alla riapertura e si salvano con la ricetta', async () => {
  const { p, ctx, errori } = await pagina();
  await programma(p, 24, 6);
  await p.fill('#nome', 'Senza farine');
  await p.click('button:has-text("Salva")');
  await farine(p, 240, 400);
  await p.reload();
  assert.deepEqual([await p.inputValue('#w1'), await p.inputValue('#w2')], ['240', '400']);
  assert.ok(await p.isVisible('#w1'), 'la sezione si riapre se i campi hanno un valore');
  assert.ok((await grammi(p, '[data-g1]')) > 0);
  await p.fill('#nome', 'Sabato');
  await p.click('button:has-text("Salva")');
  const nomi = await p.locator('[data-carica] span:first-child').allTextContents();
  const k = (n) => nomi.indexOf(n);
  // ricetta salvata prima dei W: caricandola i campi si svuotano e resta nell'elenco
  await p.click(`[data-carica="${k('Senza farine')}"]`);
  assert.deepEqual([await p.inputValue('#w1'), await p.inputValue('#w2')], ['', '']);
  assert.equal(await p.textContent('#miscela'), '');
  assert.equal(await p.locator('[data-carica]').count(), 2);
  await p.click(`[data-carica="${k('Sabato')}"]`);
  assert.deepEqual([await p.inputValue('#w1'), await p.inputValue('#w2')], ['240', '400']);
  assert.ok((await grammi(p, '[data-g2]')) > 0);
  const salvate = await p.evaluate(() => JSON.parse(localStorage.getItem('impasto:preferite')));
  assert.deepEqual(salvate.map((r) => [r.nome, r.ingressi.w1 ?? null, r.ingressi.w2 ?? null]).sort(), [['Sabato', 240, 400], ['Senza farine', null, null]]);
  // «Valori predefiniti» svuota i W
  await p.click('#predefiniti');
  assert.deepEqual([await p.inputValue('#w1'), await p.inputValue('#w2')], ['', '']);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C12: versione visibile in fondo alla pagina, uguale a quella della cache', async () => {
  const { p, ctx, errori } = await pagina();
  const sw = (await import('node:fs')).readFileSync(new URL('../app/sw.js', import.meta.url), 'utf8').match(/'impasto-v(\d+)'/)[1];
  assert.match(await p.textContent('#versione'), new RegExp('^versione ' + sw + ' · \\d{1,2} \\S+ \\d{4}$'));
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C13: ora del forno e slider della maturazione: uscita dal frigo, lievito e W si adeguano', async () => {
  const { p, ctx, errori } = await pagina();
  // martedì 10:00, forno mercoledì 20:00: 34 h in tutto
  await programma(p, 28, 6, '10:00');
  assert.equal(await p.textContent('#uscita'), 'domani alle 14:00');
  const fresco = await grammi(p, '#l-fresco'), w = await p.textContent('#farina-w');
  // più ambiente, meno frigo: si esce prima e il lievito cala (l'ambiente pesa più del frigo)
  await p.evaluate(() => { const s = document.querySelector('#maturazione'); s.value = '12'; s.dispatchEvent(new Event('input', { bubbles: true })); });
  assert.deepEqual(await ore(p), [22, 12]);
  assert.equal(await p.textContent('#uscita'), 'domani alle 08:00');
  assert.ok((await grammi(p, '#l-fresco')) < fresco);
  assert.notEqual(await p.textContent('#farina-w'), w);
  assert.match(await p.getAttribute('#maturazione', 'aria-valuetext'), /togli dal frigo domani alle 08:00/);
  // il forno si sposta, le ore di ambiente restano: cambia solo il frigo
  await p.selectOption('#giorno', '2');
  assert.deepEqual(await ore(p), [46, 12]);
  assert.equal(await p.textContent('#fine'), 'dopodomani alle 20:00');
  // forno troppo vicino: l'ambiente si accorcia al totale, niente frigo
  await p.selectOption('#giorno', '0');
  await imposta(p, 'ora-forno', '15:00');
  assert.deepEqual(await ore(p), [0, 5]);
  assert.match(await p.textContent('#uscita'), /temperatura ambiente/);
  assert.equal(await p.locator('[data-ev="uscita"]').count(), 0);
  // e torna com'era quando il forno si allontana
  await p.selectOption('#giorno', '1'); await imposta(p, 'ora-forno', '20:00');
  assert.deepEqual(await ore(p), [22, 12]);
  // trascinando: a sinistra (verso l'impasto) più frigo
  // il punto cliccato (quota da sinistra) è l'uscita dal frigo: frigo ≈ quota × 34 h; box misurato prima di ogni clic
  const clicca = async (quota) => {
    const s = p.locator('#maturazione');
    await s.scrollIntoViewIfNeeded();
    const b = await s.boundingBox();
    await p.mouse.click(b.x + b.width * quota, b.y + b.height / 2);
    await p.waitForFunction((q) => Math.abs(+document.querySelector('#maturazione-blocco').dataset.frigo - q * 34) <= 2, quota, { timeout: 2000 }).catch(() => {});
    const [f, a] = await ore(p);
    assert.ok(Math.abs(f - quota * 34) <= 2 && Number.isInteger(a * 4), `clic al ${quota * 100}% di ${JSON.stringify(b)}: frigo ${f}, ambiente ${a}`);
  };
  await clicca(0.9);
  await clicca(0.2);
  assert.match(await p.textContent('#uscita'), /:(00|15|30|45)$/);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C14: riaprendo più tardi la ricetta resta, si spostano solo gli orari', async () => {
  const { p, ctx, errori } = await pagina();
  await programma(p, 30, 7, '10:00');
  const dose = await p.textContent('#l-fresco');
  await p.clock.setFixedTime(new Date('2026-12-08T15:20:00'));
  await p.reload();
  assert.equal(await p.inputValue('#inizio'), '15:20');
  assert.deepEqual(await ore(p), [30, 7]);
  assert.deepEqual([await p.inputValue('#giorno'), await p.inputValue('#ora-forno')], ['2', '04:20']);
  assert.equal(await p.textContent('#uscita'), 'domani alle 21:20');
  assert.equal(await p.textContent('#l-fresco'), dose);
  assert.deepEqual(errori, []);
  await ctx.close();
});


// --- C15 orari-cambio-ora: orari dagli istanti assoluti, fuso Europe/Rome (criterio in openspec/changes/orari-cambio-ora/design.md) ---
const ROMA = 'Europe/Rome';
async function paginaRoma(istante, prima) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT', timezoneId: ROMA });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date(istante));
  if (prima) await p.addInitScript(prima);
  const errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  await p.goto(srv.url);
  assert.equal(await p.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone), ROMA);
  return { p, ctx, errori };
}
/** Forno e slider impostati direttamente nei campi (non con programma(), che somma minuti modulo 1440). */
async function fornoRoma(p, tipo, giorno, ora, ambiente) {
  if (tipo !== 'tonda') await p.check(`input[name="tipo"][value="${tipo}"]`, { force: true });
  await p.evaluate(([g, o, a]) => {
    const q = (s) => document.querySelector(s);
    const ev = (el) => el.dispatchEvent(new Event('input', { bubbles: true }));
    q('#giorno').value = g; ev(q('#giorno'));
    q('#ora-forno').value = o; ev(q('#ora-forno'));
    q('#maturazione').value = String(a); ev(q('#maturazione'));
  }, [String(giorno), ora, ambiente]);
}
/** Tutti i testi che il criterio controlla, in un oggetto: sul codice vecchio si vedono tutte le differenze. */
const testiRoma = (p) => p.evaluate(() => {
  const b = document.querySelector('#maturazione-blocco').dataset;
  const ev = Object.fromEntries([...document.querySelectorAll('#programma [data-ev]')].map((li) => [li.dataset.ev, li.querySelector('p.tabular-nums').textContent.trim().replace(/\s+/g, ' ')]));
  return { frigo: +b.frigo, ambiente: +b.ambiente, ev, fine: document.querySelector('#fine').textContent, uscita: document.querySelector('#uscita').textContent };
});
/** Esaminatore indipendente (punto 2): istante costante del test + ore lette dalla pagina, formattato con Intl nel fuso di Roma. */
const dataRoma = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: ROMA, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms);
const oraRoma = (ms) => new Intl.DateTimeFormat('it-IT', { timeZone: ROMA, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ms);
async function esaminaRoma(p, istante) {
  const t0 = new Date(istante).getTime();
  const righe = await p.evaluate(() => [...document.querySelectorAll('#programma [data-ev]')].map((li) => [li.dataset.ev, +li.dataset.ore, li.querySelector('p.tabular-nums').textContent.trim().replace(/\s+/g, ' ')]));
  assert.ok(righe.length >= 4);
  for (const [ev, ore, testo] of righe) {
    const ms = t0 + Math.round(ore * 60) * 60000;
    const g = Math.round((Date.parse(dataRoma(ms)) - Date.parse(dataRoma(t0))) / 86400000);
    assert.equal(testo, oraRoma(ms) + (g ? ` +${g} g` : ''), `${ev} (${ore} h)`);
  }
}
const CASI_ROMA = [
  { nome: '1 ora legale', istante: '2027-03-26T18:07:00+01:00', tipo: 'tonda', giorno: 2, ora: '23:07', ambiente: 4,
    attese: { frigo: 48, ambiente: 4, ev: { impasto: '18:07', uscita: '19:07 +2 g', staglio: '19:07 +2 g', accensione: '22:22 +2 g', forno: '23:07 +2 g' }, fine: 'dopodomani alle 23:07', uscita: 'dopodomani alle 19:07' } },
  { nome: '2 ora solare', istante: '2026-10-23T18:07:00+02:00', tipo: 'tonda', giorno: 2, ora: '23:07', ambiente: 4,
    attese: { frigo: 50, ambiente: 4, ev: { impasto: '18:07', uscita: '19:07 +2 g', staglio: '19:07 +2 g', accensione: '22:22 +2 g', forno: '23:07 +2 g' }, fine: 'dopodomani alle 23:07', uscita: 'dopodomani alle 19:07' } },
  { nome: '3 ora solare, teglia', istante: '2026-10-24T22:00:00+02:00', tipo: 'teglia', giorno: 1, ora: '12:00', ambiente: 8,
    attese: { frigo: 7, ambiente: 8, ev: { impasto: '22:00', uscita: '04:00 +1 g', staglio: '04:00 +1 g', stesura: '11:00 +1 g', accensione: '11:30 +1 g', forno: '12:00 +1 g' }, fine: 'domani alle 12:00', uscita: 'domani alle 04:00' } },
  { nome: '4 ora ripetuta', istante: '2026-10-24T22:00:00+02:00', tipo: 'tonda', giorno: 1, ora: '03:30', ambiente: 6.5,
    attese: { frigo: 0, ambiente: 6.5, ev: { impasto: '22:00', staglio: '22:30', accensione: '02:45 +1 g', forno: '03:30 +1 g' }, fine: 'domani alle 03:30', uscita: 'tutta la lievitazione a temperatura ambiente' } },
  { nome: '5 uscita prima, forno dopo (ottobre)', istante: '2026-10-24T18:00:00+02:00', tipo: 'tonda', giorno: 1, ora: '12:00', ambiente: 12,
    attese: { frigo: 7, ambiente: 12, ev: { impasto: '18:00', uscita: '01:00 +1 g', staglio: '01:00 +1 g', accensione: '11:15 +1 g', forno: '12:00 +1 g' }, fine: 'domani alle 12:00', uscita: 'domani alle 01:00' } },
  { nome: '6 uscita prima, forno dopo (marzo)', istante: '2027-03-27T18:00:00+01:00', tipo: 'tonda', giorno: 1, ora: '12:00', ambiente: 10.5,
    attese: { frigo: 6.5, ambiente: 10.5, ev: { impasto: '18:00', uscita: '00:30 +1 g', staglio: '00:30 +1 g', accensione: '11:15 +1 g', forno: '12:00 +1 g' }, fine: 'domani alle 12:00', uscita: 'domani alle 00:30' } },
];
for (const c of CASI_ROMA) {
  test(`C15 cambio dell'ora, caso ${c.nome}`, async () => {
    const { p, ctx, errori } = await paginaRoma(c.istante);
    await fornoRoma(p, c.tipo, c.giorno, c.ora, c.ambiente);
    assert.deepEqual(await testiRoma(p), c.attese);
    await esaminaRoma(p, c.istante);
    assert.deepEqual(errori, []);
    await ctx.close();
  });
}
test("C15 cambio dell'ora, caso 7 ricetta riaperta (48 + 4 h) a cavallo dell'ora legale", async () => {
  const istante = '2027-03-26T18:07:00+01:00';
  const ultimi = { tipo: 'tonda', lievito: 'fresco', impasto: 1000, idratazione: 65, tAmbiente: 20, tFrigo: 4, oreFrigo: 48, oreAmbiente: 4 };
  const { p, ctx, errori } = await paginaRoma(istante, `localStorage.setItem('impasto:ultimi', ${JSON.stringify(JSON.stringify(ultimi))})`);
  assert.deepEqual([await p.inputValue('#giorno'), await p.inputValue('#ora-forno')], ['2', '23:07']);
  assert.deepEqual(await testiRoma(p), CASI_ROMA[0].attese);
  await esaminaRoma(p, istante);
  assert.deepEqual(errori, []);
  await ctx.close();
});

// --- C16 puntata-modello: punto 8 del criterio (openspec/changes/puntata-modello/design.md) ---
const ISTANTE16 = '2026-12-10T18:00:00+01:00';
const TONDA16 = { tipo: 'tonda', lievito: 'fresco', impasto: 1000, idratazione: 65, tAmbiente: 20, tFrigo: 4 };
const campiPuntata = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(s);
  return { attiva: q('#puntata-attiva').checked, disattivata: q('#puntata-attiva').disabled, ore: q('#puntata-ore').value, pieghe: q('#puntata-pieghe').value, intervallo: q('#puntata-intervallo').value };
});
const ultimi16 = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('impasto:ultimi')));
const avvisiPuntata = (p) => p.locator('[data-avviso^="puntata"]').evaluateAll((l) => l.map((x) => x.dataset.avviso));
async function accendi(p) {
  if (!(await p.evaluate(() => document.querySelector('#puntata').open))) await p.click('#puntata summary');
  await p.check('#puntata-attiva');
}
async function puntata(p, ore, pieghe, intervallo) {
  await p.selectOption('#puntata-ore', String(ore));
  await imposta(p, 'puntata-pieghe', pieghe);
  await p.selectOption('#puntata-intervallo', String(intervallo));
}

test('C16 pagina: puntata accesa, valori dell\'utente, ricarica, frigo a zero', async () => {
  const { p, ctx, errori } = await paginaRoma(ISTANTE16);
  await fornoRoma(p, 'tonda', 2, '00:00', 6);
  const prima = await testiRoma(p);
  // non regressione
  assert.deepEqual([prima.frigo, prima.ambiente, prima.ev.impasto, prima.ev.uscita, prima.ev.forno], [24, 6, '18:00', '18:00 +1 g', '00:00 +2 g']);
  assert.equal((await ultimi16(p)).puntata, undefined);
  // nuove: all'apertura spenta
  assert.equal((await campiPuntata(p)).attiva, false);
  assert.deepEqual(await avvisiPuntata(p), []);
  await accendi(p);
  assert.deepEqual(await campiPuntata(p), { attiva: true, disattivata: false, ore: '1', pieghe: '2', intervallo: '20' });
  const con = await testiRoma(p);
  assert.equal(con.ev.frigo, '19:00');
  assert.deepEqual([con.ev.uscita, con.ev.staglio, con.ev.accensione, con.ev.forno, con.fine, con.uscita], [prima.ev.uscita, prima.ev.staglio, prima.ev.accensione, prima.ev.forno, prima.fine, prima.uscita]);
  assert.match(await p.textContent('[data-ev="frigo"]'), /🧊[\s\S]*In frigo/);
  assert.match(await p.textContent('[data-ev="impasto"]'), /Impasto e puntata[\s\S]*2 serie di pieghe ogni 20 min/);
  assert.deepEqual(await avvisiPuntata(p), ['puntata-indicativa']);
  // i valori dell'utente restano anche se cambiano slider e idratazione
  await puntata(p, 1.5, 3, 25);
  await fornoRoma(p, 'tonda', 2, '00:00', 5);
  await imposta(p, 'idratazione', 75);
  assert.deepEqual(await campiPuntata(p), { attiva: true, disattivata: false, ore: '1.5', pieghe: '3', intervallo: '25' });
  assert.deepEqual((await ultimi16(p)).puntata, { ore: 1.5, pieghe: 3, intervallo: 25 });
  await p.reload();
  assert.deepEqual(await campiPuntata(p), { attiva: true, disattivata: false, ore: '1.5', pieghe: '3', intervallo: '25' });
  assert.equal((await testiRoma(p)).ev.frigo, '19:30');
  // senza frigo: disattivata, nessun avviso, e torna com'era
  await fornoRoma(p, 'tonda', 2, '00:00', 30);
  assert.equal((await testiRoma(p)).frigo, 0);
  assert.deepEqual(await campiPuntata(p), { attiva: true, disattivata: true, ore: '1.5', pieghe: '3', intervallo: '25' });
  assert.deepEqual(await avvisiPuntata(p), []);
  assert.ok(await p.isVisible('#puntata-nota'));
  assert.match(await p.textContent('#puntata-nota'), /Serve il frigo/);
  assert.equal(await p.locator('[data-ev="frigo"]').count(), 0);
  await fornoRoma(p, 'tonda', 2, '00:00', 5);
  assert.deepEqual(await campiPuntata(p), { attiva: true, disattivata: false, ore: '1.5', pieghe: '3', intervallo: '25' });
  assert.ok(await p.isHidden('#puntata-nota'));
  assert.deepEqual(await avvisiPuntata(p), ['puntata-indicativa']);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C16 pagina: ultimi valori con una puntata non più valida', async () => {
  const ultimi = { ...TONDA16, oreFrigo: 2, oreAmbiente: 6, puntata: { ore: 1.5, pieghe: 3, intervallo: 25 } };
  const { p, ctx, errori } = await paginaRoma(ISTANTE16, `localStorage.setItem('impasto:ultimi', ${JSON.stringify(JSON.stringify(ultimi))})`);
  // non regressione
  assert.deepEqual([(await testiRoma(p)).frigo, (await testiRoma(p)).ambiente], [2, 6]);
  // nuove
  assert.deepEqual(await avvisiPuntata(p), ['puntata-non-valida']);
  assert.equal(await p.locator('[data-ev="frigo"]').count(), 0);
  assert.equal((await campiPuntata(p)).attiva, true);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C16 pagina: ricette con e senza puntata, importazione, Ripristina, 360 px', async () => {
  const { p, ctx, errori } = await paginaRoma(ISTANTE16);
  await fornoRoma(p, 'tonda', 2, '00:00', 6);
  const salvaCome = async (nome) => { await p.fill('#nome', nome); await p.click('#salva button[type="submit"]'); };
  const carica = (nome) => p.locator('[data-carica]', { hasText: nome }).click();
  await salvaCome('Senza');
  // non regressione
  assert.equal(await p.locator('[data-carica]').count(), 1);
  // nuove
  await accendi(p);
  await puntata(p, 1.5, 3, 25);
  await salvaCome('Con');
  assert.match(await p.locator('[data-carica]', { hasText: 'Con' }).textContent(), /puntata 1,5 h/);
  assert.doesNotMatch(await p.locator('[data-carica]', { hasText: 'Senza' }).textContent(), /puntata/);
  await carica('Senza');
  assert.equal((await campiPuntata(p)).attiva, false);
  assert.deepEqual(await avvisiPuntata(p), []);
  await carica('Con');
  assert.deepEqual(await campiPuntata(p), { attiva: true, disattivata: false, ore: '1.5', pieghe: '3', intervallo: '25' });
  // ricetta importata con 1,5 h
  const file = { formato: 'impasto-pizza', versione: 1, ricette: [{ id: 'imp-c16', nome: 'Importata', salvata: '2026-12-01T10:00:00.000Z', osservazioni: [],
    ingressi: { ...TONDA16, oreFrigo: 24, oreAmbiente: 6, puntata: { ore: 1.5, pieghe: 3, intervallo: 25 } } }] };
  await carica('Senza');
  await p.setInputFiles('#importa', { name: 'c16.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await carica('Importata');
  assert.deepEqual(await campiPuntata(p), { attiva: true, disattivata: false, ore: '1.5', pieghe: '3', intervallo: '25' });
  // Ripristina
  await p.click('#predefiniti');
  assert.equal((await campiPuntata(p)).attiva, false);
  // 360 px con la sezione aperta
  await accendi(p);
  await p.evaluate(() => document.querySelector('#puntata').scrollIntoView());
  const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  assert.ok(sw <= cw, sw + ' > ' + cw);
  for (const s of ['#puntata-ore', '#puntata-pieghe', '#puntata-intervallo', 'label:has(#puntata-attiva)', '#puntata summary'])
    assert.ok((await p.locator(s).boundingBox()).height >= 44, s);
  assert.deepEqual(errori, []);
  await ctx.close();
});

// --- C19 grammi-lievito-e-testi: criterio in openspec/changes/grammi-lievito-e-testi/design.md ---
// I testi si leggono con allTextContents/evaluate: un elemento che manca dà una lista vuota, non un'attesa.
const AIUTO_TONDA = 'Pronta = impasto al doppio del volume di fine impasto, frigo compreso.';
const AIUTO_TEGLIA = "Pronta = panetti pronti da stendere, secondo te. Se li hai visti raddoppiare, scrivi l'ora nelle note.";
const NOTA_TEGLIA = "Per la teglia la dose non si corregge da quest'ora.";
const FRIGO_SUBITO = "L'impasto va in frigo subito dopo l'impastamento, poi a temperatura ambiente fino al forno.";
const FRIGO_PUNTATA = "L'impasto va in frigo dopo la puntata, poi a temperatura ambiente fino al forno.";
const FRIGO_NIENTE = "L'impasto resta a temperatura ambiente fino al forno.";
const NOTA_CLASSIFICA = 'Classifica per voto medio ponderato (due voti fittizi da 3: una sola prova da 5 non vince). «Dose», solo per la tonda, è la stima di quanto il calcolo era sopra o sotto il lievito giusto, dalle ore di anticipo o ritardo.';
// ricette come le scrive la versione 12: caso A con il secco, caso D (teglia), caso B (tonda), teglia senza «Pronta»
const SECCO_V12 = '{"id":"c19-secco","nome":"Secco A","nomeIl":"2026-12-01T10:00:00.000Z","ingressi":{"tipo":"tonda","lievito":"secco","impasto":300,"idratazione":65,"tAmbiente":20,"oreFrigo":24,"tFrigo":4,"oreAmbiente":6},"quantita":{"farina":178.6,"acqua":116.1,"sale":5,"olio":0,"lievito":0.14},"salvata":"2026-12-01T10:00:00.000Z","eliminata":false,"statoIl":"2026-12-01T10:00:00.000Z","cancellataIl":null,"osservazioni":[{"id":"voto","data":"2026-12-03T11:00:00.000Z","esito":"giusto","voto":4,"lievitoTipo":"secco","lievitoGrammi":null,"scartoOre":null,"tReale":null,"farina":"","note":"","registrata":"2026-12-03T20:00:00.000Z"},{"id":"centesimi","data":"2026-12-05T11:00:00.000Z","esito":"giusto","voto":null,"lievitoTipo":"secco","lievitoGrammi":1.25,"scartoOre":null,"tReale":null,"farina":"","note":"","registrata":"2026-12-05T20:00:00.000Z"}],"eliminate":{}}';
const TEGLIA_V12 = '{"id":"c19-teglia","nome":"Teglia D","nomeIl":"2026-12-01T10:00:00.000Z","ingressi":{"tipo":"teglia","lievito":"fresco","impasto":1000,"idratazione":80,"tAmbiente":20,"oreFrigo":24,"tFrigo":4,"oreAmbiente":5},"quantita":{"farina":537.6,"acqua":430.1,"sale":11.83,"olio":16.13,"lievito":4.29},"salvata":"2026-12-01T10:00:00.000Z","eliminata":false,"statoIl":"2026-12-01T10:00:00.000Z","cancellataIl":null,"osservazioni":[{"id":"prima","data":"2026-12-03T11:00:00.000Z","esito":"troppo","voto":3,"lievitoTipo":"fresco","lievitoGrammi":null,"scartoOre":-2,"tReale":null,"farina":"","note":"","registrata":"2026-12-03T20:00:00.000Z"},{"id":"orario","data":"2026-12-05T11:00:00.000Z","esito":"giusto","voto":5,"lievitoTipo":"fresco","lievitoGrammi":null,"scartoOre":0,"tReale":null,"farina":"","note":"","registrata":"2026-12-05T20:00:00.000Z"}],"eliminate":{}}';
const TONDA_V12 = '{"id":"c19-tonda","nome":"Tonda B","nomeIl":"2026-12-01T10:00:00.000Z","ingressi":{"tipo":"tonda","lievito":"fresco","impasto":1000,"idratazione":65,"tAmbiente":20,"oreFrigo":24,"tFrigo":4,"oreAmbiente":6},"quantita":{"farina":595.3,"acqua":386.9,"sale":16.67,"olio":0,"lievito":1.14},"salvata":"2026-12-01T10:00:00.000Z","eliminata":false,"statoIl":"2026-12-01T10:00:00.000Z","cancellataIl":null,"osservazioni":[{"id":"prima","data":"2026-12-03T11:00:00.000Z","esito":"troppo","voto":3,"lievitoTipo":"fresco","lievitoGrammi":null,"scartoOre":-2,"tReale":null,"farina":"","note":"","registrata":"2026-12-03T20:00:00.000Z"},{"id":"dopo","data":"2026-12-05T11:00:00.000Z","esito":"poco","voto":4,"lievitoTipo":"fresco","lievitoGrammi":null,"scartoOre":2,"tReale":null,"farina":"","note":"","registrata":"2026-12-05T20:00:00.000Z"},{"id":"doppio","data":"2026-12-07T11:00:00.000Z","esito":"giusto","voto":5,"lievitoTipo":"fresco","lievitoGrammi":2.28,"scartoOre":0,"tReale":null,"farina":"","note":"","registrata":"2026-12-07T20:00:00.000Z"}],"eliminate":{}}';
const TEGLIA_SENZA_V12 = '{"id":"c19-senza","nome":"Teglia senza ora","nomeIl":"2026-12-01T10:00:00.000Z","ingressi":{"tipo":"teglia","lievito":"fresco","impasto":1000,"idratazione":80,"tAmbiente":20,"oreFrigo":24,"tFrigo":4,"oreAmbiente":5},"quantita":{"farina":537.6,"acqua":430.1,"sale":11.83,"olio":16.13,"lievito":4.29},"salvata":"2026-12-01T10:00:00.000Z","eliminata":false,"statoIl":"2026-12-01T10:00:00.000Z","cancellataIl":null,"osservazioni":[{"id":"senza","data":"2026-12-03T11:00:00.000Z","esito":"giusto","voto":4,"lievitoTipo":"fresco","lievitoGrammi":null,"scartoOre":null,"tReale":null,"farina":"","note":"","registrata":"2026-12-03T20:00:00.000Z"}],"eliminate":{}}';

/** Pagina con una sola ricetta già nel localStorage. */
async function paginaV12(json) {
  const x = await pagina();
  await x.p.evaluate((v) => localStorage.setItem('impasto:preferite', v), '[' + json + ']');
  await x.p.reload();
  return x;
}
const apri = (p) => p.click('[data-osserva="0"]');
const testi = async (p, sel) => (await p.locator(sel).allTextContents()).map((s) => s.trim().replace(/\s+/g, ' '));
/** Testo di ogni osservazione del pannello aperto, per id. */
const testiOsservazioni = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-osservazione]')].map((li) => [li.dataset.osservazione, li.textContent.trim().replace(/\s+/g, ' ')])));
const osservazioniSalvate = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('impasto:preferite'))[0].osservazioni);

const CASI19 = {
  A: { tipo: 'tonda', impasto: 300, idratazione: 65, frigo: 24, ambiente: 6, tAmbiente: 20 },
  B: { tipo: 'tonda', impasto: 1000, idratazione: 65, frigo: 24, ambiente: 6, tAmbiente: 20 },
  C: { tipo: 'tonda', impasto: 250, idratazione: 65, frigo: 72, ambiente: 8, tAmbiente: 26 },
  D: { tipo: 'teglia', impasto: 1000, idratazione: 80, frigo: 24, ambiente: 5, tAmbiente: 20 },
  E: { tipo: 'tonda', impasto: 873, idratazione: 65, frigo: 24, ambiente: 6, tAmbiente: 20 },
};
async function caso19(p, nome) {
  const c = CASI19[nome];
  await p.check(`input[name="tipo"][value="${c.tipo}"]`, { force: true });
  for (const k of ['impasto', 'idratazione', 'tAmbiente']) await imposta(p, k, c[k]);
  await imposta(p, 'tFrigo', 4);
  await programma(p, c.frigo, c.ambiente);
  assert.deepEqual(await ore(p), [c.frigo, c.ambiente]);
}
async function verificaPiano(t, attesi) {
  const { p, ctx, errori } = await pagina();
  for (const [nome, lieviti] of attesi) {
    await caso19(p, nome);
    for (const [id, testo] of Object.entries(lieviti)) {
      const letto = await testi(p, '#' + id);
      await t.test(`caso ${nome}, #${id}: ${testo}`, () => assert.deepEqual(letto, [testo]));
    }
  }
  assert.deepEqual(errori, []);
  await ctx.close();
}

test('C19 punto 2 (F): nel piano due decimali sotto 1 g, per ogni tipo di lievito', (t) => verificaPiano(t, [
  ['A', { 'l-fresco': '0,34 g', 'l-secco': '0,14 g', 'l-ist': '0,11 g' }],
  ['B', { 'l-secco': '0,46 g', 'l-ist': '0,38 g' }],
  ['C', { 'l-fresco': '0,09 g', 'l-secco': '0,04 g', 'l-ist': '0,03 g' }],
]));

test('C19 punto 2: nel piano un decimale da 1 g in su', (t) => verificaPiano(t, [
  ['B', { 'l-fresco': '1,1 g' }],
  ['D', { 'l-fresco': '4,3 g', 'l-secco': '1,7 g', 'l-ist': '1,4 g' }],
  ['E', { 'l-fresco': '1,0 g' }],
]));

/** Elenco, dettaglio, classifica e campo della prima ricetta, con il pannello aperto. */
async function verificaRicetta(t, p) {
  const letti = { elenco: await testi(p, '[data-carica="0"]'), dettaglio: await testi(p, '[data-pannello="0"] > p'), classifica: await testi(p, '[data-classifica]') };
  const campo = await p.locator('[data-osserva-form="0"] [name="lievitoGrammi"]').evaluateAll((l) => l.map((x) => x.value));
  for (const [dove, l] of Object.entries(letti)) await t.test(dove + ' con «0,14 g»', () => {
    assert.equal(l.length, 1);
    assert.ok(l[0].includes('0,14 g'), l[0]);
  });
  await t.test('il campo propone 0.14', () => assert.deepEqual(campo, ['0.14']));
}

test('C19 punto 3 (F): ricetta salvata con 0,14 g di secco', async (t) => {
  const { p, ctx } = await pagina();
  await caso19(p, 'A');
  await p.check('input[name="lievito"][value="secco"]', { force: true });
  await salvaRicetta(p, 'Secco A');
  await osserva(p, 0, { esito: 'giusto', voto: 4 });
  await verificaRicetta(t, p);
  await ctx.close();
});

test('C19 punto 3 (F): la stessa ricetta scritta dalla versione 12', async (t) => {
  const { p, ctx } = await paginaV12(SECCO_V12);
  await apri(p);
  await verificaRicetta(t, p);
  await ctx.close();
});

test('C19 punto 4 (F): 0,17 g si registrano con il clic e restano', async (t) => {
  const { p, ctx } = await paginaV12(SECCO_V12);
  await osserva(p, 0, { grammi: 0.17 });
  const nuove = (await osservazioniSalvate(p)).filter((o) => !['voto', 'centesimi'].includes(o.id));
  await t.test('0.17 nel localStorage', () => assert.deepEqual(nuove.map((o) => [o.lievitoGrammi, o.lievitoTipo]), [[0.17, 'secco']]));
  await p.reload();
  await apri(p);
  const dopo = Object.entries(await testiOsservazioni(p)).filter(([id]) => !['voto', 'centesimi'].includes(id)).map(([, s]) => s);
  await t.test('«0,17 g» dopo un ricaricamento', () => {
    assert.equal(dopo.length, 1, 'osservazioni nuove: ' + dopo.length);
    assert.ok(dopo[0].includes('0,17 g secco attivo'), dopo[0]);
  });
  await ctx.close();
});

test('C19 punto 4 (F): 1,25 g registrati si mostrano come sono', async () => {
  const { p, ctx } = await paginaV12(SECCO_V12);
  await apri(p);
  const { centesimi } = await testiOsservazioni(p);
  assert.ok(centesimi.includes('1,25 g secco attivo'), centesimi);
  await ctx.close();
});

test('C19 punto 4: la validazione del browser è attiva nel modulo', async () => {
  const { p, ctx } = await paginaV12(SECCO_V12);
  await apri(p);
  assert.deepEqual(await p.evaluate(() => {
    const f = document.querySelector('[data-osserva-form="0"]');
    return [f.noValidate, f.querySelector('button[type="submit"]').formNoValidate];
  }), [false, false]);
  await ctx.close();
});

test('C19 punto 5: campo non toccato: grammi nulli e dose giusta in orario', async () => {
  const { p, ctx, errori } = await pagina();
  await caso19(p, 'B');
  await salvaRicetta(p, 'Tonda B');
  await osserva(p, 0, { esito: 'giusto', quando: '0' });
  const o = await osservazioniSalvate(p);
  assert.deepEqual(o.map((x) => [x.lievitoGrammi, x.scartoOre]), [[null, 0]]);
  assert.ok((await testiOsservazioni(p))[o[0].id].includes('dose del calcolo giusta (0%)'));
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C19 punto 6 (F): teglia senza percentuale, con la frase', async (t) => {
  const { p, ctx } = await paginaV12(TEGLIA_V12);
  await apri(p);
  const oss = await testiOsservazioni(p), classifica = await testi(p, '[data-classifica]');
  for (const [id, nome] of [['prima', '2 h prima'], ['orario', 'in orario']]) {
    const nota = await testi(p, `[data-osservazione="${id}"] [data-nota-teglia]`);
    await t.test(nome + ': frase della teglia', () => assert.deepEqual(nota, [NOTA_TEGLIA]));
    await t.test(nome + ': nessun «%»', () => assert.ok(!oss[id].includes('%'), oss[id]));
  }
  await t.test('nessun «Dose:» in classifica', () => {
    assert.equal(classifica.length, 1);
    assert.ok(!classifica[0].includes('Dose:'), classifica[0]);
  });
  await ctx.close();
});

test('C19 punto 6: per la teglia restano l\'ora, il voto e gli esiti; senza «Pronta» nessuna frase', async () => {
  const { p, ctx, errori } = await paginaV12(TEGLIA_V12);
  await apri(p);
  const oss = await testiOsservazioni(p), [classifica] = await testi(p, '[data-classifica]');
  assert.ok(oss.prima.includes('pronta 2 h prima'), oss.prima);
  assert.ok(oss.orario.includes('pronta in orario'), oss.orario);
  assert.ok(classifica.includes('4 su 2 voti') && classifica.includes('esiti 0/1/1'), classifica);
  assert.deepEqual(errori, []);
  await ctx.close();
  const altra = await paginaV12(TEGLIA_SENZA_V12);
  await apri(altra.p);
  const { senza } = await testiOsservazioni(altra.p);
  assert.ok(senza.includes('Giusta') && !senza.includes(NOTA_TEGLIA), senza);
  await altra.ctx.close();
});

test('C19 punto 7: tonda invariata, percentuale in osservazione e classifica', async () => {
  const { p, ctx, errori } = await paginaV12(TONDA_V12);
  await apri(p);
  const oss = await testiOsservazioni(p), [classifica] = await testi(p, '[data-classifica]');
  assert.ok(oss.prima.includes('il calcolo dava +37% di lievito: prova -27%'), oss.prima);
  assert.ok(oss.dopo.includes('il calcolo dava -22% di lievito: prova +28%'), oss.dopo);
  assert.ok(oss.doppio.includes('il calcolo dava -50% di lievito: prova +100%'), oss.doppio);
  assert.ok(classifica.includes('Dose: il calcolo dava -12% di lievito: prova +13%'), classifica);
  assert.ok(!Object.values(oss).some((s) => s.includes(NOTA_TEGLIA)));
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C19 punto 8 (F): aiuto di «Pronta» secondo il tipo e nota sotto la classifica', async (t) => {
  for (const [tipo, json, atteso] of [['tonda', TONDA_V12, AIUTO_TONDA], ['teglia', TEGLIA_V12, AIUTO_TEGLIA]]) {
    const { p, ctx } = await paginaV12(json);
    await apri(p);
    const letti = await testi(p, '[data-osserva-form="0"] [data-aiuto-pronta]');
    await t.test('aiuto, ' + tipo, () => assert.deepEqual(letti, [atteso]));
    await ctx.close();
  }
  const { p, ctx } = await pagina();
  const nota = await testi(p, '#nota-classifica');
  await t.test('nota sotto la classifica', () => assert.deepEqual(nota, [NOTA_CLASSIFICA]));
  await ctx.close();
});

/** Nella stessa pagina: frigo, puntata valida, puntata non valida, niente frigo, di nuovo frigo. A ogni passo il paragrafo
 *  per id, quali delle tre frasi si leggono nella pagina e il programma mostrato. */
async function percorsoFrigo(p) {
  const passi = {};
  const leggi = async (nome) => {
    const pagina = (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
    passi[nome] = {
      id: await testi(p, '#nota-frigo'),
      frasi: [FRIGO_SUBITO, FRIGO_PUNTATA, FRIGO_NIENTE].filter((f) => pagina.includes(f)),
      programma: [(await ore(p))[0], await p.locator('[data-ev="frigo"]').count(), await avvisiPuntata(p)],
    };
  };
  await programma(p, 24, 6);
  await leggi('frigo');
  await accendi(p);
  await puntata(p, 1, 2, 20);
  await leggi('puntata valida');
  await puntata(p, 1, 3, 20);
  await leggi('puntata non valida');
  await programma(p, 0, 30);
  await leggi('niente frigo');
  await programma(p, 24, 6);
  await p.uncheck('#puntata-attiva');
  await leggi('di nuovo frigo');
  return passi;
}

test('C19 punto 8 (F): frase del frigo dal programma', async (t) => {
  const { p, ctx } = await pagina();
  const passi = await percorsoFrigo(p);
  for (const [nome, frase] of [['puntata valida', FRIGO_PUNTATA], ['niente frigo', FRIGO_NIENTE]])
    await t.test(nome + ', nel testo della pagina', () => assert.deepEqual(passi[nome].frasi, [frase]));
  for (const [nome, frase] of [['frigo', FRIGO_SUBITO], ['puntata valida', FRIGO_PUNTATA], ['puntata non valida', FRIGO_SUBITO], ['niente frigo', FRIGO_NIENTE], ['di nuovo frigo', FRIGO_SUBITO]])
    await t.test(nome + ', #nota-frigo', () => assert.deepEqual(passi[nome].id, [frase]));
  await ctx.close();
});

test('C19 punto 8: frase «subito» con il frigo e con la puntata non valida', async () => {
  const { p, ctx, errori } = await pagina();
  const passi = await percorsoFrigo(p);
  for (const nome of ['frigo', 'puntata non valida', 'di nuovo frigo']) assert.deepEqual(passi[nome].frasi, [FRIGO_SUBITO], nome);
  assert.deepEqual(Object.values(passi).map((x) => x.programma),
    [[24, 0, []], [24, 1, ['puntata-indicativa']], [24, 0, ['puntata-non-valida']], [0, 0, []], [24, 0, []]]);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C19 punto 10: senza account la ricetta salvata non esce dal browser', async () => {
  const { p, ctx, errori } = await pagina();
  const richieste = [];
  ctx.on('request', (r) => richieste.push(decodeURIComponent(r.url()) + ' ' + (r.postData() ?? '')));
  await caso19(p, 'B');
  await imposta(p, 'impasto', 7391.5); // riconoscibile anche negli ultimi valori
  await salvaRicetta(p, 'Zibaldone7391');
  await p.waitForTimeout(2000); // l'invio al server, con l'account, parte dopo 1,5 s
  await p.reload();
  await p.waitForTimeout(2000);
  assert.ok((await testi(p, '[data-carica="0"]'))[0].includes('Zibaldone7391'));
  assert.ok(richieste.some((r) => r.includes('/api/io')), 'richieste osservate: ' + richieste.length);
  assert.deepEqual(richieste.filter((r) => r.includes('Zibaldone7391') || r.includes('7391.5')), []);
  assert.ok((await p.evaluate(() => localStorage.getItem('impasto:ultimi'))).includes('7391.5'));
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C22 punto 11 (F): versione 19 in sw.js e ui.js', async () => {
  const leggi = (f) => readFile(new URL('../app/' + f, import.meta.url), 'utf8');
  assert.deepEqual([(await leggi('sw.js')).match(/'impasto-v(\d+)'/)?.[1], (await leggi('ui.js')).match(/VERSIONE = \{ n: (\d+)/)?.[1]], ['19', '19']);
});

test('C19 punto 11: 360 px con il modulo aperto, senza scorrimento orizzontale', async () => {
  for (const json of [TONDA_V12, TEGLIA_V12, SECCO_V12]) {
    const { p, ctx, errori } = await paginaV12(json);
    await apri(p);
    assert.equal(await p.locator('[data-osserva-form="0"]').count(), 1);
    const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    assert.ok(cw === 360 && sw <= cw, sw + ' > ' + cw);
    assert.deepEqual(errori, []);
    await ctx.close();
  }
});

// --- C22 correzioni-username-e-teglia: criterio in openspec/changes/correzioni-username-e-teglia/design.md ---
test('C22 punto 7 (F): l\'avviso della dose piccola segue il lievito scelto', async () => {
  const { p, ctx, errori } = await pagina();
  await programma(p, 24, 6);
  const avviso = async (lievito) => {
    await p.check('input[name="lievito"][value="' + lievito + '"]', { force: true });
    const l = await testi(p, '[data-avviso="dose-piccola"]');
    return l.map((s) => /lievito (.+?): .* usa (\d+) g di questa soluzione e togli (\d+) g/.exec(s)?.slice(1) ?? s);
  };
  const letti = [];
  for (const l of ['fresco', 'secco', 'istantaneo', 'fresco']) letti.push(await avviso(l));
  assert.deepEqual(letti, [[], [['secco attivo', '46', '46']], [['istantaneo', '38', '38']], []]);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('C22 punto 9: aiuto di «Pronta» con le pieghe', async (t) => {
  const PIEGHE = "Pronta = impasto al doppio del volume che aveva dopo l'ultima serie di pieghe, frigo compreso.";
  for (const [nome, json, puntata, atteso] of [
    ['(F) tonda con 3 serie', TONDA_V12, { ore: 1, pieghe: 3, intervallo: 15 }, PIEGHE],
    ['tonda con puntata senza pieghe', TONDA_V12, { ore: 1, pieghe: 0, intervallo: 15 }, AIUTO_TONDA],
    ['tonda senza puntata', TONDA_V12, undefined, AIUTO_TONDA],
    ['teglia con 3 serie', TEGLIA_V12, { ore: 1, pieghe: 3, intervallo: 15 }, AIUTO_TEGLIA],
  ]) {
    const r = JSON.parse(json);
    if (puntata) r.ingressi.puntata = puntata;
    const { p, ctx } = await paginaV12(JSON.stringify(r));
    await apri(p);
    const letti = await testi(p, '[data-osserva-form="0"] [data-aiuto-pronta]');
    const conPuntata = (await testi(p, '[data-carica="0"]'))[0].includes('puntata');
    await t.test(nome, () => { assert.equal(conPuntata, !!puntata, 'la ricetta ha la puntata'); assert.deepEqual(letti, [atteso]); });
    await ctx.close();
  }
});

test('C22 punto 10: nomi dei pulsanti usati nelle specifiche', async () => {
  const { p, ctx } = await pagina();
  assert.deepEqual([await testi(p, '#predefiniti'), await testi(p, '#esporta-json'), await testi(p, '#esporta-csv')], [['Valori predefiniti'], ['↓ JSON'], ['↓ CSV']]);
  await ctx.close();
});

// --- ore sempre a 24 ore, anche con il browser in inglese ---
test('campi orari a 24 ore con il browser in inglese: niente AM/PM', async () => {
  const { p, ctx, errori } = await pagina({ locale: 'en-US' });
  for (const id of ['inizio', 'ora-forno']) {
    assert.equal(await p.getAttribute('#' + id, 'type'), 'text');
    assert.match(await p.inputValue('#' + id), /^([01]\d|2[0-3]):[0-5]\d$/);
  }
  assert.doesNotMatch(await p.evaluate(() => document.body.innerText), /\d\s?[AP]M\b/);
  assert.deepEqual(errori, []);
  await ctx.close();
});
test('ora del forno scritta: con e senza due punti, a metà e sbagliata', async () => {
  const { p, ctx, errori } = await pagina();
  const forno = () => p.textContent('#fine');
  const scrivi = async (testo) => { await p.click('#ora-forno'); await p.keyboard.press('Control+A'); await p.keyboard.type(testo); };
  for (const [testo, atteso] of [['2135', '21:35'], ['19:05', '19:05'], ['8.30', '08:30'], ['835', '08:35'], ['7', '07:00'], ['0000', '00:00']]) {
    await scrivi(testo);
    await p.keyboard.press('Tab');
    assert.equal(await p.inputValue('#ora-forno'), atteso, testo);
    assert.equal(await forno(), 'domani alle ' + atteso, testo);
  }
  await scrivi('2135');
  assert.equal(await forno(), 'domani alle 21:35', 'subito, senza uscire dal campo');
  await scrivi('22'); // a metà: resta l'ultima ora valida
  assert.equal(await forno(), 'domani alle 21:35');
  for (const testo of ['2560', '12:75', 'abc']) {
    await scrivi(testo);
    await p.keyboard.press('Tab');
    assert.equal(await p.inputValue('#ora-forno'), '21:35', testo);
    assert.equal(await forno(), 'domani alle 21:35', testo);
  }
  await p.fill('#ora-forno', '');
  await p.keyboard.press('Tab');
  assert.equal(await p.inputValue('#ora-forno'), '20:00');
  assert.deepEqual(errori, []);
  await ctx.close();
});
