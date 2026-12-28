// Simulatore dell'impasto (I5, D24, D26, D27): modulo puro, solo tonda. Tempi in minuti dall'impasto.
// Non tarato su impasti reali: regole in docs/architettura.md §6, provate in P-018, P-020 e P-021.
import { K, C, velocita, CONVERSIONI, grammiDaPesare } from './modello.js';

const FASCIA_TEQ = [0.79, 1.21]; // incertezza del tempo equivalente al raddoppio (D24)
const ESPONENTI = [1.189, 1.58]; // curva del volume tra 1× e 2× (D24)
const DOSE = [0.03, 0.4], AMBIENTE = [18, 26]; // campo del modello: % di fresco sulla farina, °C
const SCARTO_MIN = 15; // oltre, l'ora di «pronto» si spiega

/** Fasi a temperatura nominale (D26), in ore; dopo il forno si prosegue a temperatura ambiente. */
function fasi({ oreFrigo, tFrigo, tAmbiente, puntata }) {
  const p = puntata?.ore ?? 0;
  if (!(oreFrigo > 0)) return [[Infinity, tAmbiente]];
  return [[p, tAmbiente], [oreFrigo, tFrigo], [Infinity, tAmbiente]];
}
function teqDopo(f, ore) {
  let teq = 0, da = 0;
  for (const [a, T] of f) { if (ore <= da) break; teq += (Math.min(a, ore) - da) * velocita(T); da = a; }
  return teq;
}
function oreAl(f, teq) {
  let da = 0;
  for (const [a, T] of f) {
    const v = velocita(T), fase = (a - da) * v;
    if (teq <= fase) return da + teq / v;
    teq -= fase; da = a;
  }
  return Infinity;
}

/**
 * Quando raddoppia l'impasto con i grammi di lievito pesati.
 * @param r risultato di calcola  @param lievito 'fresco' | 'secco' | 'istantaneo'  @param grammi pesati
 * @returns null per la teglia o con grammi non validi. causa: perché «pronto» dista più di 15 min dal forno.
 */
export function simula(r, lievito, grammi) {
  const i = r.ingressi;
  if (i.tipo !== 'tonda' || !Number.isFinite(grammi) || grammi <= 0) return null;
  const dose = (100 * grammi) / (CONVERSIONI[lievito] ?? 1) / r.grammi.farina;
  const teq2 = (C / dose) ** (1 / K), f = fasi(i);
  const minuti = (teq) => Math.round(oreAl(f, teq) * 60);
  const pronta = minuti(teq2), forno = Math.round((i.oreFrigo + i.oreAmbiente) * 60), scarto = pronta - forno;
  return {
    pronta, forno, scarto, teq2, fasi: f, fascia: FASCIA_TEQ.map((q) => minuti(q * teq2)),
    causa: Math.abs(scarto) <= SCARTO_MIN ? null : grammi === grammiDaPesare(r.grammi[lievito]) ? 'arrotondamento' : 'grammi',
    fuoriCampo: dose < DOSE[0] || dose > DOSE[1] || i.tAmbiente < AMBIENTE[0] || i.tAmbiente > AMBIENTE[1],
  };
}

/** Volume a un'ora, rispetto a fine impasto: sopra 2 i numeri non valgono, vale solo «più del doppio» (D24). */
export function volume(s, minuti) {
  const x = teqDopo(s.fasi, minuti / 60) / s.teq2;
  const v = FASCIA_TEQ.flatMap((q) => ESPONENTI.map((m) => 1 + (x / q) ** m));
  return { min: Math.min(...v), max: Math.max(...v) };
}

// --- cuore (D26): conduzione in un cilindro, raggio × mezza altezza, scambio con l'aria su tutte le facce ---
const DENSITA = 1100, CALORE = 2800, CONDUCIBILITA = 0.33; // kg/m³, J/kg·K, W/m·K
const T_IMPASTO = 24, PANIELLO = { kg: 0.25, alto: 0.04 };
const H_FRIGO = [4.5, 8.5], H_ARIA = [6, 12]; // W/m²·K

