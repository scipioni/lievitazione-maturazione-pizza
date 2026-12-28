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

/** Limiti della puntata prima del frigo (D23, P-016, P-017): ore a mezz'ore, minuti tra le serie a passi di 5. */
export const PUNTATA = { oreMin: 0.5, oreMax: 3, frigoDopo: 1, piegheMax: 6, intervalloMin: 10, intervalloMax: 45, passo: 5 };

/**
 * Puntata letta con le ore di frigo: null se assente, { puntata } se valida, { motivo } se no.
 * La prima serie di pieghe cade dopo un intervallo dall'impasto, l'ultima a pieghe · intervallo, prima del frigo.
 */
export function leggiPuntata(p, oreFrigo) {
  if (p == null) return null;
  const L = PUNTATA;
  if (typeof p !== 'object' || Array.isArray(p) || !['ore', 'pieghe', 'intervallo'].every((k) => typeof p[k] === 'number' && Number.isFinite(p[k])))
    return { motivo: 'formato dei valori non riconosciuto' };
  const { ore, pieghe, intervallo } = p;
  if (!(oreFrigo > 0)) return { motivo: 'senza ore di frigo non c\'è puntata' };
  if (ore < L.oreMin || ore > L.oreMax || !Number.isInteger(ore * 2)) return { motivo: 'la durata va da 0,5 a 3 h, a mezz\'ore' };
  if (!Number.isInteger(pieghe) || pieghe < 0 || pieghe > L.piegheMax) return { motivo: 'il numero di serie di pieghe va da 0 a 6' };
  if (intervallo < L.intervalloMin || intervallo > L.intervalloMax || !Number.isInteger(intervallo / L.passo))
    return { motivo: 'l\'intervallo tra una serie e l\'altra va da 10 a 45 min, a passi di 5' };
  if (oreFrigo - ore < L.frigoDopo) return { motivo: 'dopo la puntata deve restare almeno 1 h di frigo' };
  if (pieghe * intervallo >= ore * 60) return { motivo: 'le pieghe finiscono oltre la puntata: riduci le serie o allunga la puntata' };
  return { puntata: { ore, pieghe, intervallo } };
}

/** Regola delle pieghe di §7 (P-017, U20): [idratazione fino a (esclusa), ore, serie, minuti tra le serie]. */
export const REGOLA_PIEGHE = [[62, 0.5, 1, 15], [70, 1, 2, 20], [78, 1.5, 3, 20], [Infinity, 2, 4, 20]];

/** Puntata di partenza: la fascia della regola, accorciata alla mezz'ora finché resta 1 h di frigo, con le serie che
 *  finiscono prima del frigo; null sotto 0,5 h. */
export function puntataProposta(idratazione, oreFrigo) {
  if (!Number.isFinite(idratazione) || !Number.isFinite(oreFrigo)) return null;
  const [, base, serie, intervallo] = REGOLA_PIEGHE.find(([fino]) => idratazione < fino);
  const ore = Math.min(base, Math.floor((oreFrigo - PUNTATA.frigoDopo) * 2) / 2);
  if (!(ore >= PUNTATA.oreMin)) return null;
  return { ore, pieghe: Math.min(serie, Math.ceil((ore * 60) / intervallo) - 1), intervallo };
}

/** Fresco : secco attivo : istantaneo (P-001). */
export const CONVERSIONI = { secco: 0.4, istantaneo: 0.33 };

/** Grammi di lievito da pesare (D27): al decimo, al centesimo sotto 1 g; un solo arrotondamento, dal valore esatto. */
export const grammiDaPesare = (g) => (g < 1 ? Math.round(g * 100) / 100 : Math.round(g * 10) / 10);
const NOMI_LIEVITO = { fresco: 'fresco', secco: 'secco attivo', istantaneo: 'istantaneo' };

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
 *          oreFrigo:number, tFrigo?:number, oreAmbiente:number, w1?:number, w2?:number,
 *          puntata?:{ore:number, pieghe:number, intervallo:number}|null}} ingressi
 *  w1, w2: W di due farine a disposizione, facoltativi; non cambiano dosi né orari.
 *  puntata (D23): dentro le ore di frigo, contata a temperatura ambiente; non sposta uscita né forno.
 */
