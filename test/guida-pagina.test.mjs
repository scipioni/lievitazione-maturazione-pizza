// C17 guida-tempo-reale nella pagina (punti 4, 5, 6 d, 7 e 9 del criterio): Playwright, Chromium, 360 × 740, orologio finto.
// Attesi letterali in test/dati/guida-attesi.mjs; le varianti sbagliate sono copie di app/ modificate, mai il prodotto.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { cp, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { avvia } from './server.mjs';
import { calcola } from '../app/modello.js';
import { T, FARE, PERCHE_PUNTATA, PERCHE_PIEGA, VIETATI, VIETATI_TEGLIA, testiDi, MANO, fmtConto } from './dati/guida-attesi.mjs';

const APP = new URL('../app/', import.meta.url).pathname;
let srv, browser;
before(async () => {
  srv = await avvia(APP);
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium' });
});
after(async () => { await browser.close(); await srv.chiudi(); });

const ROMA = 'Europe/Rome';
const H1_INIZIO = T('2026-12-15T18:07:00+01:00');

/** stub: [funzione, argomento] eseguiti prima degli script della pagina. */
async function apri(url, { ora = H1_INIZIO, tz = ROMA, stub, storageState, prima } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT', timezoneId: tz, storageState, acceptDownloads: true });
  if (stub) await ctx.addInitScript(stub[0], stub[1]);
  if (prima) await prima(ctx);
  const p = await ctx.newPage();
  const errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  await p.clock.install({ time: ora });
  await p.clock.pauseAt(ora);
  await p.goto(url);
  return { ctx, p, errori };
}

const FINTO = (rifiuta) => [(rif) => {
  window.__wl = { richieste: 0, rilasci: 0, ultimo: null };
  Object.defineProperty(Navigator.prototype, 'wakeLock', { configurable: true, get: () => ({
    request: async (tipo) => {
      if (tipo !== 'screen') throw new TypeError('tipo');
      window.__wl.richieste++;
      if (rif) throw new DOMException('negato', 'NotAllowedError');
      const s = new EventTarget(); s.released = false; s.type = 'screen';
      s.release = async () => { if (s.released) return; s.released = true; window.__wl.rilasci++; s.dispatchEvent(new Event('release')); };
      window.__wl.ultimo = s; return s;
    } }) });
}, rifiuta];
const SENZA_WAKELOCK = [() => { delete Navigator.prototype.wakeLock; }, null];

/** Modulo dalle ore: ora d'impasto, giorno e ora del forno (inizio + F + A), slider; tipo e puntata facoltativi. */
async function modulo(p, { tipo = 'tonda', F, A, ini = '18:07', puntata, forno } = {}) {
  if (tipo === 'teglia') await p.click('text=Teglia');
  await p.evaluate(([f, a, ini, forno]) => {
    const q = (s) => document.querySelector(s), ev = (el) => el.dispatchEvent(new Event('input', { bubbles: true }));
    q('#inizio').value = ini;
    const [h, m] = ini.split(':').map(Number);
    const min = h * 60 + m + Math.round((f + a) * 60);
    q('#giorno').value = String(Math.floor(min / 1440));
    const r = min % 1440;
    q('#ora-forno').value = String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0');
    ev(q('#ora-forno'));
    q('#maturazione').value = String(a); ev(q('#maturazione'));
    if (forno) { q('#giorno').value = String(forno[0]); q('#ora-forno').value = forno[1]; ev(q('#ora-forno')); q('#maturazione').value = String(a); ev(q('#maturazione')); }
  }, [F, A, ini, forno]);
  if (!puntata && (await p.isChecked('#puntata-attiva'))) await p.uncheck('#puntata-attiva');
  if (puntata) {
    if (!(await p.evaluate(() => document.querySelector('#puntata').open))) await p.click('#puntata summary');
    if (!(await p.isChecked('#puntata-attiva'))) await p.check('#puntata-attiva');
    await p.selectOption('#puntata-ore', String(puntata.ore));
    await p.fill('#puntata-pieghe', String(puntata.pieghe)); await p.dispatchEvent('#puntata-pieghe', 'input');
    await p.selectOption('#puntata-intervallo', String(puntata.intervallo));
  }
}
const H1 = { F: 24, A: 4, puntata: { ore: 1, pieghe: 3, intervallo: 15 } };
const H2 = { tipo: 'teglia', F: 48, A: 2 };

