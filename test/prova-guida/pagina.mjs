// C18 punti 2 e 3: la pagina (sito pubblicato o copia locale) con il suo service worker. Playwright, Chromium, 360 × 740,
// Europe/Rome, orologio finto che avanza solo con runFor salvo dove il criterio dice altro. Attesi letterali da attesi.mjs.
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { verifica, uguale } from './comune.mjs';
import { T, FARE, MANO, CONFINI, ORE, SOSPESO, META_FRIGO } from './attesi.mjs';

const ROMA = 'Europe/Rome';
const H1_INIZIO = T('2026-12-15T18:07:00+01:00');
const PU = { ore: 1, pieghe: 3, intervallo: 15 };
export const CASI = {
  H1: { tipo: 'tonda', F: 24, A: 4, puntata: PU, forno: [1, '22:07'], ora: H1_INIZIO },
  H2: { tipo: 'teglia', F: 48, A: 2, forno: [2, '20:07'], ora: H1_INIZIO },
  H4: { tipo: 'tonda', F: 48, A: 4, puntata: PU, forno: [2, '23:07'], ora: T('2027-03-26T18:07:00+01:00') },
  H5: { tipo: 'tonda', F: 48, A: 4, forno: [2, '21:07'], ora: T('2026-10-23T18:07:00+02:00') },
};

export async function browser() { return chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium' }); }

/** Contesto e pagina; gli errori contano salvo «Failed to load resource» di /api/. */
async function apri(b, url, { ora = H1_INIZIO, tz = ROMA, storageState, goto = true } = {}) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT', timezoneId: tz, storageState, acceptDownloads: true });
  const p = await ctx.newPage();
  const errori = [];
  p.on('pageerror', (e) => errori.push('pageerror: ' + e.message));
  p.on('console', (m) => {
    if (m.type() !== 'error') return;
    if (/^Failed to load resource/.test(m.text()) && /\/api\//.test(m.location()?.url ?? '')) return;
    errori.push('console: ' + m.text() + ' ' + (m.location()?.url ?? ''));
  });
  ctx.on('weberror', (e) => errori.push('weberror: ' + e.error().message));
  await p.clock.install({ time: ora });
  await p.clock.pauseAt(ora);
  if (goto) await p.goto(url);
  return { ctx, p, errori };
}

async function modulo(p, c) {
  if (c.tipo === 'teglia') await p.click('text=Teglia');
  await p.evaluate(([a, forno]) => {
    const q = (s) => document.querySelector(s), ev = (el) => el.dispatchEvent(new Event('input', { bubbles: true }));
    q('#inizio').value = '18:07';
    q('#giorno').value = String(forno[0]); q('#ora-forno').value = forno[1]; ev(q('#ora-forno'));
    q('#maturazione').value = String(a); ev(q('#maturazione'));
  }, [c.A, c.forno]);
  if (!c.puntata && (await p.isChecked('#puntata-attiva'))) await p.uncheck('#puntata-attiva');
  if (c.puntata) {
    if (!(await p.evaluate(() => document.querySelector('#puntata').open))) await p.click('#puntata summary');
    if (!(await p.isChecked('#puntata-attiva'))) await p.check('#puntata-attiva');
    await p.selectOption('#puntata-ore', String(c.puntata.ore));
    await p.fill('#puntata-pieghe', String(c.puntata.pieghe)); await p.dispatchEvent('#puntata-pieghe', 'input');
    await p.selectOption('#puntata-intervallo', String(c.puntata.intervallo));
  }
}

const vista = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(s), t = (s) => q(s)?.textContent.trim() ?? null;
  const li = [...document.querySelectorAll('#g-passi [data-ms]')];
  return { stato: q('#guida').dataset.stato, fase: t('#g-fase'), fare: t('#g-fare'), prossimo: t('#g-prossimo'), conto: t('#g-conto'),
    correnti: document.querySelectorAll('#g-passi [data-corrente]').length,
    indice: li.findIndex((x) => x.hasAttribute('data-corrente')),
    ms: li.map((x) => +x.dataset.ms), ore: li.map((x) => x.querySelector('[data-ora]').textContent.trim()) };
});
const corso = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('impasto:in-corso')));
const visibile = (p) => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const ora = (p) => p.evaluate(() => Date.now());
const istanti = (caso) => MANO[caso][2].map(([s]) => T(s));

