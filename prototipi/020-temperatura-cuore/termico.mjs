// Modello termico di P-019 (cilindro 2D), con h separato dal resto. Condiviso dagli script di P-020.
import { velocita } from '../../app/modello.js';
const RHO = 1100, CP = 2800;
export const DT = 20;
// cilindro 2D (r, z), scambio h su tutte le facce; vetro = capacità aggiunta alle celle di bordo
export function corpo({ massa, alto, diam, k, h, vetro = 0, T0 }) {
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
    cuore: () => T[Math.floor(nz / 2)], media: () => T.reduce((s, x, n) => s + x * V[n], 0) / vt };
}
// corpo a temperatura uniforme con lo stesso h (controllo del punto 1)
export function uniforme({ massa, alto, diam, h, vetro = 0, T0 }) {
  const vol = massa / RHO, H = alto ?? vol / (Math.PI * diam ** 2 / 4), R = Math.sqrt(vol / (Math.PI * H)), A = 2 * Math.PI * R * (R + H);
  let T = T0; const c = massa * CP + vetro * 840;
  return { passo(Ta) { T += DT * h * A * (Ta - T) / c; return velocita(T) * DT / 3600; }, cuore: () => T, media: () => T };
}
