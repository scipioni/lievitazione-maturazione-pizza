// Regola di puntata e pieghe (P-017), come scritta in ESITO.md prima della ricerca.
// fascia: [da, a) d'idratazione; p ore di puntata, n serie di pieghe, i minuti tra le serie: proposto e [ammesso].
export const REGOLA = [
  { f: 'F1', da: 0, a: 62, p: 0.5, P: [0.5, 1], n: 1, N: [0, 2], i: 15, I: [15, 45] },
  { f: 'F2', da: 62, a: 70, p: 1, P: [0.5, 2], n: 2, N: [1, 3], i: 20, I: [15, 45] },
  { f: 'F3', da: 70, a: 78, p: 1.5, P: [1, 2.5], n: 3, N: [2, 4], i: 20, I: [15, 40] },
  { f: 'F4', da: 78, a: Infinity, p: 2, P: [1, 3], n: 4, N: [3, 6], i: 20, I: [10, 30] },
];

export const fascia = (idr, regola = REGOLA) => regola.find((r) => idr >= r.da && idr < r.a);

/**
 * Puntata proposta dalla guida per idratazione e ore di frigo F.
 * Con F - p < 1 h la puntata scende a F - 1 arrotondata per difetto alla mezz'ora (variante 'eccesso': per eccesso),
 * le serie a quelle che finiscono prima del frigo; sotto 0,5 h nessuna puntata.
 * @returns null oppure {ore, pieghe, intervallo, ridotta}
 */
export function puntataPer(idr, F, { variante } = {}) {
  const r = fascia(idr);
  if (!(F > 0)) return null;
  let ore = r.p, ridotta = false;
  if (F - ore < 1) {
    const x = (F - 1) * 2;
    ore = (variante === 'eccesso' ? Math.ceil(x) : Math.floor(x)) / 2;
    ridotta = true;
  }
  if (ore < 0.5) return null;
  let pieghe = r.n;
  while (pieghe > 0 && pieghe * r.i >= ore * 60) pieghe--;
  if (pieghe !== r.n) ridotta = true;
  return { ore, pieghe, intervallo: r.i, ridotta };
}
