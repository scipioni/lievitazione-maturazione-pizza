import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { avvia } from './server.mjs';
import { calcola, velocita, C, K } from '../app/modello.js';

// C20 simulatore-impasto: i punti 1–9 del criterio in openspec/changes/simulatore-impasto/design.md.
// I valori attesi sono le costanti del criterio (conto dell'esaminatore di P-021), non il codice provato.
// «passa già» nel titolo = controllo di non regressione, verde anche prima del simulatore.

const TOL = { minuti: 1, volume: 0.01, cuore: 0.2 };
const EPS = 1e-9;

// --- casi del criterio: ini = ora d'impasto, forno e pronta come li scrive il piano ---
const base = { data: '2026-12-08', ini: '18:07', g: 1000, idr: 65, T: 20, Tf: 4, f: 24, a: 6, p: 0, y: 'fresco' };
const CASI = {
  A: { ...base, proposti: '1,1', forno: '00:07 +2 g', pronta: '00:24 +2 g', fascia: ['22:30 +1 g', '02:17 +2 g'], scarto: 17, causa: 'arrotondamento' },
  A2: { ...base, proposti: '1,1', scritti: '2,2', forno: '00:07 +2 g', pronta: '20:25 +1 g', fascia: ['19:22 +1 g', '21:28 +1 g'], scarto: -222, causa: 'grammi' },
  'A½': { ...base, proposti: '1,1', scritti: '0,55', forno: '00:07 +2 g', pronta: '07:31 +2 g', fascia: ['04:08 +2 g', '10:54 +2 g'], scarto: 444, causa: 'grammi' },
  B: { ...base, g: 250, f: 48, a: 8, y: 'istantaneo', proposti: '0,06', forno: '02:07 +3 g', pronta: '01:25 +3 g', fascia: ['22:45 +2 g', '04:06 +3 g'], scarto: -42, causa: 'arrotondamento' },
  C: { ...base, p: 1, y: 'secco', proposti: '0,41', forno: '00:07 +2 g', pronta: '00:04 +2 g', fascia: ['22:03 +1 g', '02:04 +2 g'] },
  D: { ...base, f: 0, a: 8, T: 22, proposti: '0,97', forno: '02:07 +1 g', pronta: '02:05 +1 g', fascia: ['00:25 +1 g', '03:45 +1 g'] },
  // attraversa l'ora legale: domenica 23:07 sull'orologio, 52 h reali
  E: { ...base, data: '2027-03-26', f: 48, a: 4, legale: 60, proposti: '1,0', forno: '23:07 +2 g', pronta: '23:25 +2 g', fascia: ['21:22 +2 g', '01:28 +3 g'], scarto: 18, causa: 'arrotondamento' },
  G: { ...base, g: 3000, f: 6, a: 4, proposti: '7,2', forno: '04:07 +1 g', pronta: '04:06 +1 g', fascia: ['03:07 +1 g', '05:05 +1 g'] },
  K: { ...base, ini: '18:37', g: 733, idr: 72, T: 21.5, Tf: 8, a: 5, p: 1.5, y: 'secco', proposti: '0,21', forno: '23:37 +1 g', pronta: '23:45 +1 g', fascia: ['21:33 +1 g', '01:58 +2 g'] },
  L: { ...base, g: 3000, idr: 60, Tf: 2, f: 12, a: 4, p: 2.5, proposti: '4,4', forno: '10:07 +1 g', pronta: '10:04 +1 g', fascia: ['08:33 +1 g', '11:35 +1 g'] },
  S1: { ...base, g: 500, f: 48, a: 6, y: 'secco', proposti: '0,17', forno: '00:07 +3 g', pronta: '23:51 +2 g', scarto: -16, causa: 'arrotondamento' },
  S2: { ...base, g: 500, f: 48, a: 6, y: 'istantaneo', proposti: '0,14', forno: '00:07 +3 g', pronta: '23:52 +2 g' },
};
const NOMI = Object.keys(CASI);
// punto 2: volume all'uscita dal frigo e al forno; max null = più del doppio
const VOLUMI = [['A', 'uscita', 1.11, 1.32], ['A', 'forno', 1.70, null], ['A2', 'uscita', 1.28, 1.64], ['A2', 'forno', null, null],
  ['C', 'uscita', 1.16, 1.42], ['K', 'uscita', 1.26, 1.60], ['D', 'forno', 1.74, null]];
// punto 3: [staglio, forno]
const CUORE = { A: [[4.0, 4.0], [19.4, 20.0]], D: [[23.9, 23.9], [22.0, 22.0]], G: [[10.3, 13.7], [18.6, 19.8]],
  'G con 2 h di puntata': [[13.5, 16.5], [18.8, 19.8]], K: [[8.0, 8.0], [20.6, 21.4]], L: [[4.4, 7.4], [18.1, 19.7]] };
const CASO_G2 = { ...CASI.G, p: 2 };
const casoCuore = (n) => CASI[n] ?? CASO_G2;

const numero = (s) => Number(s.replace(',', '.'));
const minutiDi = (hm) => hm.split(':').reduce((s, x) => s * 60 + Number(x), 0);
/** «00:24 +2 g» → minuti di orologio dalla mezzanotte del giorno d'impasto. */
function orologio(testo) {
  const m = /^(\d\d:\d\d)(?: \+(\d+) g)?$/.exec(testo ?? '');
  assert.ok(m, 'orario non riconosciuto: ' + JSON.stringify(testo));
  return minutiDi(m[1]) + 1440 * Number(m[2] ?? 0);
}
/** Minuti reali dall'impasto di un orario del criterio. */
const dallImpasto = (c, testo) => orologio(testo) - minutiDi(c.ini) - (c.legale ?? 0);
const vicino = (x, atteso, tol, che) => assert.ok(Math.abs(x - atteso) <= tol + EPS, che + ': ' + x + ', atteso ' + atteso + ' ± ' + tol);

