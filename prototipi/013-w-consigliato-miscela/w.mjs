// W consigliato e miscela di due farine — prototipo P-013.
// Costanti stimate da verifica.mjs sulle fonti di taratura (fonti.csv) e poi arrotondate.
export const W = { a: 0, b: 0, rho: 0, semi: 0 }; // riempite da imposta()
export const imposta = (p) => Object.assign(W, p);

/** Ore equivalenti a temperatura ambiente per la tenuta della farina. */
export const oreFarina = (oreFrigo, oreAmbiente) => oreAmbiente + oreFrigo / W.rho;

/** Minimo del centro per le idratazioni alte: 250 al 70%, 300 dall'80%. */
export const pavimento = (idr) => (idr < 70 ? 0 : idr >= 80 ? 300 : 250 + (idr - 70) * 5);

/** @returns {{min:number,max:number,centro:number,oltre:boolean}} */
export function wConsigliato({ oreFrigo, oreAmbiente, idratazione }) {
  const grezzo = Math.max(W.a + W.b * Math.log(oreFarina(oreFrigo, oreAmbiente)), pavimento(idratazione));
  const centro = Math.min(400 - W.semi, Math.max(180 + W.semi, grezzo));
  return { min: Math.round(centro - W.semi), max: Math.round(centro + W.semi), centro: Math.round(centro), oltre: grezzo > 390 };
}

/** Grammi delle due farine per avvicinare il W obiettivo: media pesata sulle masse. */
export function miscela(farina, w1, w2, obiettivo) {
  const tot = Math.round(farina);
  if (w1 === w2) return { g1: tot, g2: 0, w: w1, raggiunto: obiettivo === w1 };
  const q = (obiettivo - w2) / (w1 - w2);
  const quota = Math.min(1, Math.max(0, q));
  const g1 = Math.round(tot * quota);
  const g2 = tot - g1;
  return { g1, g2, w: (g1 * w1 + g2 * w2) / tot, raggiunto: q >= 0 && q <= 1 };
}

/** Variante volutamente sbagliata (pesi scambiati): deve fallire il controllo del punto 4. */
export function miscelaSbagliata(farina, w1, w2, obiettivo) {
  const m = miscela(farina, w1, w2, obiettivo);
  return { ...m, g1: m.g2, g2: m.g1 };
}
