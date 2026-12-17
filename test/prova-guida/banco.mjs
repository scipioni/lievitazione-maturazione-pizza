// C18 punto 1: banco di P-016 (42 casi × 3 inizi e H1–H7) sul prodotto congelato, con l'esaminatore di P-016
// riscritto per i testi di Q38 (letterali in attesi.mjs) e per passi(calcola(...)). Uso: TZ=Europe/Rome node banco.mjs
process.env.TZ = 'Europe/Rome';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { copiaCongelata, VARIANTI } from './comune.mjs';
import { T, ing, FARE, FASE, PERCHE, MANO, P1, P2 } from './attesi.mjs';

const MIN = 60000;
const INIZI = ['2026-12-15T18:07:00+01:00', '2027-03-26T18:07:00+01:00', '2026-10-23T18:07:00+02:00'];

/** Azioni attese (codice, istante) da calcola e dalle regole di P-016. */
function attese(calcola, i, inizio) {
  const r = calcola(i), az = [];
  const pu = i.oreFrigo > 0 ? i.puntata ?? null : null;
  for (const e of r.eventi) {
    if (e.codice === 'impasto') {
      az.push([i.oreFrigo === 0 ? 'impasto-ambiente' : pu ? 'impasto-puntata' : 'impasto-frigo', inizio]);
      if (pu) for (let k = 1; k <= pu.pieghe; k++) az.push(['piega', inizio + k * pu.intervallo * MIN]);
    } else az.push([e.codice, inizio + Math.round(e.ore * 60) * MIN]);
  }
  const per = new Map();
  for (const [c, ms] of az) { const m = Math.floor(ms / MIN) * MIN; per.set(m, [...(per.get(m) ?? []), [c, ms]]); }
  return [...per.entries()].sort((a, b) => a[0] - b[0]).map(([, l]) => ({ ms: l[0][1], codici: l.map(([c]) => c) }));
}

export function esamina(G, calcola) {
  const err = [];
  let esecuzioni = 0;
  const controlla = (nome, ps, att) => {
    if (ps.length !== att.length) { err.push(`${nome}: ${ps.length} passi invece di ${att.length}`); return; }
    for (let k = 0; k < ps.length; k++) {
      const q = ps[k], a = att[k], ult = a.codici[a.codici.length - 1];
      if (q.ms !== a.ms) err.push(`${nome}: passo ${k} alle ${new Date(q.ms).toISOString()} invece di ${new Date(a.ms).toISOString()}`);
      if ([...q.codici].sort().join() !== [...a.codici].sort().join()) err.push(`${nome}: passo ${k} codici ${q.codici}`);
      if (k && !(q.ms > ps[k - 1].ms)) err.push(`${nome}: passo ${k} non dopo il precedente`);
      if (q.fase !== FASE[ult] || q.perche !== PERCHE[ult] || q.fare !== a.codici.map((c) => FARE[c]).join(' ')) err.push(`${nome}: testi del passo ${k}`);
    }
    // stato per minuto, da 10 min prima a 10 min dopo il forno
    const ms = att.map((a) => a.ms);
    for (let t = ms[0] - 10 * MIN; t <= ms[ms.length - 1] + 10 * MIN; t += MIN) {
      const k = ms.filter((m) => m <= t).length - 1, s = G.stato(ps, t);
      const tipo = k < 0 ? 'prima' : k === ms.length - 1 ? 'finito' : 'fase';
      if (s.tipo !== tipo || s.indice !== k || (tipo !== 'finito' && s.mancano !== ms[k + 1] - t)) { err.push(`${nome}: stato alle ${new Date(t).toISOString()}`); break; }
    }
  };
  const casi = [];
  for (const tipo of ['tonda', 'teglia']) for (const F of [0, 24, 48]) for (const A of [2, 4, 8]) for (const pu of F ? [null, P1, P2] : [null]) casi.push(ing(tipo, F, A, pu));
  for (const i of casi) for (const s of INIZI) {
    esecuzioni++;
    const inizio = T(s);
    controlla(`${i.tipo} F${i.oreFrigo} A${i.oreAmbiente} p${i.puntata?.ore ?? 0} ${s}`, G.passi(calcola(i), inizio), attese(calcola, i, inizio));
  }
  const mano = {};
  for (const [nome, [i, ini, att]] of Object.entries(MANO)) {
    if (!/^H/.test(nome)) continue;
    const n0 = err.length;
    controlla(nome, G.passi(calcola(i), T(ini)), att.map(([s, c]) => ({ ms: T(s), codici: c })));
    mano[nome] = err.length === n0;
  }
  return { casi: casi.length, esecuzioni, mano, errori: err.length, primi: err.slice(0, 5), confini: err.some((e) => / stato alle /.test(e)), soloStato: err.length > 0 && err.every((e) => / stato alle /.test(e)) };
}

const ATTESI_VARIANTI = { 'ora ingenua': ['H4', 'H5', 'H6'], 'piega mancante': ['H1', 'H4', 'H7'], 'sposta 15 min': ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7'] };
const NODE = {
  'piega mancante': ['k <= pu.pieghe', 'k < pu.pieghe'],
  'sposta 15 min': ['const istante = (inizio, ore) => inizio + Math.round(ore * 60) * MIN;', 'const istante = (inizio, ore) => inizio + Math.round(ore * 60) * MIN + (ore > 0 ? 15 * MIN : 0);'],
  'confine vecchio': ['ps[j].ms <= t', 'ps[j].ms < t'],
};

export async function punto1() {
  const c = await copiaCongelata();
  const dir = await mkdtemp(join(tmpdir(), 'c18n-'));
  try {
    const { calcola } = await import(pathToFileURL(join(c.app, 'modello.js')));
    const sorgente = await readFile(join(c.app, 'guida.js'), 'utf8');
    const prodotto = esamina(await import(pathToFileURL(join(c.app, 'guida.js'))), calcola);
    const ok = prodotto.casi === 42 && prodotto.esecuzioni === 126 && prodotto.errori === 0 && Object.keys(prodotto.mano).length === 7 && Object.values(prodotto.mano).every(Boolean);
    const varianti = {};
    const tutte = { 'ora ingenua': VARIANTI['ora ingenua'][1][0], ...NODE };
    for (const [nome, [da, a]] of Object.entries(tutte)) {
      if (sorgente.split(da).length !== 2) throw new Error('ancora non unica: ' + nome);
      const f = join(dir, nome.replace(/\W/g, '-') + '.mjs');
      await writeFile(f, sorgente.replace(da, () => a));
      const e = esamina(await import(pathToFileURL(f)), calcola);
      const cadute = Object.entries(e.mano).filter(([, v]) => !v).map(([k]) => k);
      const atteso = nome === 'confine vecchio' ? e.soloStato : JSON.stringify(cadute) === JSON.stringify(ATTESI_VARIANTI[nome]);
      varianti[nome] = { cadute, confini: e.confini, solo_stato: e.soloStato, errori: e.errori, come_atteso: atteso };
    }
    return { ok: ok && Object.values(varianti).every((v) => v.come_atteso), prodotto, varianti };
  } finally { await c.togli(); await rm(dir, { recursive: true, force: true }); }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(await punto1(), null, 1));