// ===================================================================== modulo
const modulo = () => import('../app/simulatore.js');
const calcolo = (c) => calcola({ tipo: c.tipo ?? 'tonda', lievito: c.y, impasto: c.g, idratazione: c.idr, tAmbiente: c.T, tFrigo: c.Tf, oreFrigo: c.f, oreAmbiente: c.a,
  ...(c.p ? { puntata: { ore: c.p, pieghe: 0, intervallo: 20 } } : {}) });
const grammiDi = (c) => numero(c.scritti ?? c.proposti);

for (const n of NOMI) test('punto 1, modulo, caso ' + n + ': ora, fascia, scarto e causa', async () => {
  const { simula } = await modulo(), c = CASI[n], s = simula(calcolo(c), c.y, grammiDi(c));
  vicino(s.pronta, dallImpasto(c, c.pronta), TOL.minuti, 'pronta');
  assert.equal(s.forno, (c.f + c.a) * 60);
  if (c.fascia) c.fascia.forEach((x, k) => vicino(s.fascia[k], dallImpasto(c, x), TOL.minuti, 'fascia ' + k));
  for (const x of [s.pronta, s.forno, ...s.fascia]) assert.ok(Number.isInteger(x), 'minuti interi: ' + x);
  assert.equal(s.scarto, s.pronta - s.forno);
  assert.equal(s.causa, c.causa ?? null);
});

for (const [n, quando, min, max] of VOLUMI) test('punto 2, modulo, caso ' + n + ' ' + quando, async () => {
  const { simula, volume } = await modulo(), c = CASI[n], s = simula(calcolo(c), c.y, grammiDi(c));
  const v = volume(s, (quando === 'uscita' ? c.f : c.f + c.a) * 60);
  if (min === null) assert.ok(v.min > 2, 'minimo oltre il doppio: ' + v.min); else vicino(v.min, min, TOL.volume, 'minimo');
  if (max === null) assert.ok(v.max > 2, 'massimo oltre il doppio: ' + v.max); else vicino(v.max, max, TOL.volume, 'massimo');
});

for (const n of Object.keys(CUORE)) test('punto 3, modulo, caso ' + n, async () => {
  const { cuore } = await modulo(), x = cuore(calcolo(casoCuore(n)));
  for (const [k, q] of ['staglio', 'forno'].entries()) for (const e of [0, 1]) vicino(x[q][e], CUORE[n][k][e], TOL.cuore, q + (e ? ' massimo' : ' minimo'));
});

const DOSI_CAMPO = [['0,17', true], ['0,18', false], ['2,38', false], ['2,39', true]];
const AMBIENTI_CAMPO = [[17, true], [18, false], [26, false], [27, true]];
for (const [g, fuori] of DOSI_CAMPO) test('punto 4, modulo: ' + g + ' g nel caso A ' + (fuori ? 'fuori' : 'dentro il') + ' campo', async () => {
  const { simula } = await modulo();
  assert.equal(simula(calcolo(CASI.A), 'fresco', numero(g)).fuoriCampo, fuori);
});
for (const [T, fuori] of AMBIENTI_CAMPO) test('punto 4, modulo: ambiente ' + T + ' °C ' + (fuori ? 'fuori' : 'dentro il') + ' campo', async () => {
  const { simula } = await modulo(), r = calcolo({ ...CASI.A, T });
  assert.equal(simula(r, 'fresco', r.grammi.fresco).fuoriCampo, fuori);
});