async function avvia(p, sub, caso, inizioAtteso) {
  await modulo(p, CASI[caso]);
  await p.click('#g-avvia');
  const c = await corso(p), i = c?.ingressi ?? {}, att = CASI[caso];
  uguale(sub, [i.tipo, i.oreFrigo, i.oreAmbiente, i.puntata ?? null, c?.inizio], [att.tipo, att.F, att.A, att.puntata ?? null, inizioAtteso], 'ingressi e inizio salvati');
}

/** (a), (b): confini senza tocchi. Restituisce il testo del .ics scaricato in (a). */
async function confini(b, url, caso, sub) {
  const { ctx, p, errori } = await apri(b, url);
  try {
    await avvia(p, sub, caso, H1_INIZIO);
    let ics = null;
    if (caso === 'H1') {
      const [d] = await Promise.all([p.waitForEvent('download'), p.click('#g-calendario')]);
      ics = { nome: d.suggestedFilename(), testo: await readFile(await d.path(), 'utf8') };
    }
    uguale(sub, (await vista(p)).ms, istanti(caso), 'istanti dei passi');
    for (const { k, ms, prima, dopo } of CONFINI[caso]) {
      await p.clock.runFor(ms - 30000 - (await ora(p)));
      let v = await vista(p);
      uguale(sub, [v.stato, v.fase, v.fare, v.conto, v.correnti], ['fase', prima.fase, prima.fare, prima.conto, 1], `30 s prima del passo ${k}`);
      await p.clock.runFor(90000);
      v = await vista(p);
      if (dopo.stato === 'finito') uguale(sub, [v.stato, v.fase, v.correnti], ['finito', 'Finito', 0], `60 s dopo il forno`);
      else uguale(sub, [v.stato, v.fase, v.fare, v.prossimo, v.conto, v.correnti], [dopo.stato, dopo.fase, dopo.fare, dopo.prossimo, dopo.conto, 1], `60 s dopo il passo ${k}`);
    }
    uguale(sub, errori, [], 'errori nella pagina');
    return ics;
  } finally { await ctx.close(); }
}

/** (c): orari mostrati attraverso i cambi dell'ora. */
async function cambioOra(b, url) {
  for (const caso of ['H4', 'H5']) {
    const { ctx, p, errori } = await apri(b, url, { ora: CASI[caso].ora });
    try {
      await avvia(p, '2c', caso, CASI[caso].ora);
      const v = await vista(p);
      uguale('2c', v.ms, istanti(caso), caso + ' istanti');
      uguale('2c', v.ore, ORE[caso], caso + ' orari mostrati');
      uguale('2c', errori, [], 'errori nella pagina');
    } finally { await ctx.close(); }
  }
}

/** (d): sospensione. */
async function sospensione(b, url) {
  const { ctx, p, errori } = await apri(b, url);
  try {
    await avvia(p, '2d', 'H1', H1_INIZIO);
    await p.clock.setSystemTime(H1_INIZIO + 3 * 3600000);
    await visibile(p);
    const t0 = Date.now(); let v;
    do { v = await vista(p); if (v.fare === SOSPESO.fare && v.conto === SOSPESO.conto) break; await new Promise((r) => setTimeout(r, 50)); } while (Date.now() - t0 < 1000);
    uguale('2d', [v.stato, v.fase, v.fare, v.conto], [SOSPESO.stato, SOSPESO.fase, SOSPESO.fare, SOSPESO.conto], 'dopo la sospensione, entro 1 s');
    uguale('2d', errori, [], 'errori nella pagina');
  } finally { await ctx.close(); }
}

/** (e): cache dopo l'installazione, poi senza rete. */
async function offline(b, url) {
  const { ctx, p, errori } = await apri(b, url);
  try {
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {});
    const inCache = await p.evaluate(async () => !!(await caches.match(new URL('guida.js', location.href).href, { cacheName: 'impasto-v12' })));
    verifica('2e-cache', inCache, 'guida.js non è nella cache impasto-v12 subito dopo l\'installazione');
    await ctx.setOffline(true);
    await avvia(p, '2e', 'H1', H1_INIZIO);
    await p.clock.setSystemTime(T(META_FRIGO.ora));
    await p.reload();
    let v = await vista(p);
    uguale('2e', [v.indice, v.stato, v.fase, v.fare, v.conto], [META_FRIGO.indice, META_FRIGO.stato, META_FRIGO.fase, META_FRIGO.fare, META_FRIGO.conto], 'a metà frigo dopo la ricarica senza rete');
    await p.clock.setSystemTime(istanti('H1').at(-1) + 60000);
    await p.reload();
    v = await vista(p);
    uguale('2e', [v.stato, v.fase], ['finito', 'Finito'], 'ricarica senza rete dopo il forno');
    uguale('2e', errori, [], 'errori nella pagina');
  } finally { await ctx.close(); }
}

