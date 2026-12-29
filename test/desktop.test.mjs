import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { avvia } from './server.mjs';

// Disposizione in colonne e grafici (D30): da 1024 px in su; il programma in scala anche sul telefono.
let srv, browser;
before(async () => {
  srv = await avvia(new URL('../app/', import.meta.url).pathname);
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium' });
});
after(async () => { await browser?.close(); await srv?.chiudi(); });

async function pagina(t, width, height = 900) {
  const ctx = await browser.newContext({ viewport: { width, height }, locale: 'it-IT', timezoneId: 'Europe/Rome' });
  t.after(() => ctx.close());
  ctx.setDefaultTimeout(5000);
  const p = await ctx.newPage(), errori = [];
  await p.clock.setFixedTime(new Date('2026-12-08T10:00:00+01:00'));
  p.on('pageerror', (e) => errori.push(e.message));
  await p.goto(srv.url);
  return { p, errori };
}
const riquadro = (p, id) => p.locator(id).boundingBox();
const entro = async (p) => { const [s, c] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]); assert.ok(s <= c, s + ' > ' + c); };
/** Nessun elemento visibile esce dalla sua scheda. */
const fuoriScheda = (p) => p.evaluate(() => [...document.querySelectorAll('main > section, #risultati > section')].flatMap((s) => {
  const r = s.getBoundingClientRect();
  return [...s.querySelectorAll('input:not(.sr-only), button, p, svg, .gr-barra')]
    .filter((e) => !e.closest('#programma')) // l'elenco resta solo per i lettori di schermo
    .filter((e) => { const q = e.getBoundingClientRect(); return q.width > 0 && (q.right > r.right + 0.5 || q.left < r.left - 0.5); }).map((e) => (s.id || 'piano') + ': ' + (e.id || e.tagName));
}));

for (const [w, colonne] of [[1024, 2], [1279, 2], [1280, 3], [1920, 3]]) test(w + ' px: ' + colonne + ' colonne, niente fuori dalle schede', async (t) => {
  const { p, errori } = await pagina(t, w);
  for (const tipo of ['Tonda napoletana', 'Teglia']) {
    await p.click('text=' + tipo);
    const [a, s, r] = await Promise.all(['#pizza', '#simulatore', '#risultati'].map((id) => riquadro(p, id)));
    assert.ok(a.x + a.width <= s.x, 'modulo a sinistra del simulatore');
    if (colonne === 3) { assert.ok(s.x + s.width <= r.x, 'piano a destra'); assert.ok(Math.abs(a.y - s.y) < 1 && Math.abs(r.y - s.y) < 1, 'stessa altezza'); }
    else { assert.ok(Math.abs(r.x - s.x) < 1 && r.y + r.height <= s.y, 'piano sopra il simulatore'); assert.ok(Math.abs(a.y - r.y) < 1); }
    await entro(p);
    assert.deepEqual(await fuoriScheda(p), []);
  }
  assert.deepEqual(errori, []);
});

test('sotto 1024 px una colonna, con il solo programma in scala; allargando compaiono, stringendo spariscono', async (t) => {
  const { p, errori } = await pagina(t, 1023);
  assert.equal(await p.locator('.gr svg, .gr-barra').count(), 1);
  assert.ok(await p.isVisible('#gr-programma svg'));
  const [a, s] = [await riquadro(p, '#pizza'), await riquadro(p, '#simulatore')];
  assert.ok(Math.abs(a.x - s.x) < 1 && s.y > a.y + a.height);
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.waitForFunction(() => document.querySelectorAll('.gr svg').length === 3 && document.querySelectorAll('.gr-barra').length === 1);
  await p.setViewportSize({ width: 800, height: 900 });
  await p.waitForFunction(() => document.querySelectorAll('#gr-volume svg, #gr-cuore svg').length === 0);
  assert.equal(await p.locator('.gr svg >> visible=true').count(), 1);
  assert.equal(await p.locator('.gr-barra >> visible=true').count(), 0);
  assert.deepEqual(errori, []);
});

test('grafico, slider e tabella dicono la stessa cosa', async (t) => {
  const { p, errori } = await pagina(t, 1440);
  for (const tipo of ['Tonda napoletana', 'Teglia']) {
    await p.click('text=' + tipo);
    // clic nel grafico a tre quarti della corsa: lo slider va lì, con la maniglia sotto la linea
    const q = await riquadro(p, '#gr-volume svg'), px = q.x + 44 + (q.width - 60) * 0.75;
    await p.mouse.click(px, q.y + 150);
    const [val, max] = await p.evaluate(() => { const s = document.querySelector('#s-ora'); return [Number(s.value), Number(s.max)]; });
    assert.ok(Math.abs(val / max - 0.75) < 0.01, val + ' su ' + max);
    const linea = await riquadro(p, '#gr-volume .gr-scelta'), corsa = await riquadro(p, '#s-ora');
    assert.ok(Math.abs(linea.x - (corsa.x + 8 + (corsa.width - 16) * (val / max))) < 3, 'maniglia sotto la linea');
    // il riquadro del mirino legge gli stessi valori della pagina
    assert.equal((await p.textContent('#gr-volume .gr-riga strong')), await p.textContent('#s-volume'));
    // all'ora del forno la tabella dà il volume del cursore
    const forno = await p.evaluate(() => { const b = document.querySelector('#maturazione-blocco').dataset; return (Number(b.frigo) + Number(b.ambiente)) * 60; });
    await p.fill('#s-ora', String(forno));
    await p.click('#gr-tabella summary');
    const riga = await p.locator('#gr-righe tr').last().locator('td').allTextContents();
    assert.deepEqual([riga[0], riga[2]], ['Forno', await p.textContent('#s-volume')]);
    await p.click('#gr-tabella summary');
  }
  assert.deepEqual(errori, []);
});

