// Modello di calcolo dell'impasto — docs/architettura.md §5–§7 (D4, D5, D6, D8)
// Modulo ES puro: nessun accesso a DOM o storage.

/** Esponente della legge di potenza dose · t_eq^K = costante (D4, P-002). */
export const K = 1.189;

/** Velocità relativa del lievito, curva di Gänzle nella forma di Craig (D5, P-003). */
function craig(T) {
  const x = 45 - T;
  return 0.02646 * x ** 2.037 * Math.exp(-0.19896 * x);
}
export const velocita = (T) => craig(T) / craig(20);

/** Tabella De Santis, righe solo ambiente: [°C, ore, % fresco] (banco P-001). */
export const DE_SANTIS = [
  [18, 6, 0.38], [18, 24, 0.07], [20, 6, 0.29], [20, 8, 0.21], [20, 12, 0.13], [20, 24, 0.06],
  [22, 8, 0.16], [22, 12, 0.10], [22, 24, 0.04], [26, 6, 0.15], [26, 8, 0.11], [26, 24, 0.03],
];

/** Costante della dose, media dei logaritmi sulle righe De Santis (P-003). */
export const C = Math.exp(
  DE_SANTIS.reduce((s, [T, h, d]) => s + Math.log(d) + K * Math.log(h * velocita(T)), 0) / DE_SANTIS.length,
);

/** Valori predefiniti per tipo (§5, P-001) e fattore della teglia (P-006, provvisorio). */
export const TIPI = {
  tonda: { nome: 'Tonda napoletana', sale: 2.8, olio: 0, idratazione: 65, fattore: 1, ambienteMinimo: 3,
    forno: { gradi: 'al massimo (250–300 °C)', modo: 'pietra o acciaio sul ripiano alto, preriscaldati 45 min; cottura 6–8 min', preriscaldo: 0.75 } },
  teglia: { nome: 'Teglia', sale: 2.2, olio: 3, idratazione: 80, fattore: 3.6, ambienteMinimo: 2,
    forno: { gradi: 'a 250 °C', modo: 'statico, teglia sul fondo per i primi 5 min, poi sul ripiano basso; cottura 15–20 min', preriscaldo: 0.5 } },
};

/** W consigliato (D19, P-013): centro = a + b·ln(ore ambiente + ore frigo / frigo), ± semi, entro min–max;
 *  oltre `scala` (la farina più forte delle schede lette) il piano avvisa. wMin–wMax: limiti dei W inseribili. */
export const W_FARINA = { a: 132, b: 73, frigo: 3, semi: 25, min: 180, max: 400, scala: 390, wMin: 90, wMax: 450 };
/** Minimo del centro per le idratazioni alte: 250 al 70%, 300 dall'80% (P-013, da verificare: Q29). */
const pavimentoW = (idr) => (idr < 70 ? 0 : idr >= 80 ? 300 : 250 + (idr - 70) * 5);
export const wValido = (v) => typeof v === 'number' && v >= W_FARINA.wMin && v <= W_FARINA.wMax;

/** Intervallo indicativo della forza della farina per il programma. */
export function wConsigliato({ oreFrigo, oreAmbiente, idratazione }) {
  const F = W_FARINA;
  const grezzo = Math.max(F.a + F.b * Math.log(oreAmbiente + oreFrigo / F.frigo), pavimentoW(idratazione));
  const centro = Math.min(F.max - F.semi, Math.max(F.min + F.semi, grezzo));
  return { min: Math.round(centro - F.semi), max: Math.round(centro + F.semi), centro: Math.round(centro), oltre: grezzo > F.scala };
}

/** Grammi di due farine per avvicinare il W obiettivo con la media pesata sulle masse (D20), senza estrapolare. */
export function miscela(farina, w1, w2, obiettivo) {
  const tot = Math.round(farina);
  if (w1 === w2) return { g1: tot, g2: 0, w: w1, raggiunto: obiettivo === w1 };
  const q = (obiettivo - w2) / (w1 - w2);
  const g1 = Math.round(tot * Math.min(1, Math.max(0, q)));
  const g2 = tot - g1;
  return { g1, g2, w: tot > 0 ? (g1 * w1 + g2 * w2) / tot : obiettivo, raggiunto: q >= 0 && q <= 1 };
}

/** Fresco : secco attivo : istantaneo (P-001). */
export const CONVERSIONI = { secco: 0.4, istantaneo: 0.33 };

function verifica(i) {
  if (!TIPI[i.tipo]) throw new RangeError(`Tipo di pizza sconosciuto: ${i.tipo}`);
  for (const k of ['impasto', 'idratazione', 'tAmbiente', 'oreFrigo', 'tFrigo', 'oreAmbiente']) {
    if (!Number.isFinite(i[k])) throw new RangeError(`Valore mancante o non numerico: ${k}`);
  }
  if (i.impasto <= 0) throw new RangeError("La quantità di impasto deve essere maggiore di zero");
  if (i.oreFrigo < 0 || i.oreAmbiente < 0) throw new RangeError('Le ore non possono essere negative');
  if (i.idratazione < 40 || i.idratazione > 120) throw new RangeError("L'idratazione deve stare tra 40% e 120%");
  if (i.tAmbiente >= 45 || i.tFrigo >= 45) throw new RangeError('Temperatura oltre il limite del modello (45 °C)');
}

