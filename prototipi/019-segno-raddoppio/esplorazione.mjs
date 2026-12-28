// P-019, esplorazione dopo i risultati (non decide nessun punto): due letture (2L).
// Vu misurato sulla massa in frigo; poi una spia presa all'uscita, pronta quando Vu + (Vspia - 1) = 2.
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

const spie = {
  'paniello da 250 g nudo, come gli altri': (v, T) => corpo({ massa: 0.25, alto: 0.04, k: v.k, h: v.hi, T0: T }),
  '250 g in contenitore di plastica (60 g), diametro 9 cm': (v, T) => corpo({ massa: 0.25, diam: 0.09, vetro: 0.12, k: v.k, h: v.hi, T0: T }),
  '30 g in vetro da 100 g (campione di P-009)': (v, T) => vaso({ k: v.k, h: v.hi, T0: T }),
};
const q = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(p * l.length))];
const res = Object.fromEntries(Object.keys(spie).map((k) => [k, []])); let nFrigo = 0, tot = 0; const rit = {};
for (const frigo of [12, 24, 48, 72]) for (const amb of [4, 6, 8]) for (const Ta of [18, 22, 26]) for (const hi of [5, 10]) for (const alto of [0.06, 0.1]) for (const T0 of [22, 26]) {
  const v = { k: 0.4, hi, alto, T0 }, c = calcola({ tipo: 'tonda', impasto: 1000, idratazione: 65, tAmbiente: Ta, oreFrigo: frigo, tFrigo: 4, oreAmbiente: amb });
  const p = { frigo, Tf: 4, amb, Ta, punt: 0 }, mk = () => corpo({ massa: 1, alto, k: v.k, h: hi, T0 }); tot++;
  const imp = corsa(p, c.teq, mk, (T) => corpo({ massa: 0.25, alto: 0.04, k: v.k, h: hi, T0: T }));
  (rit['h ' + hi + ', alto ' + alto * 100 + ' cm, impasto a ' + T0 + ' °C'] ??= []).push((imp.t - frigo - amb) * 60);
  if (imp.t <= frigo) { nFrigo++; continue; }
  for (const [n, f] of Object.entries(spie)) res[n].push((corsa(p, c.teq, mk, (T) => f(v, T)).t - imp.t) * 60);
}
console.log('programmi × varianti', tot, '| 2x già in frigo secondo il modello termico', nFrigo);
for (const [n, l] of Object.entries(res)) console.log(n, '| spia meno panielli, min:', Math.min(...l).toFixed(0), '…', Math.max(...l).toFixed(0), '| entro 30 min', l.filter((x) => Math.abs(x) <= 30).length + '/' + l.length);
console.log("impasto con il calore: ora del 2x meno ora del forno (min), minimo / mediana / massimo");
for (const [n, l] of Object.entries(rit)) console.log(' ', n, q(l, 0).toFixed(0), '/', q(l, 0.5).toFixed(0), '/', q(l, 1).toFixed(0));