export function calcola(ingressi) {
  const i = { tFrigo: 4, ...ingressi };
  delete i.puntata;
  verifica(i);
  const t = TIPI[i.tipo];
  const letta = leggiPuntata(ingressi.puntata, i.oreFrigo);
  const pu = letta?.puntata ?? null;
  if (pu) i.puntata = pu;
  const p = pu ? pu.ore : 0;
  const teq = (i.oreFrigo - p) * velocita(i.tFrigo) + (i.oreAmbiente + p) * velocita(i.tAmbiente);
  if (!(teq > 0)) throw new RangeError('Servono ore di lievitazione (frigo o ambiente)');

  const lievitoPct = C * teq ** -K * t.fattore;
  const farina = i.impasto / (1 + (i.idratazione + t.sale + t.olio + lievitoPct) / 100);
  const fresco = (farina * lievitoPct) / 100;

  const uscita = i.oreFrigo;
  const forno = i.oreFrigo + i.oreAmbiente;
  const staglio = i.oreFrigo > 0 ? uscita : i.tipo === 'tonda' ? Math.min(0.5, i.oreAmbiente) : 0;
  const eventi = [{ codice: 'impasto', nome: 'Impasto e frigo', ore: 0 }];
  if (pu) {
    eventi[0] = { codice: 'impasto', nome: 'Impasto e puntata', ore: 0, dettaglio: pu.pieghe ? `${pu.pieghe} serie di pieghe ogni ${pu.intervallo} min` : 'senza pieghe' };
    eventi.push({ codice: 'frigo', nome: 'In frigo', ore: p });
  }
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
  if (pu)
    a('puntata-indicativa', 'Con la puntata la dose è indicativa: le ore di puntata contano come ore a temperatura ambiente, non ancora provato su un impasto reale. Annota com\'è andata.');
  if (letta?.motivo) a('puntata-non-valida', `Puntata non valida: ${letta.motivo}. Calcolo senza puntata.`);
  // Q35: le ore di puntata pesano nel W come ore ambiente
  const farinaW = wConsigliato(pu ? { ...i, oreFrigo: i.oreFrigo - p, oreAmbiente: i.oreAmbiente + p } : i);
  if (farinaW.oltre) a('farina-oltre', `Programma oltre la scala delle farine (W ${W_FARINA.scala}): accorcialo o usa la farina più forte che hai.`);
  const dato = (v) => typeof v === 'number' && !Number.isNaN(v);
  if ([i.w1, i.w2].some((v) => dato(v) && !wValido(v)))
    a('w-non-valido', `Il W di una farina deve stare tra ${W_FARINA.wMin} e ${W_FARINA.wMax}.`);
  const mix = wValido(i.w1) && wValido(i.w2) ? miscela(farina, Math.round(i.w1), Math.round(i.w2), farinaW.centro) : null;
  const grammi = {
    farina,
    acqua: (farina * i.idratazione) / 100,
    sale: (farina * t.sale) / 100,
    olio: (farina * t.olio) / 100,
    fresco,
    secco: fresco * CONVERSIONI.secco,
    istantaneo: fresco * CONVERSIONI.istantaneo,
  };
  // Q52: vale il lievito scelto, con i grammi che la pagina mostra (D27)
  const lievito = NOMI_LIEVITO[i.lievito] ? i.lievito : 'fresco', daPesare = grammiDaPesare(grammi[lievito]);
  if (daPesare < 1) {
    const s = Math.round(daPesare * 100);   // soluzione all'1%: 1 g in 99 g d'acqua
    a('dose-piccola', `Meno di 1 g di lievito ${NOMI_LIEVITO[lievito]}: usa una bilancia da 0,01 g.`
      + (s >= 1 && s <= grammi.acqua ? ` Oppure sciogli 1 g di lievito in 99 g d'acqua, mescola, usa ${s} g di questa soluzione e togli ${s} g dall'acqua della ricetta.` : ''));
  }

  return {
    ingressi: i,
    teq,
    percentuali: { idratazione: i.idratazione, sale: t.sale, olio: t.olio, lievito: lievitoPct },
    grammi,
    forno: { ...t.forno },
    farinaW,
    ...(mix ? { miscela: mix } : {}),
    ...(pu ? { puntata: { ...pu } } : {}),
    eventi,
    avvisi,
  };
}
