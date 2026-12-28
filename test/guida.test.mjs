// C17 guida-tempo-reale: passi, stato, conto, calendario e testi (punti 2, 3, 6, 8 del criterio). Attesi letterali da
// prototipi/016-fasi-guida/ESITO.md (H1–H7) e scritti a mano prima del codice (B1–B3); mai costruiti con la guida stessa.
process.env.TZ = 'Europe/Rome';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { calcola } from '../app/modello.js';
import { T, ing, FARE, PERCHE_PUNTATA, PERCHE_PIEGA, VIETATI, VIETATI_TEGLIA, testiDi, P1, P2, MANO, fmtConto } from './dati/guida-attesi.mjs';

const GUIDA = new URL('../app/guida.js', import.meta.url);
const MIN = 60000;

// --- griglia di P-016 (punto 2 c) ---
const INIZI = ['2026-12-15T18:07:00+01:00', '2027-03-26T18:07:00+01:00', '2026-10-23T18:07:00+02:00'];
function griglia() {
  const casi = [];
  for (const tipo of ['tonda', 'teglia']) for (const F of [0, 24, 48]) for (const A of [2, 4, 8])
    for (const pu of F ? [null, P1, P2] : [null]) for (const ini of INIZI) casi.push([ing(tipo, F, A, pu), T(ini)]);
  for (const pu of [{ ore: 1.5, pieghe: 0, intervallo: 20 }, { ore: 3, pieghe: 6, intervallo: 25 }]) casi.push([ing('tonda', 24, 4, pu), T(INIZI[0])]);
  casi.push([ing('tonda', 24, 4, P1), T('2026-12-15T18:07:23.456+01:00')]);
  return casi;
}

/** Esaminatore della griglia, scritto a parte: azioni attese da calcola e dalle regole del criterio. */
function attese(i, inizio) {
  const r = calcola(i), az = [];
  for (const e of r.eventi) {
    if (e.codice === 'impasto') {
      az.push([i.oreFrigo > 0 ? (r.puntata ? 'impasto-puntata' : 'impasto-frigo') : 'impasto-ambiente', inizio]);
      if (r.puntata) for (let k = 1; k <= r.puntata.pieghe; k++) az.push(['piega', inizio + k * r.puntata.intervallo * MIN]);
    } else az.push([e.codice, inizio + Math.round(e.ore * 60) * MIN]);
  }
  return az;
}