function cilindro(kg, alto, T0) {
  const raggio = Math.sqrt(kg / DENSITA / Math.PI / alto);
  // celle di 4–5 mm o più: più piccole accorciano il passo stabile e rallentano il telefono senza cambiare il cuore
  const nr = Math.min(8, Math.max(3, Math.round(raggio / 0.005))), nz = Math.min(5, Math.max(3, Math.round(alto / 0.008)));
  const dr = raggio / nr, dz = alto / 2 / nz, n = nr * nz;
  const T = new Float64Array(n).fill(T0), calore = new Float64Array(n), base = [], suR = [], capacita = [];
  for (let i = 0; i < nr; i++) {
    base[i] = Math.PI * (2 * i + 1) * dr * dr;
    suR[i] = 2 * Math.PI * CONDUCIBILITA * (i + 1) * dz; // verso l'anello esterno, W/K
    capacita[i] = base[i] * dz * DENSITA * CALORE;
  }
  return {
    cuore: () => T[0],
    media() { let s = 0, v = 0; for (let k = 0; k < n; k++) { const b = base[Math.floor(k / nz)]; s += T[k] * b; v += b; } return s / v; },
    passa(ore, aria, h) {
      if (!(ore > 0)) return;
      const limite = (DENSITA * CALORE) / (2 * CONDUCIBILITA * (1 / dr ** 2 + 1 / dz ** 2)); // stabilità del metodo esplicito
      const passi = Math.ceil((ore * 3600) / Math.min(120, limite / 2)), dt = (ore * 3600) / passi;
      const suZ = CONDUCIBILITA / dz, sopra = 1 / (1 / h + dz / 2 / CONDUCIBILITA);
      const fianco = (2 * Math.PI * raggio * dz) / (1 / h + dr / 2 / CONDUCIBILITA);
      for (let p = 0; p < passi; p++) {
        calore.fill(0);
        for (let i = 0, k = 0; i < nr; i++) for (let j = 0; j < nz; j++, k++) {
          if (j < nz - 1) { const w = suZ * base[i] * (T[k + 1] - T[k]); calore[k] += w; calore[k + 1] -= w; } else calore[k] += sopra * base[i] * (aria - T[k]);
          if (i < nr - 1) { const w = suR[i] * (T[k + nz] - T[k]); calore[k] += w; calore[k + nz] -= w; } else calore[k] += fianco * (aria - T[k]);
        }
        let lontano = 0;
        for (let i = 0, k = 0; i < nr; i++) for (let j = 0; j < nz; j++, k++) { T[k] += (dt * calore[k]) / capacita[i]; lontano = Math.max(lontano, Math.abs(T[k] - aria)); }
        if (lontano < 0.01) return; // in equilibrio con l'aria: il resto della fase non cambia nulla
      }
    },
  };
}

/** Fasce [min, max] in °C al cuore, allo staglio (massa intera) e al forno (panielli); non entrano nell'ora di «pronto». */
export function cuore(r) {
  const i = r.ingressi, kg = i.impasto / 1000, puntata = i.puntata?.ore ?? 0;
  const oreStaglio = r.eventi.find((e) => e.codice === 'staglio').ore, staglio = [], forno = [];
  for (const hFrigo of H_FRIGO) for (const hAria of H_ARIA) {
    const massa = cilindro(kg, Math.cbrt(kg / DENSITA / Math.PI), T_IMPASTO); // larga il doppio dell'altezza
    if (i.oreFrigo > 0) { massa.passa(puntata, i.tAmbiente, hAria); massa.passa(i.oreFrigo - puntata, i.tFrigo, hFrigo); } else massa.passa(oreStaglio, i.tAmbiente, hAria);
    staglio.push(massa.cuore());
    const paniello = cilindro(Math.min(PANIELLO.kg, kg), PANIELLO.alto, massa.media());
    paniello.passa(i.oreFrigo + i.oreAmbiente - oreStaglio, i.tAmbiente, hAria);
    forno.push(paniello.cuore());
  }
  const fascia = (x) => [Math.min(...x), Math.max(...x)];
  return { staglio: fascia(staglio), forno: fascia(forno) };
}
