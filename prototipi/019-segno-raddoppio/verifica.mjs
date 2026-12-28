// P-019: segno del barattolo a fine impasto (F) o all'uscita dal frigo (U, U').
import { K, velocita, calcola } from '../../app/modello.js';
const RHO = 1100, CP = 2800, DT = 20, M = [K, 1.58];

// cilindro 2D (r, z), scambio h su tutte le facce; vetro = capacità aggiunta alle celle di bordo
function corpo({ massa, alto, diam, k, h, vetro = 0, T0 }) {
  const vol = massa / RHO, H = alto ?? vol / (Math.PI * diam ** 2 / 4), R = Math.sqrt(vol / (Math.PI * H));
  const nr = Math.max(3, Math.round(R / 0.007)), nz = Math.max(3, Math.round(H / 0.007)), dr = R / nr, dz = H / nz;
  const N = nr * nz, T = new Float64Array(N).fill(T0), V = [], cap = new Float64Array(N), G = [], bordo = new Float64Array(N);
  for (let i = 0; i < nr; i++) for (let j = 0; j < nz; j++) {
    const n = i * nz + j, a = Math.PI * ((i + 1) ** 2 - i ** 2) * dr * dr; V[n] = a * dz; cap[n] = V[n] * RHO * CP;
    if (j < nz - 1) G.push([n, n + 1, k * a / dz]);
    if (i < nr - 1) G.push([n, n + nz, k * 2 * Math.PI * (i + 1) * dr * dz / dr]);
    const serie = (A, d) => A / (1 / h + d / 2 / k);
    if (j === 0) bordo[n] += serie(a, dz); if (j === nz - 1) bordo[n] += serie(a, dz);
    if (i === nr - 1) bordo[n] += serie(2 * Math.PI * R * dz, dr);
  }
  const tb = bordo.reduce((s, x) => s + x, 0); for (let n = 0; n < N; n++) cap[n] += vetro * 840 * bordo[n] / tb;
  const vt = V.reduce((s, x) => s + x, 0), q = new Float64Array(N);
  return { T, passo(Ta) { q.fill(0); for (const [a, b, g] of G) { const f = g * (T[b] - T[a]); q[a] += f; q[b] -= f; }
      let r = 0; for (let n = 0; n < N; n++) { T[n] += DT * (q[n] + bordo[n] * (Ta - T[n])) / cap[n]; r += V[n] * velocita(T[n]); } return (r / vt) * DT / 3600; },
    media: () => T.reduce((s, x, n) => s + x * V[n], 0) / vt };
}
const vaso = (o) => corpo({ massa: 0.03, diam: 0.04, vetro: 0.1, ...o });

// t_eq all'uscita e ora del 2x (t_eq = obiettivo). uscitaCampione: ora in cui il corpo lascia il frigo
function corsa(p, ob, mk1, mk2, uscita = p.frigo) {
  let b = mk1(), teq = 0, eU = 0, t = 0, fatto = false; const serie = [];
  while (true) {
    if (!fatto && t >= uscita - 1e-9) { fatto = true; if (mk2) b = mk2(b.media()); }
    if (t >= p.frigo - 1e-9 && !eU) eU = teq;
    const Ta = t < p.punt - 1e-9 ? p.Ta : t < uscita - 1e-9 ? p.Tf : p.Ta;
    const d = b.passo(Ta); t += DT / 3600; teq += d;
    if (t > p.frigo) serie.push(teq);
    if (teq >= ob) return { t: t - ((teq - ob) / d) * DT / 3600, eU, serie, teq: (x) => { const i = Math.round((x - p.frigo) * 3600 / DT) - 1; return i < 0 ? eU : i < serie.length ? serie[i] : teq + (x - t) * velocita(p.Ta); } };
    if (t > p.frigo + 60) throw new Error('mai 2x');
  }
}
const V = (e, ob, m) => 1 + (e / ob) ** m;
const programmi = [];
for (const frigo of [12, 24, 48, 72]) for (const Tf of [2, 4, 8]) for (const amb of [4, 6, 8]) for (const Ta of [18, 20, 22, 24, 26]) for (const punt of [0, 1]) {
  const c = calcola({ tipo: 'tonda', impasto: 1000, idratazione: 65, tAmbiente: Ta, oreFrigo: frigo, tFrigo: Tf, oreAmbiente: amb, puntata: punt ? { ore: 1, pieghe: 0, intervallo: 20 } : null });
  programmi.push({ frigo, Tf, amb, Ta, punt, ob: c.teq, dose: c.percentuali.lievito });
}
const dentro = programmi.filter((p) => p.dose >= 0.03 && p.dose <= 0.4);
console.log('programmi', programmi.length, '| dentro il campo di D24', dentro.length);
const varianti = [];
for (const alto of [0.06, 0.1]) for (const k of [0.25, 0.4]) for (const hi of [5, 10]) for (const hb of [5, 10]) for (const T0 of [22, 26]) varianti.push({ alto, k, hi, hb, T0 });

