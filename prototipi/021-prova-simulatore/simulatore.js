// Simulatore dell'impasto (I5): modulo puro, tempi in ore dall'impasto. Regole in ESITO.md, D24–D26.
import { K, C, velocita, CONVERSIONI } from './modello.js';

export const Q = [0.79, 1.21];      // fascia del t_eq al raddoppio (P-018)
export const M = [1.189, 1.58];     // esponenti della curva del volume (P-018)
const SOGLIA_MIN = 15;              // scarto dal forno oltre il quale si spiega

/** Grammi proposti: 0,1 g, o 0,01 g sotto 1 g. */
export const proponi = (g) => (g < 1 ? Math.round(g * 100) / 100 : Math.round(g * 10) / 10);

/** Tratti a temperatura costante; l'ultimo non finisce. */
export function tratti({ oreFrigo, oreAmbiente, tAmbiente, tFrigo, puntata }) {
  const p = puntata?.ore ?? 0;
  if (!(oreFrigo > 0)) return [{ da: 0, a: Infinity, T: tAmbiente }];
  return [{ da: 0, a: p, T: tAmbiente }, { da: p, a: oreFrigo, T: tFrigo }, { da: oreFrigo, a: Infinity, T: tAmbiente }];
}
export function teqA(tr, ore) {
  let e = 0;
  for (const { da, a, T } of tr) e += Math.max(0, Math.min(a, ore) - da) * velocita(T);
  return e;
}
export function oraDi(tr, teq) {
  let e = 0;
  for (const { da, a, T } of tr) { const v = velocita(T), x = (a - da) * v; if (e + x >= teq) return da + (teq - e) / v; e += x; }
  return Infinity;
}

/** r = risultato di calcola; grammi = lievito pesato (NaN se illeggibile); proposto = i grammi sono quelli proposti. */
export function simula(r, lievito, grammi, proposto) {
  const i = r.ingressi;
  if (i.tipo !== 'tonda') return { motivo: 'teglia' };
  if (!Number.isFinite(grammi) || grammi <= 0) return { motivo: 'grammi' };
  const dose = (grammi / (CONVERSIONI[lievito] ?? 1) / r.grammi.farina) * 100;
  const teq2 = (C / dose) ** (1 / K), tr = tratti(i);
  const pronta = oraDi(tr, teq2), forno = i.oreFrigo + i.oreAmbiente;
  const scarto = Math.round((pronta - forno) * 60);
  return {
    dose, teq2, tr, pronta, forno, scarto, fascia: Q.map((q) => oraDi(tr, q * teq2)),
    causa: Math.abs(scarto) > SOGLIA_MIN ? (proposto ? 'arrotondamento' : 'lievito cambiato') : null,
    fuoriCampo: dose < 0.03 || dose > 0.4 || i.tAmbiente < 18 || i.tAmbiente > 26,
  };
}

/** Fascia del volume (1 = inizio) a un'ora; sopra 2 vale solo «più del doppio». */
export function volume(s, ore) {
  const teq = teqA(s.tr, ore);
  const v = Q.flatMap((q) => M.map((m) => 1 + (teq / (q * s.teq2)) ** m));
  return { min: Math.min(...v), max: Math.max(...v) };
}

// --- temperatura al cuore (D26): cilindro 2D, mezza altezza per simmetria ---
const RHO = 1100, CP = 2800, LAMBDA = 0.33, T0 = 24;
function cilindro(massa, alto, T) {
  const vol = massa / RHO, R = Math.sqrt(vol / (Math.PI * alto));
  // celle di 4–5 mm, al massimo 8 × 5: con celle più piccole il passo stabile si accorcia e le masse piccole costano di più
  const NR = Math.max(3, Math.min(8, Math.round(R / 0.005))), NZ = Math.max(3, Math.min(5, Math.round(alto / 0.008))), dr = R / NR, dz = alto / 2 / NZ, N = NR * NZ;
  const t = new Float64Array(N).fill(T), q = new Float64Array(N), V = new Float64Array(N);
  const a = Array.from({ length: NR }, (_, i) => Math.PI * (2 * i + 1) * dr * dr);
  for (let i = 0; i < NR; i++) for (let j = 0; j < NZ; j++) V[i * NZ + j] = a[i] * dz;
  const media = () => { let s = 0, v = 0; for (let n = 0; n < N; n++) { s += t[n] * V[n]; v += V[n]; } return s / v; };
  function fase(Ta, h, ore) {
    if (!(ore > 0)) return;
    // passo stabile: metà del limite esplicito
    const limite = (RHO * CP) / (2 * LAMBDA * (1 / dr ** 2 + 1 / dz ** 2)), n = Math.ceil((ore * 3600) / Math.min(120, limite / 2)), dt = (ore * 3600) / n;
    const gz = LAMBDA / dz, bz = 1 / (1 / h + dz / 2 / LAMBDA), br = (2 * Math.PI * R * dz) / (1 / h + dr / 2 / LAMBDA);
    for (let s = 0; s < n; s++) {
      q.fill(0);
      let max = 0;
      for (let i = 0; i < NR; i++) {
        const gr = i < NR - 1 ? (LAMBDA * 2 * Math.PI * (i + 1) * dr * dz) / dr : 0;
        for (let j = 0; j < NZ; j++) {
          const k = i * NZ + j;
          if (j < NZ - 1) { const f = gz * a[i] * (t[k + 1] - t[k]); q[k] += f; q[k + 1] -= f; } else q[k] += bz * a[i] * (Ta - t[k]);
          if (i < NR - 1) { const f = gr * (t[k + NZ] - t[k]); q[k] += f; q[k + NZ] -= f; } else q[k] += br * (Ta - t[k]);
        }
      }
      for (let k = 0; k < N; k++) { t[k] += (dt * q[k]) / (V[k] * RHO * CP); const d = Math.abs(t[k] - Ta); if (d > max) max = d; }
      if (max < 0.01) break; // in equilibrio: il resto della fase non cambia nulla
    }
  }
  return { fase, media, cuore: () => t[0] };
}

/** Fasce [min, max] del cuore allo staglio e al forno, sulle 4 combinazioni di h. */
export function cuore(r) {
  const i = r.ingressi, kg = i.impasto / 1000, p = i.puntata?.ore ?? 0;
  const staglio = r.eventi.find((e) => e.codice === 'staglio').ore, forno = i.oreFrigo + i.oreAmbiente;
  const S = [], F = [];
  for (const hf of [4.5, 8.5]) for (const ha of [6, 12]) {
    const m = cilindro(kg, Math.cbrt(kg / RHO / Math.PI), T0); // diametro = 2 · altezza
    if (i.oreFrigo > 0) { m.fase(i.tAmbiente, ha, p); m.fase(i.tFrigo, hf, i.oreFrigo - p); } else m.fase(i.tAmbiente, ha, staglio);
    S.push(m.cuore());
    const b = cilindro(Math.min(0.25, kg), 0.04, m.media()); // panielli, alla temperatura media della massa
    b.fase(i.tAmbiente, ha, forno - staglio);
    F.push(b.cuore());
  }
  const f = (x) => [Math.min(...x), Math.max(...x)];
  return { staglio: f(S), forno: f(F) };
}
