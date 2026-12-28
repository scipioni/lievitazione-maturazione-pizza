// P-018: esaminatore unico della curva del volume. Uso: node verifica.mjs [serie.csv]
import { readFileSync } from 'node:fs';
import { K, C, velocita, calcola } from '../../app/modello.js';

const file = process.argv[2] ?? new URL('./serie.csv', import.meta.url);
const [testa, ...righe] = readFileSync(file, 'utf8').trim().split(/\r?\n/).map(leggi);
function leggi(r) { // CSV con virgolette
  const out = []; let c = '', q = false;
  for (const ch of r) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(c); c = ''; } else c += ch; }
  return [...out, c];
}
// una fonte = una pubblicazione, non una figura (correzione di conteggio dopo la prima esecuzione)
const pubblicazione = (f) => (/^UC Davis/.test(f) ? 'UC Davis' : /^Dalvi/.test(f) ? 'Dalvi 2016' : f);
const n = (x) => (x === undefined || x.trim() === '' || Number.isNaN(+x) ? null : +x);
const serie = new Map();
for (const r of righe) {
  const o = Object.fromEntries(testa.map((k, i) => [k.trim(), r[i]]));
  if (!serie.has(o.serie)) serie.set(o.serie, { id: o.serie, fonte: pubblicazione(o.fonte), dose: n(o.dose_fresco_pct), T: n(o.temp_c), sale: o.sale_pct, zucchero: o.zucchero_pct, lievito: o.lievito, origine: o.origine_tempo, p: [] });
  serie.get(o.serie).p.push({ t: n(o.ora_h), V: n(o.V), e: n(o.errore_V) ?? 0 });
}
const forme = {
  H1: (x) => x ** K, retta: (x) => x,
  'controllo 0,75': (x) => x ** 0.75, 'controllo 1,75': (x) => x ** 1.75,
  'controllo ritardo 20%': (x) => Math.max(0, (x - 0.2) / 0.8),
};
function raddoppio(p, spost = 0) {
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1].V + spost * p[i - 1].e, b = p[i].V + spost * p[i].e;
    if (a < 2 && b >= 2) return p[i - 1].t + ((2 - a) / (b - a)) * (p[i].t - p[i - 1].t);
  }
  return null;
}
function scarto(s, t2, f) {
  const w = s.p.filter((q) => q.t >= 0.25 * t2 && q.t < t2 * 0.999);
  const ts = [...w.map((q) => q.t), t2];
  const buchi = Math.max(ts[0] - 0.25 * t2, ...ts.slice(1).map((t, i) => t - ts[i]));
  if (w.length < 4 || buchi > 0.25 * t2 + 1e-9) return null;
  const d = w.map((q) => 1 + f(q.t / t2) - q.V);
  return d.reduce((m, x) => (Math.abs(x) > Math.abs(m) ? x : m), 0);
}
const pc = (x) => (100 * x).toFixed(0) + '%';
const S = [...serie.values()];
for (const s of S) { s.p.sort((a, b) => a.t - b.t); s.t2 = raddoppio(s.p); s.max = Math.max(...s.p.map((q) => q.V)); s.fine = s.p.at(-1).t;
  s.previsto = s.dose && s.T !== null ? (C / s.dose) ** (1 / K) / velocita(s.T) : null; }
const fonti = (l) => new Set(l.map((s) => s.fonte)).size;

