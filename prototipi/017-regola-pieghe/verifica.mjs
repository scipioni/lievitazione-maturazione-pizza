// Esaminatore dei punti 1-3 di P-017. Uso: node verifica.mjs dati.csv [--regola=piatta|scambiata]
import { readFileSync } from 'node:fs';
import { REGOLA, fascia } from './regola.mjs';

export function leggiCsv(testo) {
  const righe = []; let campo = '', riga = [], q = false;
  for (let k = 0; k < testo.length; k++) {
    const c = testo[k];
    if (q) { if (c === '"' && testo[k + 1] === '"') { campo += '"'; k++; } else if (c === '"') q = false; else campo += c; continue; }
    if (c === '"') q = true; else if (c === ',') { riga.push(campo); campo = ''; }
    else if (c === '\n') { riga.push(campo); righe.push(riga); riga = []; campo = ''; }
    else if (c !== '\r') campo += c;
  }
  if (campo || riga.length) { riga.push(campo); righe.push(riga); }
  const [int, ...corpo] = righe.filter((r) => r.some((x) => x.trim()));
  return corpo.map((r) => Object.fromEntries(int.map((h, j) => [h.trim(), (r[j] ?? '').trim()])));
}

const num = (s) => (s === '' || s == null ? null : Number(String(s).replace(',', '.')));
// Un minimo senza massimo («almeno 2 h») è aperto: [min, ∞), quindi più severo; un massimo senza minimo vale [max, max].
const iv = (a, b) => { const x = num(a), y = num(b); if (x == null && y == null) return null; return [x ?? y, y ?? Infinity]; };

/** Dato normalizzato: intervalli [min, max] delle grandezze dichiarate. */
export function dato(r) {
  return {
    id: r.id, fonte: r.url || r.fonte, tipo: r.tipo, // la fonte è la pagina: due dati della stessa pagina sono una fonte
    idr: iv(r.idr_min, r.idr_max), p: iv(r.puntata_h_min, r.puntata_h_max),
    serie: iv(r.serie_min, r.serie_max), alt: iv(r.serie_alt_min, r.serie_alt_max), i: iv(r.int_min, r.int_max),
  };
}
const centro = (x) => (Number.isFinite(x[1]) ? (x[0] + x[1]) / 2 : x[0]);
const sta = (x, [a, b]) => x == null || (x[0] >= a && x[1] <= b);

/** Righe della regola che valgono per il dato: quella del centro e, se gli estremi cadono altrove, anche quelle. */
export function righe(d, regola) {
  return [...new Set([d.idr[0], centro(d.idr), d.idr[1]].map((h) => fascia(h, regola)))];
}
export function dentroRiga(d, r) {
  const letture = d.alt ? [d.serie, d.alt] : [d.serie];
  return sta(d.p, r.P) && sta(d.i, r.I) && letture.every((s) => sta(s, r.N));
}
export const dentro = (d, regola) => righe(d, regola).every((r) => dentroRiga(d, r));

export function valido(d) {
  const quante = [d.p, d.serie, d.i].filter(Boolean).length;
  return d.idr && quante >= 2;
}

/** Pesi: ogni fonte vale 1, divisa fra i suoi dati. */
export function pesi(ds) {
  const n = new Map(); for (const d of ds) n.set(d.fonte, (n.get(d.fonte) ?? 0) + 1);
  return ds.map((d) => 1 / n.get(d.fonte));
}
function quota(ds, w, test) { const t = w.reduce((a, b) => a + b, 0); return t ? ds.reduce((s, d, k) => s + (test(d) ? w[k] : 0), 0) / t : NaN; }