const vista = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(s), t = (s) => q(s)?.textContent.trim() ?? null;
  const li = [...document.querySelectorAll('#g-passi [data-ms]')];
  return { stato: q('#guida').dataset.stato, fase: t('#g-fase'), fare: t('#g-fare'), perche: t('#g-perche'), prossimo: t('#g-prossimo'), conto: t('#g-conto'),
    correnti: document.querySelectorAll('#g-passi [data-corrente]').length, ms: li.map((x) => +x.dataset.ms),
    ore: li.map((x) => x.querySelector('[data-ora]').textContent.trim()), testo: q('#guida').textContent };
});
const visibile = (p) => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const corso = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('impasto:in-corso')));

// --- scenari (lanciano se il punto fallisce) ---

/** 4 (a), (b), (m): confini senza tocchi; perché di puntata e pieghe; nessun testo vietato. */
async function scenarioConfini(url, caso = 'H1') {
  const { ctx, p, errori } = await apri(url);
  try {
    await modulo(p, caso === 'H1' ? H1 : H2);
    await p.click('#g-avvia');
    const att = MANO[caso][2].map(([s, c]) => [T(s), c]), fareDi = (codici) => testiDi(MANO[caso][0].tipo, codici).fare;
    let v = await vista(p);
    assert.deepEqual(v.ms, att.map(([m]) => m), 'istanti dei passi');
    for (let k = 1; k < att.length; k++) {
      const [ms] = att[k];
      await p.clock.setSystemTime(ms - 45000);
      await p.clock.runFor(15000);
      v = await vista(p);
      assert.equal(v.stato, 'fase', 'prima del passo ' + k);
      assert.equal(v.fare, fareDi(att[k - 1][1]), '30 s prima vale la fase vecchia (' + k + ')');
      assert.equal(v.correnti, 1);
      if (att[k - 1][1][0] === 'impasto-puntata') assert.equal(v.perche, PERCHE_PUNTATA);
      if (att[k - 1][1][0] === 'piega') assert.equal(v.perche, PERCHE_PIEGA);
      await p.clock.runFor(60000);
      v = await vista(p);
      assert.doesNotMatch(v.testo, VIETATI);
      if (k === att.length - 1) {
        assert.equal(v.stato, 'finito'); assert.equal(v.fase, 'Finito'); assert.equal(v.correnti, 0);
      } else {
        assert.equal(v.stato, 'fase', 'dopo il passo ' + k);
        assert.equal(v.fare, fareDi(att[k][1]), 'entro 60 s la fase nuova (' + k + ')');
        assert.equal(v.correnti, 1);
        assert.equal(v.prossimo, fareDi(att[k + 1][1]));
        assert.equal(v.conto, fmtConto(att[k + 1][0] - (ms + 60000)));
        if (att[k + 1][1].includes('forno')) assert.equal(v.prossimo, 'Condisci e inforna.');
      }
    }
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
}

/** 4 (c): orari mostrati attraverso il cambio dell'ora (H5 dal modulo, H6 dal localStorage). */
async function scenarioCambioOra(url) {
  let { ctx, p, errori } = await apri(url, { ora: T('2026-10-23T18:07:00+02:00') });
  try {
    await modulo(p, { F: 48, A: 4, forno: [2, '21:07'] });   // 52 h reali: domenica alle 21:07 dopo il ritorno all'ora solare
    await p.click('#g-avvia');
    const v = await vista(p);
    assert.deepEqual(v.ms, MANO.H5[2].map(([s]) => T(s)));
    assert.deepEqual(v.ore, ['ven 18:07', 'dom 17:07 CET', 'dom 20:22', 'dom 21:07']);
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
  ({ ctx, p, errori } = await apri(url, { ora: T('2026-10-24T19:37:00+02:00') }));
  try {
    const i = { tipo: 'tonda', lievito: 'fresco', impasto: 1000, idratazione: 65, tAmbiente: 20, tFrigo: 4, oreFrigo: 0, oreAmbiente: 8 };
    await p.evaluate((c) => localStorage.setItem('impasto:in-corso', JSON.stringify(c)), { inizio: T('2026-10-24T19:37:00+02:00'), ingressi: i });
    await p.reload();
    const v = await vista(p);
    assert.deepEqual(v.ms, MANO.H6[2].map(([s]) => T(s)));
    assert.deepEqual(v.ore, ['sab 19:37', 'sab 20:07', 'dom 02:52', 'dom 02:37 CET']);
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
}

/** 4 (d): sospensione, poi visibilitychange con l'orologio fermo. */
async function scenarioSospensione(url) {
  const { ctx, p, errori } = await apri(url);
  try {
    await modulo(p, H1);
    await p.click('#g-avvia');
    await p.clock.setSystemTime(H1_INIZIO + 3 * 3600000);   // 21:07, nessun timer scatta
    await visibile(p);
    const v = await vista(p);
    assert.equal(v.fare, FARE.frigo);
    assert.equal(v.conto, '21 h 00 min');
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
}

/** 4 (e): guida.js nella cache del service worker, ricarica senza rete a metà del frigo. */
async function scenarioOffline(url) {
  const { ctx, p, errori } = await apri(url);
  try {
    await p.evaluate(() => navigator.serviceWorker.ready);
    const inCache = await p.evaluate(async () => {
      const v = (await (await fetch('sw.js')).text()).match(/'(impasto-v\d+)'/)[1];
      return !!(await caches.match(new URL('guida.js', location.href).href, { cacheName: v }));
    });
    assert.ok(inCache, 'guida.js nella cache del service worker subito dopo l\'installazione');
    await p.reload();
    await modulo(p, H1);
    await p.click('#g-avvia');
    await p.clock.setSystemTime(T('2026-12-16T06:00:00+01:00'));
    await visibile(p);
    const prima = await vista(p);
    assert.equal(prima.fare, FARE.frigo);
    await ctx.setOffline(true);
    await p.reload();
    const dopo = await vista(p);
    for (const k of ['stato', 'fase', 'fare', 'conto', 'ms']) assert.deepEqual(dopo[k], prima[k], k);
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
}

/** Punto 5: l'impasto in corso non entra in ultimi valori, preferite, esportazioni e sincronizzazione. */
async function scenarioDispositivo(url) {
  const corpi = [];
  let n = 0;
  const prima = async (ctx) => {
    await ctx.route('**/api/io', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ nome: 'Prova' }) }));
    await ctx.route('**/api/sync', (r) => {
      corpi.push(r.request().postData());
      n++;
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ epoca: 'e' + n, cursore: n, oraServer: H1_INIZIO, ricette: [], altro: false }) });
    });
  };
  const { ctx, p, errori } = await apri(url, { prima });
  try {
    await modulo(p, H1);
    await p.fill('#nome', 'Prova guida');
    await p.click('#salva button[type=submit]');
    const leggiDati = () => p.evaluate(() => [localStorage.getItem('impasto:ultimi'), localStorage.getItem('impasto:preferite')]);
    const esporta = async (id) => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(id)]); return readFile(await d.path(), 'utf8'); };
    const datiPrima = await leggiDati(), jsonPrima = await esporta('#esporta-json'), csvPrima = await esporta('#esporta-csv');
    await p.click('#g-avvia');
    const inizio = String((await corso(p)).inizio);
    assert.deepEqual(await leggiDati(), datiPrima, 'ultimi valori e preferite invariati');
    const jsonDopo = await esporta('#esporta-json'), csvDopo = await esporta('#esporta-csv');
    assert.equal(jsonDopo, jsonPrima); assert.equal(csvDopo, csvPrima);
    assert.ok(!jsonDopo.includes(inizio) && !csvDopo.includes(inizio));
    corpi.length = 0;
    await p.click('#account [data-azione="sincronizza"]');
    await p.waitForFunction(() => /Sincronizzato/.test(document.querySelector('[data-stato-sync]')?.textContent ?? ''));
    assert.ok(corpi.some((c) => JSON.parse(c).ricette.length >= 1), 'almeno un invio con una ricetta');
    for (const c of corpi) assert.ok(!c.includes(inizio), 'l\'impasto in corso non si sincronizza');
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
}