test('punto 5, modulo: grammi non validi danno null', async () => {
  const { simula } = await modulo(), r = calcolo(CASI.A);
  for (const g of [NaN, Infinity, 0, -1]) assert.equal(simula(r, 'fresco', g), null, String(g));
});
// --- teglia (D29): valori attesi rifatti qui, senza le funzioni del simulatore ---
const TEGLIA = { ...base, tipo: 'teglia', idr: 80 };
const TEGLIE = { frigo: TEGLIA, 'con puntata': { ...TEGLIA, p: 2 }, 'senza frigo': { ...TEGLIA, f: 0, a: 8 }, 'un\'ora di ambiente': { ...TEGLIA, a: 1 } };
for (const [n, c] of Object.entries(TEGLIE)) {
  test('teglia, modulo, ' + n + ': con i grammi esatti pronta all\'ora del forno', async () => {
    const { simula } = await modulo(), r = calcolo(c), s = simula(r, 'fresco', r.grammi.fresco);
    vicino(s.pronta, (c.f + c.a) * 60, TOL.minuti, 'pronta');
    assert.equal(s.causa, null);
    // stesso programma, stesso campo della tonda: la dose si confronta senza il fattore 3,6
    const tonda = calcolo({ ...c, tipo: 'tonda' });
    assert.equal(s.fuoriCampo, simula(tonda, 'fresco', tonda.grammi.fresco).fuoriCampo);
  });
  test('teglia, modulo, ' + n + ': la fascia è quella dei fattori 2,1 e 5,7', async () => {
    const { simula } = await modulo(), r = calcolo(c), g = r.grammi.fresco, s = simula(r, 'fresco', g);
    // se il fattore vero fosse 2,1 questi grammi varrebbero come 3,6/2,1 volte tanti
    for (const [k, F] of [[0, 2.1], [1, 5.7]]) vicino(s.fascia[k], simula(r, 'fresco', (g * 3.6) / F).pronta, TOL.minuti, 'fattore ' + F);
    assert.ok(s.fascia[0] < s.pronta && s.pronta < s.fascia[1]);
  });
  test('teglia, modulo, ' + n + ': volume della massa, poi dei panetti dallo staglio', async () => {
    const { simula, volume } = await modulo(), r = calcolo(c), s = simula(r, 'fresco', r.grammi.fresco);
    const staglio = r.eventi.find((e) => e.codice === 'staglio').ore, stesura = r.eventi.find((e) => e.codice === 'stesura').ore;
    const x = (ore) => { // tempo equivalente su quello del raddoppio, che non ha il fattore 3,6
      const p = c.p, freddo = Math.max(0, Math.min(ore, c.f) - p), caldo = ore - freddo;
      return (caldo * velocita(c.T) + freddo * velocita(c.Tf)) * (r.percentuali.lievito / C) ** (1 / K);
    };
    const attesi = (ore, da) => [0.79, 1.21].flatMap((q) => [1.189, 1.58].flatMap((m) => {
      const a = (x(ore) / q) ** m, b = (x(da) / q) ** m;
      return [1 + a - b, (1 + a) / (1 + b)]; // gas tolto o tenuto allo staglio (P-022)
    }));
    const v = volume(s, stesura * 60), e = attesi(stesura, staglio);
    assert.ok(v.panetti);
    vicino(v.min, Math.min(...e), 1e-6, 'minimo'); vicino(v.max, Math.max(...e), 1e-6, 'massimo');
    const inizio = volume(s, staglio * 60);
    vicino(inizio.min, 1, EPS, 'allo staglio'); vicino(inizio.max, 1, EPS, 'allo staglio');
    if (staglio > 0) {
      const w = volume(s, staglio * 60 - 1), z = attesi(staglio - 1 / 60, 0);
      assert.equal(w.panetti, false);
      vicino(w.max, Math.max(...z), 1e-6, 'massa');
    }
  });
}
test('teglia, modulo: doppio del lievito, pronta prima e per i grammi cambiati', async () => {
  const { simula } = await modulo(), r = calcolo(TEGLIA), s = simula(r, 'fresco', 2 * r.grammi.fresco);
  assert.ok(s.scarto < -60, 'scarto ' + s.scarto);
  assert.equal(s.causa, 'grammi');
});
test('teglia, modulo: cuore allo staglio e alla stesura, e la curva finisce lì', async () => {
  const { cuore, curvaCuore } = await modulo(), r = calcolo(TEGLIA), x = cuore(r), curva = curvaCuore(r);
  assert.equal(x.forno, undefined);
  assert.ok(x.stesura[0] > x.staglio[1] && x.stesura[1] <= 20, JSON.stringify(x));
  vicino(curva.at(-1).m, (24 + 6 - 1) * 60, EPS, 'fine');
  vicino(curva.at(-1).min, x.stesura[0], TOL.cuore, 'minimo'); vicino(curva.at(-1).max, x.stesura[1], TOL.cuore, 'massimo');
  for (const p of curva) assert.ok(Number.isFinite(p.min) && p.min <= p.max && p.min >= 3.9 && p.max <= 24, JSON.stringify(p));
});
for (const n of ['A', 'D', 'K']) test('curva del cuore, caso ' + n + ': da 24 °C ai valori di cuore()', async () => {
  const { cuore, curvaCuore } = await modulo(), r = calcolo(CASI[n]), curva = curvaCuore(r), x = cuore(r);
  assert.deepEqual([curva[0].min, curva[0].max], [24, 24]);
  vicino(curva.at(-1).min, x.forno[0], TOL.cuore, 'minimo'); vicino(curva.at(-1).max, x.forno[1], TOL.cuore, 'massimo');
});
test('lavoro del lievito: la somma è il tempo equivalente del piano', async () => {
  const { lavoro } = await modulo();
  for (const c of [CASI.A, CASI.C, CASI.D, CASI.K, TEGLIA]) {
    const r = calcolo(c), l = lavoro(r);
    vicino(l.frigo.teq + l.ambiente.teq, r.teq, 1e-9, 'tempo equivalente');
    vicino(l.frigo.ore + l.ambiente.ore, c.f + c.a, 1e-9, 'ore');
  }
});

// ===================================================================== pagina
let srv, browser;
before(async () => {
  srv = await avvia(new URL('../app/', import.meta.url).pathname);
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium' });
});
after(async () => { await browser?.close(); await srv?.chiudi(); });