/**
 * @param {{tipo:'tonda'|'teglia', impasto:number, idratazione:number, tAmbiente:number,
 *          oreFrigo:number, tFrigo?:number, oreAmbiente:number, w1?:number, w2?:number}} ingressi
 *  w1, w2: W di due farine a disposizione, facoltativi; non cambiano dosi né orari.
 */
export function calcola(ingressi) {
  const i = { tFrigo: 4, ...ingressi };
  verifica(i);
  const t = TIPI[i.tipo];
  const teq = i.oreFrigo * velocita(i.tFrigo) + i.oreAmbiente * velocita(i.tAmbiente);
  if (!(teq > 0)) throw new RangeError('Servono ore di lievitazione (frigo o ambiente)');

  const lievitoPct = C * teq ** -K * t.fattore;
  const farina = i.impasto / (1 + (i.idratazione + t.sale + t.olio + lievitoPct) / 100);
  const fresco = (farina * lievitoPct) / 100;

  const uscita = i.oreFrigo;
  const forno = i.oreFrigo + i.oreAmbiente;
  const staglio = i.oreFrigo > 0 ? uscita : i.tipo === 'tonda' ? Math.min(0.5, i.oreAmbiente) : 0;
  const eventi = [{ codice: 'impasto', nome: 'Impasto e frigo', ore: 0 }];
  if (i.oreFrigo > 0) eventi.push({ codice: 'uscita', nome: 'Uscita dal frigo', ore: uscita });
  eventi.push({ codice: 'staglio', nome: i.tipo === 'tonda' ? 'Staglio dei panielli' : 'Staglio in panetti', ore: staglio });
  if (i.tipo === 'teglia') eventi.push({ codice: 'stesura', nome: 'Stesura in teglia', ore: Math.max(staglio, forno - 1) });
  // forno di casa: temperatura e preriscaldo per tipo (§7, D15, pratica comune)
  eventi.push({ codice: 'accensione', nome: 'Accendi il forno ' + t.forno.gradi, ore: Math.max(0, forno - t.forno.preriscaldo) });
  eventi.push({ codice: 'forno', nome: 'In forno ' + t.forno.gradi, ore: forno, dettaglio: t.forno.modo });
  eventi.sort((a, b) => a.ore - b.ore);
  if (i.oreFrigo === 0) eventi[0].nome = 'Impasto';

  const avvisi = [];
  const a = (codice, testo) => avvisi.push({ codice, testo });
  if (i.oreAmbiente < t.ambienteMinimo)
    a('ambiente-corto', `Fase a temperatura ambiente sotto ${t.ambienteMinimo} h: più corta di ogni ricetta di riferimento.`);
  if (i.oreFrigo > 72 || i.oreAmbiente > 24 || i.tAmbiente < 18 || i.tAmbiente > 26 || (i.oreFrigo > 0 && (i.tFrigo < 2 || i.tFrigo > 8)))
    a('fuori-intervallo', 'Valori fuori dall\'intervallo verificato (frigo fino a 72 h a 2–8 °C, ambiente fino a 24 h a 18–26 °C): dose indicativa.');
  if (i.tipo === 'teglia')
    a('teglia-provvisoria', 'Dose della teglia provvisoria: le ricette pubblicate vanno da 2 a 6 volte la tonda. Annota com\'è andata.');
  const farinaW = wConsigliato(i);
  if (farinaW.oltre) a('farina-oltre', `Programma oltre la scala delle farine (W ${W_FARINA.scala}): accorcialo o usa la farina più forte che hai.`);
  const dato = (v) => typeof v === 'number' && !Number.isNaN(v);
  if ([i.w1, i.w2].some((v) => dato(v) && !wValido(v)))
    a('w-non-valido', `Il W di una farina deve stare tra ${W_FARINA.wMin} e ${W_FARINA.wMax}.`);
  const mix = wValido(i.w1) && wValido(i.w2) ? miscela(farina, Math.round(i.w1), Math.round(i.w2), farinaW.centro) : null;
  if (fresco < 1)
    a('dose-piccola', 'Meno di 1 g di lievito fresco: usa una bilancia da 0,01 g, oppure sciogli 1 g in 100 g d\'acqua e prendine la parte indicata.');

  return {
    ingressi: i,
    teq,
    percentuali: { idratazione: i.idratazione, sale: t.sale, olio: t.olio, lievito: lievitoPct },
    grammi: {
      farina,
      acqua: (farina * i.idratazione) / 100,
      sale: (farina * t.sale) / 100,
      olio: (farina * t.olio) / 100,
      fresco,
      secco: fresco * CONVERSIONI.secco,
      istantaneo: fresco * CONVERSIONI.istantaneo,
    },
    forno: { ...t.forno },
    farinaW,
    ...(mix ? { miscela: mix } : {}),
    eventi,
    avvisi,
  };
}