/** Controlli dei punti 2 e 3 su un modulo della guida: elenco dei difetti trovati (vuoto = passa). */
export function difettiPassi(G) {
  const err = [];
  for (const [nome, [i, ini, att]] of Object.entries(MANO)) {
    const ps = G.passi(calcola(i), T(ini));
    const vis = ps.map((p) => [p.ms, p.codici.join('+')]), exp = att.map(([s, c]) => [T(s), c.join('+')]);
    if (JSON.stringify(vis) !== JSON.stringify(exp)) err.push(nome + ': ' + JSON.stringify(vis.map(([m, c]) => [new Date(m).toISOString(), c])));
  }
  for (const [i, inizio] of griglia()) {
    const ps = G.passi(calcola(i), inizio), att = attese(i, inizio);
    const az = ps.flatMap((p) => p.codici.map((c) => [c, p.ms]));
    const ord = (l) => l.map((x) => x.join('@')).sort().join(',');
    if (ord(az) !== ord(att)) { err.push('griglia ' + JSON.stringify(i) + ' azioni'); continue; }
    for (let k = 0; k < ps.length; k++) {
      const p = ps[k];
      if (!p.codici.length) err.push('passo vuoto');
      if (k && !(p.ms > ps[k - 1].ms)) err.push('ordine');
      if (p.fase !== G.TESTI[p.codici[p.codici.length - 1]].fase) err.push('fase ' + p.codici);
    }
    if (ps.length !== new Set(att.map(([, m]) => Math.floor(m / MIN))).size) err.push('passi uniti fuori minuto');
  }
  return err;
}
export function difettiStato(G) {
  const err = [];
  const h1 = G.passi(calcola(MANO.H1[0]), T(MANO.H1[1]));
  const chiedi = (ps, s) => G.stato(ps, T(s));
  let s = chiedi(h1, '2026-12-15T18:06+01:00'); if (s.tipo !== 'prima' || s.mancano !== MIN) err.push('H1 18:06 ' + JSON.stringify(s));
  s = chiedi(h1, '2026-12-15T18:07+01:00'); if (s.tipo !== 'fase' || h1[s.indice].codici[0] !== 'impasto-puntata') err.push('H1 18:07');
  s = chiedi(h1, '2026-12-15T18:21:59+01:00'); if (s.tipo !== 'fase' || s.indice !== 0 || s.mancano !== 1000) err.push('H1 18:21:59 ' + JSON.stringify(s));
  s = chiedi(h1, '2026-12-15T18:22+01:00'); if (s.tipo !== 'fase' || h1[s.indice].codici[0] !== 'piega' || s.indice !== 1) err.push('H1 18:22');
  s = chiedi(h1, '2026-12-16T22:07+01:00'); if (s.tipo !== 'finito' || s.prossima !== undefined) err.push('H1 forno ' + JSON.stringify(s));
  const h6 = G.passi(calcola(MANO.H6[0]), T(MANO.H6[1]));
  s = chiedi(h6, '2026-10-25T01:30Z'); if (s.tipo !== 'fase' || h6[s.indice].fase !== 'Preriscaldo' || s.mancano !== 7 * MIN) err.push('H6 01:30Z ' + JSON.stringify(s));
  for (const [i, inizio] of griglia()) {
    const ps = G.passi(calcola(i), inizio), ms = ps.map((p) => p.ms);
    for (let t = ms[0] - 10 * MIN; t <= ms[ms.length - 1] + 10 * MIN; t += MIN) {
      const k = ms.filter((m) => m <= t).length - 1, s = G.stato(ps, t);
      const tipo = k < 0 ? 'prima' : k === ms.length - 1 ? 'finito' : 'fase';
      if (s.tipo !== tipo || s.indice !== k || (tipo !== 'finito' && s.mancano !== ms[k + 1] - t)) { err.push('stato ' + new Date(t).toISOString()); break; }
    }
  }
  return err;
}

test('punto 2: passi dai casi a mano H1–H7, B1–B3 e dalla griglia di P-016', async () => {
  assert.equal(new Date('2026-10-24T12:00Z').getTimezoneOffset(), -120, 'fuso di Roma');
  assert.equal(new Date('2026-10-26T12:00Z').getTimezoneOffset(), -60, 'fuso di Roma');
  assert.deepEqual(difettiPassi(await import(GUIDA)), []);
});

test('punto 3: stato a mano e sulla griglia, conto alla rovescia', async () => {
  const G = await import(GUIDA);
  assert.deepEqual(difettiStato(G), []);
  for (const [ms, s] of [[0, 'meno di 1 min'], [59999, 'meno di 1 min'], [-5000, 'meno di 1 min'], [-3 * 60 * MIN, 'meno di 1 min'], [60000, '1 min'],
    [3599999, '59 min'], [3600000, '1 h 00 min'], [65 * MIN, '1 h 05 min'], [25 * 60 * MIN, '25 h 00 min']]) assert.equal(G.conto(ms), s, String(ms));
  for (const ms of [0, 59999, 60000, 3599999, 3600000, 3900000, 90000000]) assert.equal(G.conto(ms), fmtConto(ms));
});