const f2 = (x) => x.toFixed(2), righe = [];
for (const p of dentro) for (const v of varianti) {
  const imp = corsa(p, p.ob, () => corpo({ massa: 1, alto: v.alto, k: v.k, h: v.hi, T0: v.T0 }), (T) => corpo({ massa: 0.25, alto: 0.04, k: v.k, h: v.hi, T0: T }));
  const F = corsa(p, p.ob, () => vaso({ k: v.k, h: v.hb, T0: v.T0 }));
  // U: stessa storia dell'impasto fino all'uscita, poi il campione nel vetro (alla temperatura media dell'impasto) si scalda da solo
  const U = corsa(p, p.ob, () => corpo({ massa: 1, alto: v.alto, k: v.k, h: v.hi, T0: v.T0 }), (T) => vaso({ k: v.k, h: v.hb, T0: T }));
  const r = { p, v, dF: (F.t - imp.t) * 60, ritImp: (imp.t - p.frigo - p.amb) * 60 };
  for (const m of M) { const g = V(U.eU, p.ob, m) - 1, ora = V(U.teq(imp.t), p.ob, m);
    r[m] = { F: V(F.teq(imp.t), p.ob, m), Up: ora - g, Uc: ora / (1 + g), g }; }
  righe.push(r);
}
const mm = (l) => f2(Math.min(...l)) + '…' + f2(Math.max(...l));
for (const m of M) { console.log('== punti 1 e 2, m', m);
  for (const fr of [12, 24, 48, 72]) { const R = righe.filter((r) => r.p.frigo === fr);
    const ps = [...new Set(R.map((r) => r.p))], ok = ps.filter((p) => R.filter((r) => r.p === p).every((r) => r[m].Up <= 1.8)).length;
    const sF = Math.max(...R.map((r) => Math.abs(r[m].F - 2))), sU = Math.max(...R.map((r) => Math.abs(r[m].Up - 2)));
    console.log('frigo', fr, 'h | U gas perso', mm(R.map((r) => r[m].Up)), '| U gas conservato', mm(R.map((r) => r[m].Uc)), '| U <= 1,8 in', ok + '/' + ps.length, ok >= 0.75 * ps.length ? 'sì' : 'no', '| F', mm(R.map((r) => r[m].F)), '| scarto max F', f2(sF), 'U', f2(sU), sF < sU ? 'sì' : 'no'); } }
console.log('== punto 3: ora del 2x, barattolo F meno impasto (min; negativo = il barattolo anticipa)');
for (const fr of [12, 24, 48, 72]) { const R = righe.filter((r) => r.p.frigo === fr); const n = R.filter((r) => Math.abs(r.dF) <= 30).length;
  console.log('frigo', fr, 'h |', mm(R.map((r) => r.dF)), '| entro 30 min', n + '/' + R.length); }