/** Pagina a orologio fermo sull'ora d'impasto del caso; torna quando la richiesta api/io dell'avvio è finita. */
async function pagina(c = base, { orologioVero = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT', timezoneId: 'Europe/Rome' });
  ctx.setDefaultTimeout(5000);
  const p = await ctx.newPage();
  if (!orologioVero) await p.clock.setFixedTime(new Date(c.data + 'T' + c.ini + ':00+01:00')); // ora solare in tutti i casi
  const errori = [], richieste = [];
  p.on('pageerror', (e) => errori.push(e.message));
  // il server dei test non ha api/: quella risposta mancata è attesa
  p.on('console', (m) => { if (m.type() === 'error' && !m.location().url.includes('/api/')) errori.push(m.text()); });
  p.on('request', (r) => richieste.push(r.url()));
  await p.goto(srv.url);
  await p.waitForFunction(() => localStorage.getItem('impasto:account') !== null); // scritto alla fine di api/io
  return { p, ctx, errori, richieste };
}
const presente = async (p) => assert.equal(await p.locator('#simulatore').count(), 1, 'la sezione #simulatore non esiste');
/** Pagina con la sezione, sul programma del caso; si chiude a fine test anche se un'asserzione cade. */
async function conSezione(t, c = CASI.A, opz) {
  const x = await pagina(c, opz);
  t.after(() => x.ctx.close());
  await presente(x.p);
  await programma(x.p, c);
  return x;
}

const imposta = (p, id, v) => p.fill('#' + id, String(v));
async function orarioForno(p, minuti) { // minuti di orologio dalla mezzanotte di oggi
  const r = minuti % 1440, due = (x) => String(x).padStart(2, '0');
  await p.selectOption('#giorno', String(Math.floor(minuti / 1440)));
  await imposta(p, 'ora-forno', due(Math.floor(r / 60)) + ':' + due(r % 60));
}
const scegliLievito = (p, y) => p.check('input[name="lievito"][value="' + y + '"]', { force: true });
async function programma(p, c) {
  await imposta(p, 'impasto', c.g); await imposta(p, 'idratazione', c.idr); await imposta(p, 'tAmbiente', c.T); await imposta(p, 'tFrigo', c.Tf);
  await scegliLievito(p, c.y);
  await orarioForno(p, minutiDi(c.ini) + (c.f + c.a) * 60 + (c.legale ?? 0));
  await imposta(p, 'maturazione', c.a);
  if (c.p) {
    await p.click('#puntata summary');
    await p.check('#puntata-attiva');
    await p.selectOption('#puntata-ore', String(c.p));
  }
}
/** Scrive i grammi dalla tastiera, un tasto alla volta, al posto di quelli che ci sono. */
async function scrivi(p, testo) {
  await p.click('#s-grammi');
  await p.keyboard.press('Control+A');
  await p.keyboard.press('Delete');
  await p.keyboard.type(testo);
}
const cursore = (p, minuti) => p.fill('#s-ora', String(minuti));

const ID = ['s-grammi', 's-pronta', 's-fascia', 's-causa', 's-ora', 's-ora-testo', 's-volume', 's-cuore-staglio', 's-cuore-forno', 's-tenuta', 's-campo', 's-tarato', 's-motivo', 's-teglia', 's-corpo', 'simulatore'];
/** Testo (o valore) di ogni elemento della sezione; null se manca o non si vede. */
const leggi = (p) => p.evaluate((ids) => {
  const out = {};
  for (const id of ids) {
    const e = document.getElementById(id);
    const visto = !!e && e.checkVisibility({ visibilityProperty: true }) && e.getClientRects().length > 0;
    out[id] = !visto ? null : (e.tagName === 'INPUT' ? e.value : e.textContent.replace(/\s+/g, ' ').trim());
  }
  const ora = document.getElementById('s-ora');
  out.max = ora ? Number(ora.max) : null;
  return out;
}, ID);
const ID_LIEVITO = { fresco: '#l-fresco', secco: '#l-secco', istantaneo: '#l-ist' };
/** Che cosa dice il piano. */
const leggiPiano = (p) => p.evaluate((idl) => {
  const t = (s) => document.querySelector(s)?.textContent.replace(/\s+/g, ' ').trim() ?? null;
  return { lieviti: Object.fromEntries(Object.entries(idl).map(([k, s]) => [k, t(s)])), w: t('#farina-w'), oltre: !!document.querySelector('[data-avviso="farina-oltre"]'),
    ingredienti: Object.fromEntries([...document.querySelectorAll('[data-ing]')].map((e) => [e.dataset.ing, e.textContent])),
    orari: Object.fromEntries([...document.querySelectorAll('[data-ev]')].map((e) => [e.dataset.ev, e.querySelectorAll('p')[1].textContent.trim()])) };
}, ID_LIEVITO);

const TARATO = "Simulazione indicativa, non tarata su impasti reali: guarda l'impasto, non solo l'ora.";
const PERCHE = { arrotondamento: "è l'arrotondamento dei grammi alla precisione della bilancia.", grammi: 'hai cambiato i grammi di lievito.' };
/** «3 h 42 min prima dell'ora del forno: …» → minuti con segno e spiegazione. */
function leggiCausa(testo) {
  const m = /^(?:(\d+) h)?(?: ?(\d+) min)? (dopo l'ora|prima dell'ora) del forno: (.+)$/.exec(testo ?? '');
  assert.ok(m && (m[1] || m[2]), 'spiegazione non riconosciuta: ' + JSON.stringify(testo));
  if (m[1] && m[2]) assert.ok(Number(m[2]) < 60, testo);
  return { minuti: (Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0)) * (m[3] === "dopo l'ora" ? 1 : -1), perche: m[4] };
}
/** «da 1,11× a 1,32×» → [1.11, 1.32]; null = più del doppio. */
function leggiVolume(testo) {
  if (testo === 'più del doppio') return [null, null];
  const m = /^da (\d,\d\d)× a (?:(\d,\d\d)×|più del doppio)$/.exec(testo ?? '');
  assert.ok(m, 'volume non riconosciuto: ' + JSON.stringify(testo));
  return [numero(m[1]), m[2] ? numero(m[2]) : null];
}
function leggiGradi(testo) {
  const m = /^(-?\d+,\d)–(-?\d+,\d) °C$/.exec(testo ?? '');
  assert.ok(m, 'temperature non riconosciute: ' + JSON.stringify(testo));
  return [numero(m[1]), numero(m[2])];
}
function volumeUguale(testo, min, max) {
  const v = leggiVolume(testo);
  for (const [k, x] of [min, max].entries()) if (x === null) assert.equal(v[k], null, testo); else { assert.notEqual(v[k], null, testo); vicino(v[k], x, TOL.volume, testo); }
}

/** Una sola pagina per caso: letta una volta, controllata da più test. */
const letture = new Map();
function lettura(nome, c) {
  if (!letture.has(nome)) letture.set(nome, (async () => {
    const { p, ctx, errori } = await pagina(c);
    try {
      await programma(p, c);
      const out = { esiste: await p.locator('#simulatore').count(), errori, piano: await leggiPiano(p) };
      if (out.esiste) {
        out.prima = await leggi(p); // grammi proposti, cursore al forno
        if (c.scritti) await scrivi(p, c.scritti);
        out.forno = await leggi(p);
        await cursore(p, c.f * 60); out.uscita = await leggi(p);
        await scrivi(p, '3,3'); out.dopo = await leggi(p); // altri grammi, per il cuore
        await scrivi(p, 'abc'); out.illeggibile = await leggi(p);
      }
      return out;
    } finally { await ctx.close(); }
  })());
  return letture.get(nome);
}
async function letturaConSezione(nome, c = CASI[nome]) {
  const l = await lettura(nome, c);
  assert.equal(l.esiste, 1, 'la sezione #simulatore non esiste');
  return l;
}

