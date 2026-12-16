// Punto 3 di P-016: la guida nella copia di app/, Chromium, orologio finto.
// Uso: node prova-pagina.mjs [--variante=nome]   (punto 6: prova-wakelock.mjs)
import { chromium } from 'playwright-core';
import { mkdtemp, rm, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { avvia } from '../../test/server.mjs';
import { prepara } from './prepara.mjs';
import { TESTI } from './testi.mjs';

const arg = (n) => process.argv.find((a) => a.startsWith('--' + n + '='))?.split('=')[1];
const variante = arg('variante') ?? '';
const radice = new URL('../../', import.meta.url).pathname;
const dir = await mkdtemp(join(tmpdir(), 'p016-'));
await prepara(dir);
// CSS rigenerato con le classi della guida: sorgente del prodotto con @source sulla copia (tailwind risolve i pacchetti dalla cartella del sorgente)
const sorgente = join(new URL('.', import.meta.url).pathname, 'stile-copia.src.css');
await writeFile(sorgente, (await readFile(join(radice, 'app/stile.src.css'), 'utf8')).replace('@source "./";', `@source "${dir}";`));
execFileSync(join(radice, 'node_modules/.bin/tailwindcss'), ['-i', sorgente, '-o', join(dir, 'stile.css'), '--minify'], { cwd: radice, stdio: 'pipe' });
await rm(sorgente);
const srv = await avvia(dir);
const url = srv.url + (variante ? '?variante=' + variante : '');
const MIN = 60000, T = (s) => Date.parse(s);
const esiti = {}, fuori = {};
const nota = (k, ok, dettaglio) => { esiti[k] = ok ? true : { ok: false, dettaglio }; };

async function pagina(browser, { ora, tz = 'Europe/Rome', storageState } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT', timezoneId: tz, storageState });
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date(Date.parse(ora) - 60000) });
  await p.goto(url);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload();
  await ctx.setOffline(true);  // offline dopo la prima visita: da qui la pagina viene dal service worker del prodotto
  await p.reload();
  await p.clock.pauseAt(new Date(ora)); // orologio fermo all'ora esatta: avanza solo con fastForward e runFor
  return { ctx, p };
}
/** Programma del modulo del prodotto (C13): inizio, giorno e ora del forno, ore di ambiente. */
async function programma(p, { tipo, inizio, giorno, forno, ambiente }) {
  await p.click(tipo === 'tonda' ? 'text=Tonda napoletana' : 'text=Teglia');
  await p.evaluate(([inizio, giorno, forno, ambiente]) => {
    const q = (s) => document.querySelector(s), ev = (el) => el.dispatchEvent(new Event('input', { bubbles: true }));
    q('#inizio').value = inizio; ev(q('#inizio'));
    q('#giorno').value = String(giorno); q('#ora-forno').value = forno; ev(q('#ora-forno'));
    q('#maturazione').value = String(ambiente); ev(q('#maturazione'));
  }, [inizio, giorno, forno, ambiente]);
  return p.evaluate(() => JSON.parse(localStorage.getItem('impasto:ultimi')));
}
async function avviaGuida(p, puntata) {
  await p.selectOption('#g-puntata', String(puntata?.ore ?? 0));
  if (puntata) { await p.fill('#g-pieghe', String(puntata.pieghe)); await p.selectOption('#g-intervallo', String(puntata.intervallo)); }
  await p.click('#g-avvia');
}
const leggiGuida = (p) => p.evaluate(() => {
  const s = document.querySelector('#guida');
  return { stato: s.dataset.stato, indice: +s.dataset.indice, passi: (s.dataset.passi ?? '').split(',').filter(Boolean).map(Number),
    fare: document.querySelector('#g-fare')?.textContent ?? '', conto: document.querySelector('#g-conto')?.textContent ?? '',
    evidenziate: document.querySelectorAll('#g-vista [data-corrente]').length, ore: [...document.querySelectorAll('#g-vista [data-ora]')].map((e) => e.textContent),
    adesso: Date.now() };
});
const contoAtteso = (ms) => { const m = Math.floor(ms / MIN); if (m < 1) return 'meno di 1 min'; const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h ' + String(r).padStart(2, '0') + ' min' : r + ' min'; };

/** Segue tutti i confini senza toccare la pagina: 30 s prima la fase vecchia, entro 60 s dopo la nuova. */
const fareAtteso = (codici) => codici.map((c) => TESTI[c].fare).join(' ');
async function confini(p, attesi, nome, da = 1, a = attesi.length - 1, codici) {
  const prob = [];
  for (let k = da; k <= a; k++) {
    const ora = await p.evaluate(() => Date.now());
    await p.clock.fastForward(attesi[k] - 30000 - ora);
    let g = await leggiGuida(p);
    if (g.stato !== 'fase' || g.indice !== k - 1) prob.push(`${nome} k=${k} prima: ${g.stato} ${g.indice}`);
    if (g.conto !== contoAtteso(attesi[k] - g.adesso)) prob.push(`${nome} k=${k} conto ${g.conto}`);
    if (g.evidenziate !== 1) prob.push(`${nome} k=${k} prima: ${g.evidenziate} fasi evidenziate`);
    if (codici && g.fare !== fareAtteso(codici[k - 1])) prob.push(`${nome} k=${k} prima: fare «${g.fare}»`);
    await p.clock.runFor(60000);
    g = await leggiGuida(p);
    const fin = k === attesi.length - 1;
    if (fin ? g.stato !== 'finito' : g.stato !== 'fase' || g.indice !== k) prob.push(`${nome} k=${k} dopo: ${g.stato} ${g.indice}`);
    if (!fin && g.evidenziate !== 1) prob.push(`${nome} k=${k}: ${g.evidenziate} fasi evidenziate`);
    if (!fin && g.conto !== contoAtteso(attesi[k + 1] - g.adesso)) prob.push(`${nome} k=${k} conto dopo ${g.conto}`);
    if (codici && g.fare !== (fin ? 'Buona pizza!' : fareAtteso(codici[k]))) prob.push(`${nome} k=${k} dopo: fare «${g.fare}»`);
  }
  return prob;
}

const H1 = ['2026-12-15T18:07+01:00', '2026-12-15T18:22+01:00', '2026-12-15T18:37+01:00', '2026-12-15T18:52+01:00', '2026-12-15T19:07+01:00', '2026-12-16T18:07+01:00', '2026-12-16T21:22+01:00', '2026-12-16T22:07+01:00'].map(T);
const H2 = ['2026-12-15T18:07+01:00', '2026-12-17T18:07+01:00', '2026-12-17T19:07+01:00', '2026-12-17T19:37+01:00', '2026-12-17T20:07+01:00'].map(T);
const H4 = ['2027-03-26T18:07+01:00', '2027-03-26T18:22+01:00', '2027-03-26T18:37+01:00', '2027-03-26T18:52+01:00', '2027-03-26T19:07+01:00', '2027-03-28T19:07+02:00', '2027-03-28T22:22+02:00', '2027-03-28T23:07+02:00'].map(T);
const P1 = { ore: 1, pieghe: 3, intervallo: 15 };
// codici d'azione dei passi, dalle regole scritte in ESITO (non dalla funzione)
const C_H1 = [['impasto-puntata'], ['piega'], ['piega'], ['piega'], ['frigo'], ['uscita', 'staglio'], ['accensione'], ['forno']];
const C_H2 = [['impasto-frigo'], ['uscita', 'staglio'], ['stesura'], ['accensione'], ['forno']];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium' });
try {
  {
    // (a) H1 avviato alle 18:07, offline, tutti i confini; (d) ricarica a metà frigo; (e) dopo il forno
    const { ctx, p } = await pagina(browser, { ora: '2026-12-15T18:07:00+01:00' });
    const ult = await programma(p, { tipo: 'tonda', inizio: '18:07', giorno: 1, forno: '22:07', ambiente: 4 });
    await avviaGuida(p, P1);
    let g = await leggiGuida(p);
    nota('a-passi', g.passi.join() === H1.join() && ult.oreFrigo === 24 && ult.oreAmbiente === 4, { passi: g.passi.map((x) => new Date(x).toISOString()), F: ult.oreFrigo, A: ult.oreAmbiente });
    const prob = await confini(p, H1, 'H1', 1, 4, C_H1); // pieghe e frigo
    // (d) ricarica offline a metà frigo
    await p.clock.fastForward(T('2026-12-16T06:00+01:00') - (await p.evaluate(() => Date.now())));
    const primaR = await leggiGuida(p);
    // (i) impaginazione a metà frigo, con il riquadro della fase e i testi
    const layout = () => p.evaluate(() => ({ largo: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      bassi: [...document.querySelectorAll('#guida button, #guida select, #guida input:not([type=checkbox]), #guida label:has(input[type=checkbox])')].map((b) => [b.id || b.textContent.trim().slice(0, 20), b.getBoundingClientRect().height]).filter(([, h]) => h < 44) }));
    const layMeta = await layout();
    await p.reload();
    const dopoR = await leggiGuida(p);
    const sw = await p.evaluate(() => !!navigator.serviceWorker.controller);
    nota('d-ricarica', sw && dopoR.stato === 'fase' && dopoR.indice === 4 && primaR.indice === 4 && dopoR.conto === contoAtteso(H1[5] - dopoR.adesso) && dopoR.conto === primaR.conto && dopoR.fare === fareAtteso(C_H1[4]) && dopoR.passi.join() === H1.join(), { sw, primaR, dopoR });
    // resto dei confini di H1 dopo la ricarica
    prob.push(...await confini(p, H1, 'H1 dopo la ricarica', 5, 7, C_H1)); // uscita e staglio, accensione, forno
    nota('a-confini', prob.length === 0, prob);
    // (i) impaginazione
    const lay = await layout();
    nota('i-impaginazione', layMeta.largo && layMeta.bassi.length === 0 && lay.largo && lay.bassi.length === 0, { meta: layMeta, fine: lay });
    // (e) riaperta dopo il forno
    await p.clock.fastForward(T('2026-12-17T09:00+01:00') - (await p.evaluate(() => Date.now())));
    await p.reload();
    g = await leggiGuida(p);
    nota('e-finito', g.stato === 'finito', g.stato);
    await ctx.close();

    // (b) H2 teglia senza puntata, tutti i confini; (c) sospensione
    { const { ctx, p } = await pagina(browser, { ora: '2026-12-15T18:07:00+01:00' });
      await programma(p, { tipo: 'teglia', inizio: '18:07', giorno: 2, forno: '20:07', ambiente: 2 });
      await avviaGuida(p, null);
      const g0 = await leggiGuida(p);
      const pb = g0.passi.join() === H2.join() && g0.fare === fareAtteso(C_H2[0]) ? [] : ['passi ' + g0.passi.map((x) => new Date(x).toISOString())];
      // (c) a metà frigo: orologio fermo, salto di 3 h senza timer, poi visibilitychange
      const t0 = await p.evaluate(() => Date.now());
      await p.clock.pauseAt(t0 + 60000);
      await p.clock.setSystemTime(t0 + 60000 + 3 * 3600000);
      const ferma = await leggiGuida(p);
      await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
      const viva = await leggiGuida(p);
      const contoC = contoAtteso(H2[1] - viva.adesso);
      nota('c-sospensione', viva.stato === 'fase' && viva.indice === 0 && viva.conto === contoC && ferma.conto !== contoC, { ferma: ferma.conto, viva: viva.conto, atteso: contoC });
      await p.clock.resume();
      pb.push(...await confini(p, H2, 'H2 dopo la sospensione', 1, 4, C_H2));
      nota('b-confini', pb.length === 0, pb);
      await ctx.close(); }

    // (f) avviato 40 min dopo l'ora del modulo; (h) secondo avvio; (g) altro fuso
    { const { ctx, p } = await pagina(browser, { ora: '2026-12-15T18:07:00+01:00' });
      await programma(p, { tipo: 'tonda', inizio: '18:07', giorno: 1, forno: '22:07', ambiente: 4 });
      await p.clock.fastForward(40 * MIN);
      await avviaGuida(p, P1);
      let g = await leggiGuida(p);
      nota('f-ritardo', g.passi.join() === H1.map((x) => x + 40 * MIN).join(), g.passi.map((x) => new Date(x).toISOString()));
      const primo = await p.evaluate(() => JSON.parse(localStorage.getItem('impasto:in-corso')));
      await p.clock.fastForward(5 * MIN);
      await avviaGuida(p, null);
      const corsi = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('impasto:in-corso')).map((k) => JSON.parse(localStorage.getItem(k))));
      g = await leggiGuida(p);
      nota('h-secondo', primo?.inizio === T('2026-12-15T18:47+01:00') && primo?.puntata?.ore === 1 && corsi.length === 1 && corsi[0].puntata === null && corsi[0].inizio === T('2026-12-15T18:52+01:00') && g.passi[0] === corsi[0].inizio, corsi);
      const roma = g;
      const st = await ctx.storageState();
      await ctx.close();
      const ctx2 = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT', timezoneId: 'Europe/London', storageState: st });
      const p2 = await ctx2.newPage(); await p2.clock.install({ time: new Date(roma.adesso) }); await p2.goto(url);
      await p2.evaluate(() => navigator.serviceWorker.ready); await p2.reload(); await ctx2.setOffline(true); await p2.reload();
      const londra = await leggiGuida(p2);
      const unOraPrima = roma.ore.every((o, k) => { const [h, m] = o.slice(-5).split(':').map(Number), [h2, m2] = (londra.ore[k] ?? '').slice(-5).split(':').map(Number); return londra.ore.length === roma.ore.length && ((h * 60 + m) - (h2 * 60 + m2) + 1440) % 1440 === 60; });
      nota('g-fuso', londra.passi.join() === roma.passi.join() && unOraPrima, { roma: roma.ore, londra: londra.ore });
      await ctx2.close(); }

    // (j) H4 attraverso il cambio dell'ora
    { const { ctx, p } = await pagina(browser, { ora: '2027-03-26T18:07:00+01:00' });
      await programma(p, { tipo: 'tonda', inizio: '18:07', giorno: 2, forno: '23:07', ambiente: 4 });
      await avviaGuida(p, P1);
      const g = await leggiGuida(p);
      nota('j-ora-legale', g.passi.join() === H4.join(), g.passi.map((x) => new Date(x).toISOString()));
      // fuori criterio: come il programma del prodotto mostra lo stesso caso (forno scelto domenica 23:07)
      fuori.programmaProdottoH4 = await p.evaluate(() => [...document.querySelectorAll('#programma [data-ev]')].map((li) => li.dataset.ev + ' ' + li.querySelector('.tabular-nums').textContent.trim()));
      await ctx.close(); }
  }
} finally {
  await browser.close(); await srv.chiudi(); await rm(dir, { recursive: true, force: true });
}
const ok = Object.values(esiti).every((v) => v === true);
console.log(JSON.stringify({ variante: variante || 'nessuna', ok, esiti, fuori }, null, 1));