const pg = righe.reduce((a, r) => (Math.abs(r.dF) > Math.abs(a.dF) ? r : a)); console.log('peggiore', JSON.stringify({ ...pg.p, ob: undefined }), JSON.stringify(pg.v), f2(pg.dF), 'min');
for (const [n, sel] of [['T0', 'T0'], ['h impasto', 'hi'], ['h barattolo', 'hb'], ['altezza', 'alto'], ['k', 'k']]) console.log('  per', n, [...new Set(varianti.map((v) => v[sel]))].map((x) => x + ': ' + mm(righe.filter((r) => r.v[sel] === x).map((r) => r.dF))).join(' | '));
for (const n of ['punt', 'amb', 'Ta', 'Tf']) console.log('  per', n, [...new Set(dentro.map((p) => p[n]))].map((x) => x + ': ' + mm(righe.filter((r) => r.p[n] === x).map((r) => r.dF))).join(' | '));
console.log('== controlli del punto 3');
const v0 = { alto: 0.06, k: 0.4, hi: 5, hb: 10, T0: 22 }; let c1 = 0, c2 = 0, tot = 0;
for (const p of dentro) { const mk = () => corpo({ massa: 1, alto: v0.alto, k: v0.k, h: v0.hi, T0: v0.T0 }), mk2 = (T) => corpo({ massa: 0.25, alto: 0.04, k: v0.k, h: v0.hi, T0: T });
  const a = corsa(p, p.ob, mk, mk2), b = corsa(p, p.ob, mk, mk2); c1 = Math.max(c1, Math.abs(a.t - b.t) * 60);
  const anticipo = 0.75 * velocita(p.Ta) / (velocita(p.Ta) - velocita(p.Tf)); const x = corsa(p, p.ob, () => vaso({ k: v0.k, h: v0.hb, T0: v0.T0 }), null, p.frigo - anticipo);
  tot++; if (Math.abs(x.t - a.t) * 60 <= 30) c2++; }
console.log('identico: scarto max', f2(c1), 'min | tolto 45 min nominali prima: entro 30 min in', c2 + '/' + tot, c2 === tot ? 'NON distingue' : 'cade');
console.log('== impasto con il calore, ora del 2x meno ora del forno (min)', mm(righe.map((r) => r.ritImp)));
console.log("== U': obiettivo 2 - g a temperature nominali, differenza tra i due m");
for (const fr of [12, 24, 48, 72]) { const l = dentro.filter((p) => p.frigo === fr).map((p) => { const e = (fr - p.punt) * velocita(p.Tf) + p.punt * velocita(p.Ta); return M.map((m) => 2 - (e / p.ob) ** m); });
  console.log('frigo', fr, 'h | obiettivo', mm(l.map((x) => x[0])), '(m 1,189)', mm(l.map((x) => x[1])), '(m 1,58) | differenza', mm(l.map((x) => x[1] - x[0]))); }
console.log('== errore di lettura ±0,1 in ore (m 1,189)', mm(dentro.map((p) => 0.1 * p.ob / (K * velocita(p.Ta)))));
console.log('== controllo del codice (identità): errore vero della dose → stimato con F a temperature nominali');
for (const e of [-0.25, 0, 0.43]) { const p = dentro[0], oss = p.ob / (1 + e) ** (1 / K); console.log(e, '→', f2((p.ob / oss) ** K - 1)); }
console.log('== teglia, solo riportato (fattore 3,6, oltre 2x fuori da D24)');
for (const [fr, amb] of [[24, 5], [48, 5], [24, 3]]) { const u = fr * velocita(4), ob = u + amb; console.log(fr + '+' + amb, 'h: 2x da fine impasto al', (100 * 3.6 ** (-1 / K)).toFixed(0) + '% di t_eq | V uscita', f2(1 + 3.6 * (u / ob) ** K), '| al forno, dal segno all\'uscita: gas perso', f2(1 + 3.6 * (1 - (u / ob) ** K)), 'conservato', f2(4.6 / (1 + 3.6 * (u / ob) ** K))); }