// --- punto 1 ---
for (const n of NOMI) test('punto 1, pagina, caso ' + n + ': ora, fascia e spiegazione', async () => {
  const c = CASI[n], { forno: v, piano } = await letturaConSezione(n);
  const pronta = orologio(v['s-pronta']);
  vicino(pronta, orologio(c.pronta), TOL.minuti, 'pronta ' + v['s-pronta']);
  const f = /^tra (.+) e (.+)$/.exec(v['s-fascia'] ?? '');
  assert.ok(f, 'fascia: ' + v['s-fascia']);
  if (c.fascia) c.fascia.forEach((x, k) => vicino(orologio(f[k + 1]), orologio(x), TOL.minuti, 'fascia ' + f[k + 1]));
  assert.equal(piano.orari.forno, c.forno, 'ora del forno nel piano');
  if (!c.causa) { assert.equal(v['s-causa'], null, 'nessuna spiegazione entro 15 min'); return; }
  const s = leggiCausa(v['s-causa']);
  assert.equal(s.perche, PERCHE[c.causa]);
  vicino(s.minuti, c.scarto, TOL.minuti, v['s-causa']);
  assert.equal(s.minuti, pronta - orologio(piano.orari.forno), 'scarto coerente con gli orari mostrati');
});

// --- punto 2 ---
for (const [n, quando, min, max] of VOLUMI) test('punto 2, pagina, caso ' + n + ' ' + quando, async () => {
  const c = CASI[n], { [quando]: v, piano } = await letturaConSezione(n);
  assert.equal(Number(v['s-ora']), (quando === 'uscita' ? c.f : c.f + c.a) * 60, 'cursore');
  assert.equal(v['s-ora-testo'], piano.orari[quando], 'ora del cursore come nel piano');
  volumeUguale(v['s-volume'], min, max);
});
test('punto 2, pagina: in tutta la corsa del cursore di A2 nessun numero sopra 2', async (t) => {
  const { p } = await conSezione(t);
  await scrivi(p, '2,2');
  const corsa = await p.evaluate(() => {
    const s = document.querySelector('#s-ora'), max = Number(s.max), out = [];
    const passi = Array.from({ length: Math.ceil(max / 10) }, (_, k) => k * 10).concat(max);
    for (const n of passi) { s.value = String(n); s.dispatchEvent(new Event('input', { bubbles: true })); out.push([Number(s.value), document.querySelector('#s-volume').textContent.trim()]); }
    return out;
  });
  assert.ok(corsa.length > 180, 'corsa troppo breve: ' + corsa.length);
  let prima = [1, 1];
  for (const [n, testo] of corsa) {
    const v = leggiVolume(testo).map((x) => x ?? Infinity);
    for (const [k, x] of v.entries()) { assert.ok(x === Infinity || x <= 2, n + ' min: ' + testo); assert.ok(x >= prima[k], n + ' min, il volume cala: ' + testo); }
    prima = v;
  }
  assert.deepEqual(leggiVolume(corsa[0][1]), [1, 1]);
  assert.equal(corsa.at(-1)[1], 'più del doppio');
});

// --- punto 3 ---
for (const n of Object.keys(CUORE)) test('punto 3, pagina, caso ' + n + ': cuore allo staglio e al forno, uguale con altri grammi', async () => {
  const { prima, dopo } = await letturaConSezione(n, casoCuore(n));
  for (const [k, id] of ['s-cuore-staglio', 's-cuore-forno'].entries()) {
    const x = leggiGradi(prima[id]);
    for (const e of [0, 1]) vicino(x[e], CUORE[n][k][e], TOL.cuore, id + ' ' + prima[id]);
    assert.equal(dopo[id], prima[id]);
  }
  assert.notEqual(dopo['s-pronta'], prima['s-pronta'], "l'ora invece cambia");
});

// --- punto 4 ---
test('punto 4, pagina: dose fuori e dentro il campo, caso A', async (t) => {
  const { p } = await conSezione(t);
  for (const [g, fuori] of DOSI_CAMPO) await t.test(g + ' g ' + (fuori ? 'fuori' : 'dentro'), async () => {
    await scrivi(p, g);
    const { 's-campo': avviso } = await leggi(p);
    if (fuori) assert.match(avviso ?? '', /campo/i); else assert.equal(avviso, null);
  });
});
test('punto 4, pagina: ambiente fuori e dentro il campo', async (t) => {
  const { p } = await conSezione(t);
  for (const [T, fuori] of AMBIENTI_CAMPO) await t.test(T + ' °C ' + (fuori ? 'fuori' : 'dentro'), async () => {
    await imposta(p, 'tAmbiente', T);
    const { 's-campo': avviso } = await leggi(p);
    if (fuori) assert.match(avviso ?? '', /campo/i); else assert.equal(avviso, null);
  });
});
for (const n of NOMI) test('punto 4, pagina, caso ' + n + ': W del piano e nota «non tarata», anche con grammi illeggibili', async () => {
  const { forno, illeggibile, piano } = await letturaConSezione(n);
  const w = /^W \d+–\d+/.exec(piano.w)[0];
  assert.equal(forno['s-tenuta'], 'Farina consigliata ' + w + ' (indicativo): una più debole può cedere prima.' + (piano.oltre ? ' Il programma è oltre la scala delle farine.' : ''));
  assert.equal(forno['s-tarato'], TARATO);
  assert.equal(illeggibile['s-tarato'], TARATO);
});
test('punto 4, pagina: «oltre la scala» con 72+20 h e non in A', async (t) => {
  const { p } = await conSezione(t, { ...CASI.A, f: 72, a: 20 });
  assert.equal((await leggi(p))['s-tenuta'], 'Farina consigliata W 350–400 (indicativo): una più debole può cedere prima. Il programma è oltre la scala delle farine.');
  await programma(p, CASI.A);
  assert.equal((await leggi(p))['s-tenuta'], 'Farina consigliata W 300–350 (indicativo): una più debole può cedere prima.');
});