test('cambiare i grammi ridisegna la curva; con grammi illeggibili sparisce e poi torna', async (t) => {
  const { p, errori } = await pagina(t, 1440);
  const curva = () => p.locator('#gr-volume .gr-volume').first().getAttribute('d');
  const prima = await curva();
  await p.fill('#s-grammi', '2,2');
  assert.notEqual(await curva(), prima);
  await p.fill('#s-grammi', 'abc');
  assert.equal(await p.locator('#simulatore .gr svg').count(), 0);
  await p.fill('#s-grammi', '1,1');
  assert.equal(await p.locator('#simulatore .gr svg').count(), 2);
  assert.deepEqual(errori, []);
});

test('tacche con le ore giuste al cambio dell\'ora, e ore relative senza ora d\'impasto', async (t) => {
  const { p, errori } = await pagina(t, 1440);
  await p.clock.setFixedTime(new Date('2027-03-27T18:00:00+01:00'));
  await p.reload();
  const tacche = () => p.locator('#gr-cuore .gr-tacca').allTextContents();
  const orologio = (await tacche()).filter((x) => x.includes(':'));
  assert.ok(orologio.length > 2 && orologio.every((x) => /^(03|06|09|12|15|18|21):00$/.test(x)), orologio.join(' '));
  await p.fill('#inizio', '');
  assert.ok((await tacche()).includes('+0 h'));
  assert.deepEqual(errori, []);
});

test('senza rete i grafici ci sono ancora', async (t) => {
  const { p, errori } = await pagina(t, 1440);
  await p.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  await p.context().setOffline(true);
  await p.reload();
  assert.equal(await p.locator('.gr svg').count(), 3);
  assert.deepEqual(errori, []);
});

for (const w of [360, 1024, 1440]) test('programma in scala a ' + w + ' px: stessi passi dell\'elenco, in ordine e senza sovrapporsi', async (t) => {
  const { p, errori } = await pagina(t, w);
  for (const [tipo, giorno, ora, ambiente, puntata] of [['Tonda napoletana', 1, '20:00', 6, false], ['Teglia', 0, '19:30', 6, true], ['Teglia', 0, '15:00', 5, false], ['Teglia', 3, '20:00', 1, true]]) {
    await p.click('text=' + tipo);
    await p.selectOption('#giorno', String(giorno)); await p.fill('#ora-forno', ora); await p.fill('#maturazione', String(ambiente));
    await p.evaluate((si) => { const c = document.querySelector('#puntata-attiva'); if (c.checked !== si) c.click(); }, puntata);
    const x = await p.evaluate(() => {
      const testi = (s) => [...document.querySelectorAll(s)].map((e) => e.textContent.trim());
      const q = document.querySelector('#gr-programma').getBoundingClientRect();
      return { nomi: testi('.gr-ev-nome'), ore: testi('.gr-ev-ora'), elenco: testi('[data-ev] p:nth-child(1)'), orari: testi('[data-ev] p:nth-child(2)'), alto: q.height, largo: q.width,
        posti: [...document.querySelectorAll('.gr-ev')].map((e) => { const r = e.getBoundingClientRect(); return [r.top - q.top, r.bottom - q.top, e.scrollWidth - e.clientWidth]; }), pieghe: document.querySelectorAll('.gr-piega').length };
    });
    assert.deepEqual([x.nomi, x.ore], [x.elenco, x.orari]);
    x.posti.forEach(([su, giu, fuori], k) => { assert.ok(su >= -0.5 && giu <= x.alto + 0.5 && fuori <= 0, tipo + ' ' + x.nomi[k] + ': ' + [su, giu, fuori, x.alto]); if (k) assert.ok(su >= x.posti[k - 1][1], x.nomi[k] + ' sopra il precedente'); });
    assert.equal(x.pieghe > 0, puntata && await p.locator('[data-ev="frigo"]').count() > 0);
    assert.deepEqual(await fuoriScheda(p), []);
  }
  assert.deepEqual(errori, []);
});

test('programma in scala: ridisegnato solo quando cambia', async (t) => {
  const { p } = await pagina(t, 360);
  await p.evaluate(() => { document.querySelector('#gr-programma svg').dataset.segno = '1'; });
  const segnato = () => p.locator('#gr-programma svg[data-segno]').count();
  await p.fill('#impasto', '1500');
  assert.equal(await segnato(), 1, 'la quantità non cambia il programma');
  await p.fill('#ora-forno', '21:15');
  assert.equal(await segnato(), 0);
  assert.match(await p.locator('.gr-ev-ora').last().textContent(), /^21:15/);
  await p.fill('#inizio', '09:00');
  assert.equal(await p.locator('.gr-ev-ora').first().textContent(), '09:00');
});