// --- calendario (punto 6) ---
/** Controllo di formato RFC 5545: difetti trovati. */
export function difettiIcs(testo) {
  const err = [];
  if (!testo.endsWith('\r\n')) err.push('fine senza CRLF');
  const fisiche = testo.slice(0, -2).split('\r\n');
  for (const r of fisiche) { if (r.includes('\n') || r.includes('\r')) err.push('riga senza CRLF'); if (new TextEncoder().encode(r).length > 75) err.push('riga oltre 75 ottetti'); }
  const righe = testo.replace(/\r\n /g, '').split('\r\n').filter(Boolean);
  const ev = []; let cur = null, al = null;
  for (const r of righe) {
    if (r === 'BEGIN:VEVENT') cur = { al: [] }; else if (r === 'END:VEVENT') { ev.push(cur); cur = null; }
    else if (r === 'BEGIN:VALARM') al = {}; else if (r === 'END:VALARM') { cur?.al.push(al); al = null; }
    else if (cur) { const i = r.indexOf(':'); (al ?? cur)[r.slice(0, i)] = r.slice(i + 1); }
  }
  for (const e of ev) {
    for (const k of ['UID', 'DTSTAMP', 'DTSTART', 'SUMMARY', 'DESCRIPTION']) if (!e[k]) err.push('VEVENT senza ' + k);
    if (e.al.length !== 1) err.push('VEVENT senza un VALARM');
    for (const a of e.al) { if (a.ACTION !== 'DISPLAY') err.push('VALARM senza ACTION'); if (a.TRIGGER !== 'PT0S') err.push('TRIGGER'); if (!a.DESCRIPTION) err.push('VALARM senza DESCRIPTION'); }
  }
  if (new Set(ev.map((e) => e.UID)).size !== ev.length) err.push('UID ripetuti');
  return { err, ev };
}
const togli = (s) => s.replace(/\\([\\;,])/g, '$1').replace(/\\n/g, '\n');
const utcIcs = (s) => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(9, 11), +s.slice(11, 13), +s.slice(13, 15));

test('punto 6: calendario di H1, formato e piegatura', async () => {
  const G = await import(GUIDA);
  const [i, ini, att] = MANO.H1;
  const testo = G.ics(G.passi(calcola(i), T(ini)), { adesso: T(ini), id: 'h1' });
  const { err, ev } = difettiIcs(testo);
  assert.deepEqual(err, []);
  assert.equal(ev.length, 8);
  assert.deepEqual(ev.map((e) => { assert.match(e.DTSTART, /^\d{8}T\d{6}Z$/); return utcIcs(e.DTSTART); }), att.map(([s]) => T(s)));
  ev.forEach((e, k) => {
    assert.equal(togli(e.SUMMARY), att[k][1].map((c) => FARE[c]).join(' '));
    assert.ok(togli(e.DESCRIPTION).length > 0);
  });
  assert.equal(togli(ev[1].DESCRIPTION), PERCHE_PIEGA);
  assert.equal(togli(ev[0].DESCRIPTION), PERCHE_PUNTATA);
  // piegatura diretta: caratteri di più byte, nessuno spezzato
  const lungo = [{ ms: T(ini), codici: ['forno'], fase: 'è'.repeat(10), fare: 'è'.repeat(100) + ' 🍕'.repeat(30), perche: 'a, b; c\\d' }];
  const t2 = G.ics(lungo, { adesso: T(ini), id: 'x' });
  assert.deepEqual(difettiIcs(t2).err, []);
  assert.ok(t2.split('\r\n').some((r) => r.startsWith(' ')), 'almeno una riga piegata');
  assert.ok(!t2.includes('�'));
  const e2 = difettiIcs(t2).ev[0];
  assert.equal(togli(e2.SUMMARY), lungo[0].fare);
  assert.equal(e2.DESCRIPTION, 'a\\, b\\; c\\\\d');
  // il controllo fallisce su una copia guasta
  assert.ok(difettiIcs(testo.replace('\r\nDTSTAMP', '\nDTSTAMP')).err.includes('riga senza CRLF'));
  assert.ok(difettiIcs(testo.replace('ACTION:DISPLAY\r\n', '')).err.includes('VALARM senza ACTION'));
});

test('punto 8: testi della guida (Q38)', async () => {
  const G = await import(GUIDA);
  assert.equal(G.TESTI['impasto-puntata'].perche, PERCHE_PUNTATA);
  assert.equal(G.TESTI.piega.perche, PERCHE_PIEGA);
  for (const [c, t] of Object.entries(G.TESTI)) {
    for (const v of Object.values(t)) assert.doesNotMatch(v, VIETATI, c);
    assert.equal(t.fare, FARE[c], c);
  }
  assert.deepEqual(Object.keys(G.TESTI).sort(), Object.keys(FARE).sort());
});