// --- punto 5 ---
for (const n of NOMI) test('punto 5, pagina, caso ' + n + ': grammi proposti come nel piano', async () => {
  const c = CASI[n], { prima, piano } = await letturaConSezione(n);
  assert.equal(prima['s-grammi'], c.proposti);
  assert.equal(prima['s-grammi'] + ' g', piano.lieviti[c.y]);
});
test('punto 5 (passa già): il piano scrive i grammi attesi in tutti i casi', async (t) => {
  for (const n of NOMI) await t.test('caso ' + n, async () => assert.equal((await lettura(n, CASI[n])).piano.lieviti[CASI[n].y], CASI[n].proposti + ' g'));
});
test('punto 5, pagina: «2,2» e «2.2» equivalenti', async (t) => {
  const { p } = await conSezione(t);
  const con = async (g) => { await scrivi(p, g); const { 's-grammi': campo, ...resto } = await leggi(p); assert.equal(campo, g); return resto; };
  const virgola = await con('2,2');
  vicino(orologio(virgola['s-pronta']), orologio(CASI.A2.pronta), TOL.minuti, 'pronta');
  await scrivi(p, '5');
  assert.deepEqual(await con('2.2'), virgola);
});
test('punto 5, pagina: grammi illeggibili, poi di nuovo buoni', async (t) => {
  const { p } = await conSezione(t);
  for (const g of ['', '0', '-1', 'abc', '2abc']) await t.test('«' + g + '»', async () => {
    await scrivi(p, g);
    const v = await leggi(p);
    assert.match(v['s-motivo'] ?? '', /gramm/i, 'richiesta dei grammi');
    for (const id of ['s-pronta', 's-fascia', 's-causa', 's-volume']) assert.equal(v[id], null, id + ' nascosto');
    await scrivi(p, '2,2');
    const w = await leggi(p);
    assert.equal(w['s-motivo'], null);
    vicino(orologio(w['s-pronta']), orologio(CASI.A2.pronta), TOL.minuti, 'pronta');
    leggiVolume(w['s-volume']);
  });
});

// --- punto 6 ---
/** Programma A con 2,2 g scritti e il cursore all'uscita dal frigo. */
async function cambiati(t) {
  const x = await conSezione(t);
  await scrivi(x.p, '2,2'); await cursore(x.p, 1440);
  return x;
}
async function restano(p, grammi = '2,2', minuti = '1440') {
  const v = await leggi(p);
  assert.deepEqual([v['s-grammi'], v['s-ora']], [grammi, minuti]);
  return v;
}
/** Campo ai grammi del piano per il lievito scelto, cursore al forno. */
async function tornati(p, c) {
  const v = await leggi(p), piano = await leggiPiano(p);
  assert.deepEqual([v['s-grammi'] + ' g', Number(v['s-ora']), v['s-ora-testo']], [piano.lieviti[c.y], (c.f + c.a) * 60, piano.orari.forno]);
  return v;
}
test('punto 6: scrivendo W1 e poi W2 grammi e cursore restano', async (t) => {
  const { p } = await cambiati(t);
  await p.click('#due-farine summary');
  for (const [id, w] of [['w1', '240'], ['w2', '400']]) {
    await p.locator('#' + id).pressSequentially(w);
    const v = await restano(p);
    volumeUguale(v['s-volume'], 1.28, 1.64);
    vicino(orologio(v['s-pronta']), orologio(CASI.A2.pronta), TOL.minuti, 'pronta dopo ' + id);
  }
  assert.ok(await p.locator('[data-g1]').isVisible(), 'la miscela del piano segue i W');
});
test('punto 6: il cursore resta scrivendo altri grammi', async (t) => {
  const { p } = await cambiati(t);
  for (const g of ['0,55', '2,2', '1,1']) { await scrivi(p, g); await restano(p, g); }
});
test('punto 6: in fondo con 0,55 g, il cursore resta scrivendo 2,2', async (t) => {
  const { p } = await conSezione(t);
  await scrivi(p, '0,55');
  vicino((await leggi(p)).max, 3367, TOL.minuti, 'massimo con 0,55 g');
  await p.focus('#s-ora'); await p.keyboard.press('End');
  const fondo = await leggi(p);
  assert.equal(Number(fondo['s-ora']), fondo.max, 'cursore in fondo');
  await scrivi(p, '2,2');
  await restano(p, '2,2', fondo['s-ora']);
});
test('punto 6: con 0,05 g il massimo è 102 h', async (t) => {
  const { p } = await conSezione(t);
  await scrivi(p, '0,05');
  const v = await leggi(p);
  vicino(v.max, 6120, TOL.minuti, 'massimo');
  vicino(dallImpasto(CASI.A, v['s-pronta']) / 60, 142, 0.5, 'ore di «pronto»');
});
for (const [che, cambia, dopo] of [
  ['impasto 1500 g', (p) => imposta(p, 'impasto', 1500), { g: 1500 }],
  ['impasto 1005 g, che propone ancora 1,1', (p) => imposta(p, 'impasto', 1005), { g: 1005, proposti: '1,1' }],
  ['lievito secco', (p) => scegliLievito(p, 'secco'), { y: 'secco' }],
  ['ambiente 22 °C', (p) => imposta(p, 'tAmbiente', 22), { T: 22 }],
  ['frigo 6 °C', (p) => imposta(p, 'tFrigo', 6), { Tf: 6 }],
  ["un'ora di forno più tardi", (p) => imposta(p, 'ora-forno', '01:07'), { f: 25 }],
  ['8 h di ambiente, stesso forno', (p) => imposta(p, 'maturazione', 8), { f: 22, a: 8 }],
]) test('punto 6: ' + che + ': tornano grammi proposti e cursore al forno', async (t) => {
  const { p } = await cambiati(t);
  await cambia(p);
  const v = await tornati(p, { ...CASI.A, ...dopo });
  assert.notEqual(v['s-grammi'], '2,2');
  if (dopo.proposti) assert.equal(v['s-grammi'], dopo.proposti);
});
async function salvaRicetta(p, nome) { await p.fill('#nome', nome); await p.click('#salva button[type="submit"]'); }
const carica = (p, nome) => p.locator('[data-carica]').filter({ hasText: nome }).click();
test('punto 6: ricetta con altri ingressi: tornano; con gli stessi ingressi: restano', async (t) => {
  const { p } = await conSezione(t);
  await salvaRicetta(p, 'Stessa');
  await imposta(p, 'impasto', 1500); await salvaRicetta(p, 'Altra');
  await imposta(p, 'impasto', 1000);
  await scrivi(p, '2,2'); await cursore(p, 1440);
  await t.test('stessi ingressi', async () => { await carica(p, 'Stessa'); await restano(p); });
  await t.test('altri ingressi', async () => { await carica(p, 'Altra'); assert.equal(await p.inputValue('#impasto'), '1500'); await tornati(p, { ...CASI.A, g: 1500 }); });
});