function ranghi(v) {
  const o = v.map((x, k) => [x, k]).sort((a, b) => a[0] - b[0]); const r = Array(v.length);
  for (let k = 0; k < o.length;) { let j = k; while (j + 1 < o.length && o[j + 1][0] === o[k][0]) j++; for (let m = k; m <= j; m++) r[o[m][1]] = (k + j) / 2 + 1; k = j + 1; }
  return r;
}
export function spearman(x, y) {
  if (x.length < 3) return NaN;
  const a = ranghi(x), b = ranghi(y), ma = a.reduce((s, v) => s + v, 0) / a.length, mb = b.reduce((s, v) => s + v, 0) / b.length;
  let n = 0, da = 0, db = 0; for (let k = 0; k < a.length; k++) { n += (a[k] - ma) * (b[k] - mb); da += (a[k] - ma) ** 2; db += (b[k] - mb) ** 2; }
  return da && db ? n / Math.sqrt(da * db) : NaN;
}

export const PIATTA = REGOLA.map((r) => ({ ...REGOLA[1], f: r.f, da: r.da, a: r.a }));

export function esamina(righeCsv, regola = REGOLA, log = () => {}) {
  const tutti = righeCsv.map(dato), ds = tutti.filter(valido), w = pesi(ds);
  const F = (d) => fascia(centro(d.idr), regola).f;
  const fonti = new Set(ds.map((d) => d.fonte));
  const conta = (f) => ds.filter((d) => F(d) === f).length;
  const autorevoli = ds.filter((d) => ['scuola', 'manuale', 'disciplinare'].includes(d.tipo)).length;
  for (const d of ds) log(`${d.id.padEnd(4)} ${F(d)} idr ${d.idr} p ${d.p ?? '-'} serie ${d.serie ?? '-'}${d.alt ? ' alt ' + d.alt : ''} int ${d.i ?? '-'} ${d.tipo.padEnd(13)} ${dentro(d, regola) ? 'dentro' : 'FUORI'}  ${d.fonte}`);
  log(`scartati (meno di due grandezze o idratazione mancante): ${tutti.length - ds.length}`);
  const p1 = { dati: ds.length, fonti: fonti.size, F1: conta('F1'), F2: conta('F2'), F3: conta('F3'), F4: conta('F4'), autorevoli };
  p1.ok = p1.dati >= 12 && p1.fonti >= 8 && p1.F2 >= 4 && p1.F4 >= 4 && autorevoli * 2 >= p1.dati;
  const q = quota(ds, w, (d) => dentro(d, regola));
  const perF = (f) => { const s = ds.map((d, k) => [d, w[k]]).filter(([d]) => F(d) === f); return quota(s.map((x) => x[0]), s.map((x) => x[1]), (d) => dentro(d, regola)); };
  const p2 = { quota: q, F2: perF('F2'), F4: perF('F4') };
  p2.ok = q >= 0.75 && p2.F2 >= 2 / 3 && p2.F4 >= 2 / 3;
  const piatta = quota(ds, w, (d) => dentro(d, PIATTA));
  const spec = {};
  for (const r of regola) {
    const altre = ds.map((d, k) => [d, w[k]]).filter(([d]) => F(d) !== r.f);
    if (!ds.some((d) => F(d) === r.f)) { spec[r.f] = 'senza dati'; continue; }
    spec[r.f] = quota(altre.map((x) => x[0]), altre.map((x) => x[1]), (d) => dentroRiga(d, r));
  }
  const cs = ds.filter((d) => d.serie);
  const rho = Math.min(spearman(cs.map((d) => centro(d.idr)), cs.map((d) => centro(d.serie))),
    spearman(cs.map((d) => centro(d.idr)), cs.map((d) => centro(d.alt ?? d.serie))));
  const p3 = { regola: q, piatta, scarto: q - piatta, specificita: spec, rho, nSerie: cs.length };
  p3.ok = q - piatta >= 0.25 && Object.values(spec).every((v) => v === 'senza dati' || v <= 0.5) && rho > 0.3;
  return { p1, p2, p3 };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const f = process.argv[2] ?? 'dati.csv';
  const r = esamina(leggiCsv(readFileSync(f, 'utf8')), REGOLA, (s) => console.log(s));
  const fmt = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
  console.log('punto 1', fmt(r.p1)); console.log('punto 2', fmt(r.p2)); console.log('punto 3', fmt(r.p3));
}