test('punto 4 (a), (m): H1 dal modulo, ogni confine senza tocchi', () => scenarioConfini(srv.url, 'H1'));
test('punto 4 (b): H2 della teglia dal modulo', () => scenarioConfini(srv.url, 'H2'));
test('C22 punto 5 (F): un impasto in corso salvato dalla versione 14 mostra i testi della teglia', async (t) => {
  for (const caso of ['H2', 'H7', 'B1', 'B4', 'B5']) await t.test(caso, async () => {
    const [i, ini, att] = MANO[caso], { ctx, p, errori } = await apri(srv.url, { ora: T(ini) });
    try {
      await p.evaluate((c) => localStorage.setItem('impasto:in-corso', JSON.stringify(c)), { inizio: T(ini), ingressi: { ...i, lievito: 'fresco' } });
      await p.reload();
      for (const [s, codici] of att) {
        await p.clock.setSystemTime(T(s));
        await visibile(p);
        const v = await vista(p);
        assert.deepEqual(v.ms, att.map(([x]) => T(x)));
        assert.doesNotMatch(v.testo, VIETATI_TEGLIA);
        if (codici[0] !== 'forno') assert.deepEqual({ fare: v.fare, perche: v.perche }, testiDi('teglia', codici), codici.join('+'));
      }
      assert.deepEqual(errori, []);
    } finally { await ctx.close(); }
  });
});
test('punto 4 (c): orari attraverso il cambio dell\'ora', () => scenarioCambioOra(srv.url));
test('punto 4 (d): ritorno dopo la sospensione', () => scenarioSospensione(srv.url));
test('punto 4 (e): ricarica senza rete', () => scenarioOffline(srv.url));
test('punto 5: l\'impasto in corso resta nel dispositivo', () => scenarioDispositivo(srv.url));