// --- punto 7 ---
test('punto 7: teglia con i suoi valori (D29); tornati alla tonda, grammi proposti', async (t) => {
  const { p } = await cambiati(t);
  await p.click('text=Teglia');
  const v = await leggi(p);
  assert.ok(v.simulatore, 'la sezione si vede');
  const piano = await leggiPiano(p);
  assert.equal(v['s-grammi'] + ' g', piano.lieviti.fresco);
  vicino(orologio(v['s-pronta']), orologio(piano.orari.forno), 15, 'pronta vicino al forno');
  assert.match(v['s-teglia'] ?? '', /da 2 a 6 volte/);
  assert.equal(v['s-tarato'], TARATO);
  assert.equal(v['s-campo'], null);
  leggiVolume(v['s-volume']); leggiGradi(v['s-cuore-staglio']); leggiGradi(v['s-cuore-forno']);
  assert.match(await p.textContent('#s-pronta-che'), /pronto per il forno/);
  assert.equal(await p.textContent('#s-cuore-quando'), 'alla stesura');
  assert.match(await p.textContent('#s-volume-rif'), /^Panetti, rispetto allo staglio/);
  await cursore(p, 600);
  assert.match(await p.textContent('#s-volume-rif'), /^Massa intera/);
  await larghezza(p, 'teglia');
  await p.click('text=Tonda napoletana');
  const w = await tornati(p, CASI.A);
  assert.deepEqual([w['s-grammi'], w['s-teglia']], ['1,1', null]);
});
test("punto 7: forno prima dell'impasto: sezione nascosta; corretto l'errore, restano 2,2 g e cursore", async (t) => {
  const { p } = await cambiati(t);
  await p.selectOption('#giorno', '0'); // 00:07 di oggi, impasto alle 18:07
  assert.ok(await p.isVisible('#errore'));
  assert.equal((await leggi(p)).simulatore, null, 'sezione nascosta');
  await p.selectOption('#giorno', '2');
  assert.ok(await p.isHidden('#errore'));
  await restano(p);
});
test("punto 7: con l'ora d'impasto vuota orari relativi, senza «60 min»", async (t) => {
  const { p } = await conSezione(t);
  await imposta(p, 'inizio', '');
  const relativo = (x) => { const m = /^\+(\d+) h(?: (\d\d) min)?$/.exec(x); assert.ok(m && Number(m[2] ?? 0) < 60, 'ora relativa: ' + x); return Number(m[1]) * 60 + Number(m[2] ?? 0); };
  await t.test('grammi proposti', async () => {
    const v = await leggi(p), f = /^tra (.+) e (.+)$/.exec(v['s-fascia'] ?? '');
    vicino(relativo(v['s-pronta']), 1817, TOL.minuti, 'pronta');
    vicino(relativo(f[1]), 1703, TOL.minuti, 'fascia'); vicino(relativo(f[2]), 1930, TOL.minuti, 'fascia');
    assert.equal(v['s-ora-testo'], '+30 h');
  });
  // 1,32 g: «pronto» a 1739,9 min, che senza arrotondare al minuto si scrive «+28 h 60 min»
  await t.test('1,32 g: +29 h', async () => { await scrivi(p, '1,32'); assert.equal((await leggi(p))['s-pronta'], '+29 h'); });
});

// --- punto 8 ---
const fotografia = (p) => p.evaluate(() => ({ piano: ['#risultati', '#fine', '#uscita', '#temp-forno', '#nota-frigo', '#guida', '#preferite'].map((s) => document.querySelector(s).textContent),
  dose: document.body.dataset.lievito, memoria: Object.fromEntries(Object.entries(localStorage).sort()) }));
const ricette = (p) => p.evaluate(() => Object.fromEntries(JSON.parse(localStorage.getItem('impasto:preferite')).map((r) => [r.nome, { ingressi: r.ingressi, quantita: r.quantita }])));
test('punto 8: grammi, cursore e grammi illeggibili non toccano piano, localStorage e rete', async (t) => {
  const { p, richieste, errori } = await conSezione(t);
  await p.evaluate(() => navigator.serviceWorker.ready);
  assert.ok(richieste.some((u) => u.endsWith('/api/io')), 'richiesta di avvio già fatta');
  const prima = await fotografia(p), n = richieste.length;
  for (const [che, azione] of [['grammi', () => scrivi(p, '2,2')], ['cursore', () => cursore(p, 1440)], ['grammi illeggibili', () => scrivi(p, '2abc')]])
    await t.test(che, async () => {
      await azione();
      assert.deepEqual(await fotografia(p), prima);
      await new Promise((r) => setTimeout(r, 200));
      assert.deepEqual(richieste.slice(n), []);
    });
  assert.deepEqual(errori, []);
});
test('punto 8: una ricetta salvata con 2,2 g scritti ha i grammi del piano', async (t) => {
  const { p } = await conSezione(t);
  await salvaRicetta(p, 'Prima');
  await scrivi(p, '2,2');
  await salvaRicetta(p, 'Dopo');
  const r = await ricette(p);
  assert.deepEqual(r.Dopo, r.Prima);
  assert.equal(r.Dopo.quantita.lievito.toFixed(1), '1.1');
});
test('punto 8 (passa già): piano del caso A come prima del simulatore', async () => {
  const { piano } = await lettura('A', CASI.A);
  assert.deepEqual(piano, { lieviti: { fresco: '1,1 g', secco: '0,46 g', istantaneo: '0,38 g' }, w: 'W 300–350 · indicativo', oltre: false,
    ingredienti: { farina: '595 g', acqua: '387 g', sale: '16,7 g' },
    orari: { impasto: '18:07', uscita: '18:07 +1 g', staglio: '18:07 +1 g', accensione: '23:22 +1 g', forno: '00:07 +2 g' } });
});
test('punto 8 (passa già): una ricetta salvata ha i grammi del piano; a riposo niente rete né scritture', async (t) => {
  const { p, ctx, richieste } = await pagina();
  t.after(() => ctx.close());
  await programma(p, CASI.A);
  await salvaRicetta(p, 'Sola');
  assert.equal((await ricette(p)).Sola.quantita.lievito.toFixed(1), '1.1');
  await p.evaluate(() => navigator.serviceWorker.ready);
  const prima = await fotografia(p), n = richieste.length;
  await new Promise((r) => setTimeout(r, 300));
  assert.deepEqual([await fotografia(p), richieste.slice(n)], [prima, []]);
});