console.log('== serie'); for (const s of S) console.log(s.id, '|', s.fonte, '| fresco', s.dose, '% |', s.T, '°C | punti', s.p.length, '| t2', s.t2?.toFixed(2) ?? '-', 'h | max', s.max, '| origine', s.origine);
console.log('== punto 1: forma');
let p1;
for (const [nome, f] of Object.entries(forme)) {
  const amm = S.filter((s) => s.t2 && scarto(s, s.t2, f) !== null);
  const es = amm.map((s) => { const d = [s.t2, raddoppio(s.p, -1) ?? s.t2, raddoppio(s.p, 1) ?? s.t2].map((t) => scarto(s, t, f));
    const ok = d.map((x) => x !== null && Math.abs(x) <= 0.1); return { s, d: d[0], v: ok[0] ? (ok.every(Boolean) ? 'sì' : 'incerta') : 'no' }; });
  const si = es.filter((x) => x.v === 'sì');
  const ok = es.length >= 4 && fonti(amm) >= 2 && si.length >= 0.75 * es.length && fonti(si.map((x) => x.s)) >= 2;
  if (nome === 'H1') p1 = ok;
  console.log(nome.padEnd(22), si.length + '/' + es.length, 'fonti', fonti(amm), ok ? 'PASSA' : 'cade', es.map((x) => x.s.id + ' ' + x.d.toFixed(3) + ' ' + x.v).join('; '));
}
console.log('== punto 2: ora assoluta (t2 previsto / osservato)');
const p2s = S.filter((s) => s.previsto && (s.t2 || s.fine >= s.previsto));
const r2 = p2s.map((s) => ({ s, r: s.t2 ? s.previsto / s.t2 : null }));
const b2 = r2.filter((x) => x.r && Math.abs(x.r - 1) <= 0.25);
for (const x of r2) console.log(x.s.id, 'previsto', x.s.previsto.toFixed(2), 'h', x.r ? 'rapporto ' + x.r.toFixed(2) : 'mai 2x: fallita');
console.log(b2.length + '/' + r2.length, r2.length >= 4 && fonti(p2s) >= 2 && b2.length >= 0.75 * r2.length ? 'PASSA' : 'cade');
function coppie(nome, valida, prev, soglia, controlli) {
  // coppie indipendenti: per ogni gruppo ordinato, solo passi tra elementi vicini ammessi
  const c = []; const A = S.filter((s) => s.t2 && s.dose && s.T !== null);
  for (const [i, a] of A.entries()) for (const b of A.slice(i + 1)) if (a.fonte === b.fonte && a.sale === b.sale && a.zucchero === b.zucchero && a.lievito === b.lievito && valida(a, b)) c.push([a, b]);
  const usate = []; const radice = new Map(); const r = (x) => (radice.get(x) ? r(radice.get(x)) : x);
  for (const [a, b] of c) if (r(a) !== r(b)) { radice.set(r(a), r(b)); usate.push([a, b]); }
  console.log('== ' + nome);
  for (const [k, f] of [['H1', prev], ...controlli]) {
    const e = usate.map(([a, b]) => f(a, b) / (a.t2 / b.t2) - 1);
    console.log(k.padEnd(22), e.length + ' coppie', e.length >= 2 && e.every((x) => Math.abs(x) <= soglia) ? 'PASSA' : 'cade', usate.map(([a, b], i) => a.id + '/' + b.id + ' ' + pc(e[i])).join('; '));
  }
}
coppie('punto 3: dose', (a, b) => a.T === b.T && Math.max(a.dose / b.dose, b.dose / a.dose) >= 2, (a, b) => (a.dose / b.dose) ** (-1 / K), 0.1,
  [['controllo nessun eff.', () => 1], ['controllo esp. -1,5', (a, b) => (a.dose / b.dose) ** -1.5], ['esponente -1', (a, b) => b.dose / a.dose]]);
coppie('punto 4: temperatura', (a, b) => a.dose === b.dose && Math.abs(a.T - b.T) >= 10, (a, b) => velocita(b.T) / velocita(a.T), 0.25,
  [['controllo nessun eff.', () => 1], ['Q10 = 2', (a, b) => 2 ** ((b.T - a.T) / 10)]]);
console.log('== punto 5: massimi (plateau o calo finale entro la serie)');
for (const s of S) { const u = s.p.at(-1); const im = s.p.findIndex((q) => q.V === s.max); const v = im < s.p.length - 1 || Math.abs(u.V - s.p.at(-2).V) <= 0.02; console.log(s.id, s.max, v ? 'valido' : 'serie ancora in salita'); }