test('punto 4 (f), (g), (h): avvio in ritardo, altri fusi, modulo cambiato dopo l\'avvio', async () => {
  const { ctx, p, errori } = await apri(srv.url, { ora: H1_INIZIO + 40 * 60000 });
  try {
    await modulo(p, H1);   // ora d'impasto del modulo 18:07, avvio alle 18:47
    await p.click('#g-avvia');
    const att = MANO.H1[2].map(([s]) => T(s) + 40 * 60000);
    assert.deepEqual((await vista(p)).ms, att);
    await p.fill('#idratazione', '70'); await p.dispatchEvent('#idratazione', 'input');
    await p.evaluate(() => { const s = document.querySelector('#maturazione'); s.value = '6'; s.dispatchEvent(new Event('input', { bubbles: true })); });
    await p.selectOption('#puntata-ore', '2');
    assert.deepEqual((await vista(p)).ms, att, 'modulo cambiato: passi invariati');
    const stato = await ctx.storageState();
    for (const [tz, ore] of [['Asia/Tokyo', ['mer 02:47', 'mer 03:02', 'mer 03:17', 'mer 03:32', 'mer 03:47', 'gio 02:47', 'gio 06:02', 'gio 06:47']],
      ['Asia/Kolkata', ['mar 23:17', 'mar 23:32', 'mar 23:47', 'mer 00:02', 'mer 00:17', 'mer 23:17', 'gio 02:32', 'gio 03:17']]]) {
      const altro = await apri(srv.url, { tz, storageState: stato, ora: H1_INIZIO + 3600000 });
      const v = await vista(altro.p);
      assert.deepEqual(v.ms, att, tz);
      assert.deepEqual(v.ore, ore, tz);
      assert.deepEqual(altro.errori, []);
      await altro.ctx.close();
    }
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
});

test('punto 4 (i), (j), (k), (l): termina, avvio non disponibile, non iniziato, 360 px', async () => {
  const { ctx, p, errori } = await apri(srv.url);
  try {
    // (j) forno prima dell'impasto, poi puntata non valida
    await p.evaluate(() => { const q = (s) => document.querySelector(s); q('#inizio').value = '18:07'; q('#giorno').value = '0'; q('#ora-forno').value = '17:00'; q('#ora-forno').dispatchEvent(new Event('input', { bubbles: true })); });
    assert.ok(await p.isDisabled('#g-avvia'), 'forno prima dell\'impasto');
    await modulo(p, { F: 3, A: 4, puntata: { ore: 3, pieghe: 2, intervallo: 20 } });
    assert.equal(await p.locator('[data-avviso="puntata-non-valida"]').count(), 1);
    assert.ok(await p.isDisabled('#g-avvia'), 'puntata non valida');
    assert.ok(await p.isVisible('#g-motivo'));
    assert.match(await p.textContent('#g-motivo'), /puntata/i);
    // (l) prima dell'avvio
    const alto = (s) => p.evaluate((s) => document.querySelector(s).closest('label, button').getBoundingClientRect().height, s);
    await modulo(p, H1);
    assert.ok(await p.isEnabled('#g-avvia'));
    assert.ok((await alto('#g-avvia')) >= 44);
    await p.click('#g-avvia');
    // (i)
    assert.ok(!(await p.isVisible('#g-avvia')), 'avvio nascosto con un impasto in corso');
    const ms = (await vista(p)).ms;
    p.once('dialog', (d) => d.dismiss());
    await p.click('#g-termina');
    assert.deepEqual((await vista(p)).ms, ms, 'termina annullato: l\'impasto resta');
    // (l) con l'impasto in corso
    for (const s of ['#g-calendario', '#g-termina']) assert.ok((await alto(s)) >= 44, s);
    if (await p.locator('#g-schermo').isVisible()) assert.ok((await alto('#g-schermo')) >= 44, 'etichetta di Schermo acceso');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'nessuno scorrimento orizzontale');
    // (k)
    await p.clock.setSystemTime(H1_INIZIO - 5 * 60000);
    await visibile(p);
    assert.equal((await vista(p)).stato, 'prima');
    assert.equal(await p.textContent('#g-fase'), 'Non ancora iniziato');
    await p.clock.setSystemTime(H1_INIZIO);
    p.once('dialog', (d) => d.accept());
    await p.click('#g-termina');
    assert.equal((await vista(p)).stato, 'nessuno');
    assert.ok(await p.isVisible('#g-avvia'));
    await p.reload();
    await modulo(p, H2);
    await p.click('#g-avvia');
    await p.reload();
    assert.deepEqual((await vista(p)).ms, MANO.H2[2].map(([s]) => T(s)), 'solo il nuovo impasto');
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
});

test('punto 6 (d): «Aggiungi al calendario» scarica il file della guida', async () => {
  const { ctx, p, errori } = await apri(srv.url);
  try {
    await modulo(p, H1);
    await p.click('#g-avvia');
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('#g-calendario')]);
    assert.equal(d.suggestedFilename(), 'impasto.ics');
    const testo = await readFile(await d.path(), 'utf8');
    const c = await corso(p), adesso = await p.evaluate(() => Date.now());
    const G = await import(pathToFileURL(join(APP, 'guida.js')));
    assert.equal(testo, G.ics(G.passi(calcola(c.ingressi), c.inizio), { adesso, id: 'impasto-' + c.inizio }));
    assert.equal((testo.match(/BEGIN:VEVENT/g) ?? []).length, 8);
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
});