// --- punto 9 ---
/** Ricarica senza rete dopo la prima visita: la pagina viene solo dalla lista di file del service worker. */
async function senzaRete({ p, ctx }) {
  await p.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  await ctx.setOffline(true);
  await p.reload();
}
test('punto 9: ricarica senza rete con gli stessi testi', async (t) => {
  const x = await conSezione(t), prima = await leggi(x.p);
  assert.equal(prima['s-grammi'], '1,1');
  await senzaRete(x);
  await presente(x.p);
  assert.deepEqual(await leggi(x.p), prima);
  assert.deepEqual(x.errori, []);
});
test('punto 9 (passa già): ricarica senza rete con lo stesso piano', async (t) => {
  const x = await pagina();
  t.after(() => x.ctx.close());
  await programma(x.p, CASI.A);
  const prima = await leggiPiano(x.p);
  await senzaRete(x);
  assert.deepEqual(await leggiPiano(x.p), prima);
});
const larghezza = async (p, che) => {
  const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  assert.ok(cw === 360 && sw <= cw, che + ': ' + sw + ' > ' + cw);
};
test('punto 9: 360 px senza scorrimento, campo e cursore da 44 px con un nome', async (t) => {
  const { p } = await conSezione(t);
  for (const g of ['1,1', '0,55', '0,17', '2abc']) { await scrivi(p, g); await larghezza(p, g + ' g'); }
  await scrivi(p, '2,2');
  for (const [id, ruolo] of [['s-grammi', 'textbox'], ['s-ora', 'slider']]) {
    const alto = (await p.locator('#' + id).boundingBox()).height;
    assert.ok(alto >= 44, id + ' alto ' + alto);
    assert.equal(await p.locator('#' + id).and(p.getByRole(ruolo, { name: /\p{L}{3}/u })).count(), 1, 'nome accessibile di ' + id);
  }
  assert.equal(await p.getAttribute('#s-grammi', 'type'), 'text');
});
test('punto 9 (passa già): 360 px senza scorrimento orizzontale', async (t) => {
  const { p, ctx } = await pagina();
  t.after(() => ctx.close());
  await programma(p, CASI.A);
  await larghezza(p, 'caso A');
});
test('punto 9: nessun errore in console con la sezione usata in tutti i casi', async () => {
  for (const n of NOMI) assert.deepEqual((await letturaConSezione(n)).errori, [], 'caso ' + n);
});
test('punto 9 (passa già): nessun errore in console calcolando tutti i casi', async () => {
  for (const n of NOMI) assert.deepEqual((await lettura(n, CASI[n])).errori, [], 'caso ' + n);
});
for (const g of [1000, 10000]) test('punto 9: ricalcolo entro 100 ms con la CPU 4 volte più lenta, 72+8 h, ' + g / 1000 + ' kg', async (t) => {
  // orologio vero: quello fermo sostituisce anche performance.now
  const { p, ctx } = await conSezione(t, { ...CASI.A, ini: '10:00', f: 72, a: 8, g }, { orologioVero: true });
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const { ms, dosi } = await p.evaluate(async (g) => {
    const campo = document.querySelector('#impasto'), ms = [], dosi = new Set();
    for (let k = 1; k <= 20; k++) {
      await new Promise((r) => setTimeout(r, 30));
      campo.value = String(g + 10 * k); // sempre un impasto nuovo: niente valori già pronti
      const t0 = performance.now();
      campo.dispatchEvent(new Event('input', { bubbles: true }));
      document.body.getBoundingClientRect();
      ms.push(performance.now() - t0); dosi.add(document.querySelector('[data-ing="farina"]').textContent);
    }
    return { ms: ms.sort((a, b) => a - b), dosi: dosi.size };
  }, g);
  assert.equal(dosi, 20, 'ricalcoli fatti');
  leggiGradi((await leggi(p))['s-cuore-forno']);
  const mediana = (ms[9] + ms[10]) / 2;
  t.diagnostic('mediana ' + mediana.toFixed(1) + ' ms, massimo ' + ms[19].toFixed(1) + ' ms');
  assert.ok(mediana > 0 && mediana <= 100, 'mediana ' + mediana.toFixed(1) + ' ms');
});
test('punto 9: versione 19 in sw.js e ui.js', async () => {
  const file = (f) => readFile(new URL('../app/' + f, import.meta.url), 'utf8');
  assert.deepEqual([(await file('sw.js')).match(/'impasto-v(\d+)'/)?.[1], (await file('ui.js')).match(/VERSIONE = \{ n: (\d+)/)?.[1]], ['19', '19']);
});

// --- C22 punto 10 (openspec/changes/correzioni-username-e-teglia/design.md) ---
test('C22 punto 10: accanto ai grammi c\'è il lievito scelto', async (t) => {
  const { p } = await conSezione(t), letti = [];
  for (const y of ['fresco', 'secco', 'istantaneo', 'fresco']) { await scegliLievito(p, y); letti.push((await p.textContent('#s-lievito')).trim()); }
  assert.deepEqual(letti, ['lievito fresco', 'lievito secco attivo', 'lievito istantaneo', 'lievito fresco']);
});