// H2, come da criterio: stima sulla fonte con più serie, verifica sulle altre
const h2 = (r, m) => (x) => (x <= r ? 0 : ((x - r) / (1 - r)) ** m);
function stima(l) { let b = null; for (let r = 0; r <= 0.5001; r += 0.01) for (let m = 0.5; m <= 3.001; m += 0.02) { const e = Math.max(...l.map((s) => Math.abs(scarto(s, s.t2, h2(r, m))))); if (!b || e < b.e) b = { r, m, e }; } return b; }
const usabili = S.filter((s) => s.t2 && scarto(s, s.t2, (x) => x) !== null);
const per = {}; for (const s of usabili) (per[s.fonte] ??= []).push(s);
const [nomeT, tar] = Object.entries(per).sort((a, b) => b[1].length - a[1].length)[0];
const b = stima(tar); const altre = usabili.filter((s) => s.fonte !== nomeT);
const vh2 = altre.map((s) => [s.id, scarto(s, s.t2, h2(b.r, b.m))]);
console.log('== H2: taratura su', nomeT, tar.length, 'serie, r', b.r.toFixed(2), 'm', b.m.toFixed(2), 'scarto in campione', b.e.toFixed(3));
console.log('verifica', vh2.map(([i, d]) => i + ' ' + d.toFixed(3)).join('; '), '|', altre.length, 'serie (ne servono 4)', altre.length >= 4 && vh2.filter(([, d]) => Math.abs(d) <= 0.1).length >= 0.75 * altre.length ? 'PASSA' : 'cade');
console.log('== esplorazione, fuori dal criterio');
for (const s of usabili) { const x = stima([s]); console.log(s.id, 'forma migliore: r', x.r.toFixed(2), 'm', x.m.toFixed(2), 'scarto', x.e.toFixed(3)); }
const cov = S.find((s) => s.id === 'covino-2023');
if (cov) { console.log('covino, V osservato − H1 con le ore del modello (nessuna normalizzazione):', cov.p.filter((q) => q.t % 2 === 0 && q.t <= 18).map((q) => q.t + 'h ' + (q.V - 1 - (q.t / cov.previsto) ** K).toFixed(2)).join('; '));
  console.log('covino, rapporto con i 20 min di riposo contati:', (cov.previsto / (cov.t2 + 1 / 3)).toFixed(2)); }
if (cov) { const w = 1.25 ** (1 / K); const d = cov.p.filter((q) => q.V < 2 || q.t === 16); let fuori = 0, largh = 0;
  for (const q of d) { const g = [K, 1.58].flatMap((m) => [cov.previsto * w, cov.previsto / w].map((t2) => 1 + (q.t / t2) ** m)); const lo = Math.min(...g), hi = Math.max(...g); largh = Math.max(largh, hi - lo); if (q.V < lo - q.e || q.V > hi + q.e) { fuori++; console.log('  fuori fascia', q.t, 'h', q.V, lo.toFixed(2), hi.toFixed(2)); } }
  console.log('covino nella fascia (esponente 1,189-1,58, ora ±' + pc(w - 1) + '), in campione:', d.length - fuori + '/' + d.length, 'punti, larghezza massima', largh.toFixed(2)); }
console.log('barattolo di P-009 (segno all\'uscita dal frigo), V al forno, 20 °C, frigo 4 °C:');
for (const [F, A] of [[12, 6], [24, 6], [48, 4], [72, 6]]) { const q = F * velocita(4), Q = q + A * velocita(20); const u = 1 + (q / Q) ** K; console.log(F + '+' + A, 'h: all\'uscita', u.toFixed(2), '| barattolo al forno', (2 / u).toFixed(2)); }

console.log('== controllo del codice (CS9, per costruzione)');
let peggio = 0, casi = 0;
for (const T of [18, 20, 22, 26]) for (const F of [0, 8, 12, 24, 48, 72]) for (const A of [3, 6, 8, 24]) for (const pu of [null, { ore: 1, pieghe: 2, intervallo: 20 }]) {
  if (pu && F < 2) continue;
  const i = { tipo: 'tonda', impasto: 1000, idratazione: 65, tAmbiente: T, oreFrigo: F, tFrigo: 4, oreAmbiente: A, puntata: pu };
  const r = calcola(i); const dose = r.lievitoPct ?? r.percentuali?.lievito ?? C * r.teq ** -K;
  const dt = 1 / 240; let q = 0, t = 0; const p = pu ? pu.ore : 0; const meta = (C / dose) ** (1 / K);
  while (q < meta && t < F + A + 5) { q += velocita(t + dt / 2 < p || t + dt / 2 >= F ? T : 4) * dt; t += dt; }
  peggio = Math.max(peggio, Math.abs(t - F - A) * 60); casi++;
}
console.log(casi, 'programmi, scarto massimo', peggio.toFixed(2), 'min', peggio <= 1 ? 'sì' : 'no');