test('punto 7: schermo acceso', async () => {
  let { ctx, p, errori } = await apri(srv.url, { stub: FINTO(false) });
  const wl = () => p.evaluate(() => ({ richieste: window.__wl.richieste, rilasci: window.__wl.rilasci }));
  try {
    await modulo(p, H1); await p.click('#g-avvia');
    await p.check('#g-schermo');
    await p.waitForFunction(() => window.__wl.richieste === 1);
    // il browser rilascia (pagina nascosta), poi la pagina torna visibile
    await p.evaluate(() => { const s = window.__wl.ultimo; s.released = true; s.dispatchEvent(new Event('release')); });
    await visibile(p);
    await p.waitForFunction(() => window.__wl.richieste === 2);
    await p.uncheck('#g-schermo');
    await p.waitForFunction(() => window.__wl.rilasci === 1);
    await visibile(p);
    await new Promise((r) => setTimeout(r, 300));   // tempo vero: con l'orologio finto fermo requestAnimationFrame non arriva
    assert.deepEqual(await wl(), { richieste: 2, rilasci: 1 }, 'tolta la spunta non si richiede');
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
  ({ ctx, p, errori } = await apri(srv.url, { stub: FINTO(true) }));
  try {
    await modulo(p, H1); await p.click('#g-avvia');
    await p.check('#g-schermo').catch(() => {});   // la spunta torna via quando il browser rifiuta
    await p.waitForSelector('#g-schermo-msg:not(.hidden)');
    assert.ok((await p.textContent('#g-schermo-msg')).length > 0);
    assert.equal(await p.isChecked('#g-schermo'), false);
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
  ({ ctx, p, errori } = await apri(srv.url, { stub: SENZA_WAKELOCK }));
  try {
    await modulo(p, H1); await p.click('#g-avvia');
    assert.equal(await p.evaluate(() => 'wakeLock' in navigator), false);
    assert.equal(await p.locator('#g-schermo').isVisible(), false);
    assert.equal((await vista(p)).stato, 'fase');
    assert.deepEqual(errori, []);
  } finally { await ctx.close(); }
});

// --- varianti sbagliate (punto 9): ciascuna fa fallire il suo scenario ---
const VARIANTI = [
  ['senza timer', 'ui.js', [['setInterval(aggiornaGuida, 15000);', '']], scenarioConfini, scenarioSospensione],
  ['senza visibilitychange', 'ui.js', [["document.addEventListener('visibilitychange', guidaVisibile);", '']], scenarioSospensione],
  ['senza salvataggio', 'ui.js', [['const leggiCorso = () => leggi(K_CORSO, null);', 'const leggiCorso = () => window.__corso ?? null;'],
    ['const scriviCorso = (v) => scrivi(K_CORSO, v);', 'const scriviCorso = (v) => { window.__corso = v; };']], scenarioOffline],
  ['guida.js fuori dalla lista', 'sw.js', [["'guida.js', ", '']], scenarioOffline],
  ['impasto negli ultimi valori', 'ui.js', [['scriviCorso({ inizio: Date.now(), ingressi: i });',
    'scriviCorso({ inizio: Date.now(), ingressi: i }); scrivi(K_ULTIMI, { ...i, inizio: leggiCorso().inizio });']], scenarioDispositivo],
];
test('punto 9: varianti sbagliate', async () => {
  for (const [nome, f, sost, fallisce, passa] of VARIANTI) {
    const dir = await mkdtemp(join(tmpdir(), 'guida-pag-'));
    let s;
    try {
      await cp(APP, dir, { recursive: true });
      let testo = await readFile(join(dir, f), 'utf8');
      for (const [da, a] of sost) { assert.ok(testo.includes(da), nome + ': ancora ' + da); testo = testo.replace(da, a); }
      await writeFile(join(dir, f), testo);
      s = await avvia(dir);
      await assert.rejects(fallisce(s.url), nome + ' doveva far fallire ' + fallisce.name);
      if (passa) await passa(s.url);
    } finally { await s?.chiudi(); await rm(dir, { recursive: true, force: true }); }
  }
});