// --- C22 (Q51): testi secondo il tipo; criterio in openspec/changes/correzioni-username-e-teglia/design.md ---
/** Testi di ogni passo di un tipo, sui casi a mano e sulla griglia, contro le costanti: difetti trovati e passi letti. */
function difettiTesti(G, tipo) {
  const casi = [...Object.values(MANO).map(([i, ini]) => [i, T(ini)]), ...griglia()].filter(([i]) => i.tipo === tipo);
  const err = new Set(); let letti = 0;
  for (const [i, ini] of casi) for (const p of G.passi(calcola(i), ini)) {
    const a = testiDi(tipo, p.codici); letti++;
    if (p.fare !== a.fare) err.add(p.codici + ' fare: ' + p.fare);
    if (p.perche !== a.perche) err.add(p.codici + ' perche: ' + p.perche);
    if (tipo === 'teglia' && VIETATI_TEGLIA.test(p.fare + ' ' + p.perche)) err.add(p.codici + ' parola della tonda');
  }
  return { err: [...err], letti };
}
function difettiTestiIcs(G, casi) {
  const err = [];
  for (const nome of casi) {
    const [i, ini, att] = MANO[nome], { err: e, ev } = difettiIcs(G.ics(G.passi(calcola(i), T(ini)), { adesso: T(ini), id: nome }));
    err.push(...e);
    if (ev.length !== att.length) { err.push(nome + ' eventi'); continue; }
    ev.forEach((x, k) => {
      const a = testiDi(i.tipo, att[k][1]);
      if (togli(x.SUMMARY) !== a.fare || togli(x.al[0].DESCRIPTION) !== a.fare) err.push(nome + ' ' + att[k][1] + ': ' + togli(x.SUMMARY));
      if (togli(x.DESCRIPTION) !== a.perche) err.push(nome + ' ' + att[k][1] + ': ' + togli(x.DESCRIPTION));
    });
  }
  return err;
}
test('C22 punto 5 (F): testi della teglia nei passi e nel calendario', async (t) => {
  const G = await import(GUIDA), { err, letti } = difettiTesti(G, 'teglia');
  assert.ok(letti > 100, 'passi letti: ' + letti);
  await t.test('passi', () => assert.deepEqual(err, []));
  await t.test('calendario', () => assert.deepEqual(difettiTestiIcs(G, ['H2', 'H7', 'B1', 'B4', 'B5']), []));
});
test('C22 punto 6: testi della tonda come prima', async () => {
  const G = await import(GUIDA), { err, letti } = difettiTesti(G, 'tonda');
  assert.ok(letti > 100, 'passi letti: ' + letti);
  assert.deepEqual(err, []);
  assert.deepEqual(difettiTestiIcs(G, ['H1', 'H3', 'B2']), []);
});

// --- varianti sbagliate (punto 9): copie di guida.js modificate, mai il prodotto ---
const VARIANTI = {
  'ora ingenua': ['const istante = (inizio, ore) => inizio + Math.round(ore * 60) * MIN;',
    'const istante = (inizio, ore) => { const d = new Date(inizio); d.setMinutes(d.getMinutes() + Math.round(ore * 60)); return d.getTime(); };', 'passi'],
  'piega mancante': ['k <= pu.pieghe', 'k < pu.pieghe', 'passi'],
  'sposta 15 min': ['const istante = (inizio, ore) => inizio + Math.round(ore * 60) * MIN;',
    'const istante = (inizio, ore) => inizio + Math.round(ore * 60) * MIN + (ore > 0 ? 15 * MIN : 0);', 'passi'],
  'confine vecchio': ['ps[j].ms <= t', 'ps[j].ms < t', 'stato'],
};
test('punto 9: ogni variante sbagliata fa fallire il suo punto', async () => {
  const sorgente = await readFile(GUIDA, 'utf8');
  const dir = await mkdtemp(join(tmpdir(), 'guida-var-'));
  try {
    for (const [nome, [da, a, punto]] of Object.entries(VARIANTI)) {
      assert.ok(sorgente.includes(da), 'ancora della variante ' + nome);
      const f = join(dir, nome.replace(/\W/g, '-') + '.mjs');
      await writeFile(f, sorgente.replace(da, a));
      const V = await import(pathToFileURL(f));
      const d = punto === 'passi' ? difettiPassi(V) : difettiStato(V);
      assert.ok(d.length > 0, nome + ' doveva fallire il punto ' + punto);
    }
  } finally { await rm(dir, { recursive: true, force: true }); }
});