/** (f) ritardo; (g) Londra; (h) termina e nuovo avvio; (i) 360 px. */
async function ritardo(b, url) {
  const { ctx, p, errori } = await apri(b, url, { ora: H1_INIZIO + 40 * 60000 });
  try {
    await avvia(p, '2f', 'H1', H1_INIZIO + 40 * 60000);
    uguale('2f', (await vista(p)).ms, istanti('H1').map((m) => m + 40 * 60000), 'passi spostati di 40 min');
    uguale('2f', errori, [], 'errori nella pagina');
  } finally { await ctx.close(); }
}
async function londra(b, url) {
  const { ctx, p, errori } = await apri(b, url);
  try {
    await avvia(p, '2g', 'H1', H1_INIZIO);
    const st = await ctx.storageState();
    const altro = await apri(b, url, { tz: 'Europe/London', storageState: st });
    try {
      const v = await vista(altro.p);
      uguale('2g', v.ms, istanti('H1'), 'stessi istanti a Londra');
      uguale('2g', v.ore, ORE.H1_LONDRA, 'orari mostrati a Londra');
      uguale('2g', altro.errori, [], 'errori nella pagina (Londra)');
    } finally { await altro.ctx.close(); }
    uguale('2g', errori, [], 'errori nella pagina');
  } finally { await ctx.close(); }
}
async function termina(b, url) {
  const { ctx, p, errori } = await apri(b, url);
  try {
    await avvia(p, '2h', 'H1', H1_INIZIO);
    await p.clock.runFor(5 * 60000);
    p.once('dialog', (d) => d.accept());
    await p.click('#g-termina');
    verifica('2h', (await corso(p)) === null, 'Termina accettato non ha tolto l\'impasto in corso');
    const secondo = await ora(p);
    await modulo(p, CASI.H1);
    await p.click('#g-avvia');
    await p.reload();
    const c = await corso(p), v = await vista(p);
    verifica('2h', c && c.inizio === secondo && c.inizio !== H1_INIZIO, `inizio ${c?.inizio}, atteso il secondo clic ${secondo}`);
    uguale('2h', v.ms[0], secondo, 'primo passo del nuovo impasto');
    uguale('2h', errori, [], 'errori nella pagina');
  } finally { await ctx.close(); }
}
async function larghezza(b, url) {
  const { ctx, p, errori } = await apri(b, url);
  try {
    const alto = (s) => p.evaluate((s) => document.querySelector(s).closest('label, button').getBoundingClientRect().height, s);
    await modulo(p, CASI.H1);
    verifica('2i', (await alto('#g-avvia')) >= 44, 'Avvia sotto 44 px');
    await p.click('#g-avvia');
    for (const s of ['#g-calendario', '#g-termina', '#g-schermo']) verifica('2i', (await alto(s)) >= 44, s + ' sotto 44 px');
    verifica('2i', await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'scorrimento orizzontale');
    uguale('2i', errori, [], 'errori nella pagina');
  } finally { await ctx.close(); }
}

export const SCENARI = {
  a: (b, u) => confini(b, u, 'H1', '2a'), b: (b, u) => confini(b, u, 'H2', '2b'), c: cambioOra, d: sospensione, e: offline,
  f: ritardo, g: londra, h: termina, i: larghezza,
};

/** Esegue gli scenari scelti; restituisce {esiti: {a: true | 'messaggio'}, ics}. */
export async function prova(url, solo = Object.keys(SCENARI)) {
  const b = await browser();
  const esiti = {}; let ics = null;
  try {
    for (const k of solo) {
      try { const r = await SCENARI[k](b, url); if (k === 'a') ics = r; esiti[k] = true; }
      catch (e) { esiti[k] = String(e.message).split('\n')[0].slice(0, 300); }
    }
  } finally { await b.close(); }
  return { esiti, ics };
}
