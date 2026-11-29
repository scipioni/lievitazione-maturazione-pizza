// Ricette, osservazioni, analisi, esportazione e importazione (C4, D12–D14)
// Logica pura: nessun accesso a DOM o storage.
import { calcola, velocita, K, TIPI, CONVERSIONI } from './modello.js';

export const FORMATO = 'impasto-pizza';
export const VERSIONE = 1;
export const ESITI = { poco: 'Poco lievitata', giusto: 'Giusta', troppo: 'Troppo lievitata' };
export const LIEVITI = { fresco: 'Fresco', secco: 'Secco attivo', istantaneo: 'Istantaneo' };
/** Grammi di fresco equivalenti a 1 g del tipo (P-001). */
const A_FRESCO = { fresco: 1, secco: 1 / CONVERSIONI.secco, istantaneo: 1 / CONVERSIONI.istantaneo };
/** Media ponderata del voto: PRIORE_VOTO voti fittizi di valore PRIORE_MEDIA (una sola prova da 5 non vince). */
const PRIORE_VOTO = 2, PRIORE_MEDIA = 3;

const nuovoId = () => (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2));
const numeroONull = (x) => (x === '' || x == null || !Number.isFinite(+x) ? null : +x);
const tondo = (x, d) => (x == null ? null : Math.round(x * 10 ** d) / 10 ** d);

/** Ingressi validi per calcola() più il tipo di lievito, oppure null. */
export function ingressiValidi(i) {
  if (!i || !TIPI[i.tipo]) return null;
  const o = { tipo: i.tipo, lievito: LIEVITI[i.lievito] ? i.lievito : 'fresco' };
  for (const k of ['impasto', 'idratazione', 'tAmbiente', 'oreFrigo', 'tFrigo', 'oreAmbiente']) {
    const v = k === 'tFrigo' && i[k] == null ? 4 : +i[k];
    if (!Number.isFinite(v)) return null;
    o[k] = v;
  }
  try { calcola(o); } catch { return null; }
  return o;
}

/** Quantità in grammi della ricetta, con il lievito nel tipo scelto. */
export function quantita(ingressi) {
  const g = calcola(ingressi).grammi;
  const lievito = { fresco: g.fresco, secco: g.secco, istantaneo: g.istantaneo }[ingressi.lievito];
  return { farina: tondo(g.farina, 1), acqua: tondo(g.acqua, 1), sale: tondo(g.sale, 2), olio: tondo(g.olio, 2), lievito: tondo(lievito, 2) };
}

/** Osservazione normalizzata, oppure null se non valida. */
export function osservazione(s) {
  if (!s || !ESITI[s.esito]) return null;
  const data = new Date(s.data ?? Date.now());
  if (Number.isNaN(+data)) return null;
  const voto = numeroONull(s.voto);
  const lg = numeroONull(s.lievitoGrammi);
  return {
    id: typeof s.id === 'string' && s.id ? s.id : nuovoId(),
    data: data.toISOString(),
    esito: s.esito,
    voto: voto != null && voto >= 1 && voto <= 5 ? Math.round(voto) : null,
    lievitoTipo: LIEVITI[s.lievitoTipo] ? s.lievitoTipo : null,
    lievitoGrammi: lg != null && lg > 0 ? lg : null,
    scartoOre: numeroONull(s.scartoOre),
    tReale: numeroONull(s.tReale),
    farina: typeof s.farina === 'string' ? s.farina.trim().slice(0, 60) : '',
    note: typeof s.note === 'string' ? s.note.slice(0, 500) : '',
  };
}

/** Ricetta normalizzata, oppure null. */
export function ricetta(r) {
  const ingressi = ingressiValidi(r?.ingressi);
  const nome = typeof r?.nome === 'string' ? r.nome.trim().slice(0, 40) : '';
  if (!nome || !ingressi) return null;
  const salvata = new Date(r.salvata ?? 0);
  const q = r.quantita && Number.isFinite(+r.quantita.lievito) && Number.isFinite(+r.quantita.farina)
    ? { farina: +r.quantita.farina, acqua: +r.quantita.acqua, sale: +r.quantita.sale, olio: +r.quantita.olio, lievito: +r.quantita.lievito }
    : quantita(ingressi);
  return {
    nome,
    ingressi,
    quantita: q,
    salvata: Number.isNaN(+salvata) ? new Date(0).toISOString() : salvata.toISOString(),
    osservazioni: (Array.isArray(r.osservazioni) ? r.osservazioni : []).map(osservazione).filter(Boolean),
  };
}

/** Salva o sostituisce per nome; le quantità si fissano al salvataggio; le osservazioni restano. */
export function salva(lista, nome, ingressi, adesso = new Date()) {
  const vecchia = lista.find((r) => r.nome === nome);
  const i = ingressiValidi(ingressi);
  if (!i) throw new RangeError('Ricetta non valida');
  const nuova = ricetta({ nome, ingressi: i, quantita: quantita(i), salvata: adesso.toISOString(), osservazioni: vecchia?.osservazioni ?? [] });
  if (!nuova) throw new RangeError('Ricetta non valida');
  return [nuova, ...lista.filter((r) => r.nome !== nome)];
}

/** Lievito in % di fresco equivalente sulla farina della ricetta. */
const pctFresco = (r, tipo, grammi) => (100 * grammi * A_FRESCO[tipo]) / r.quantita.farina;

/**
 * Errore stimato della dose del modello (P-009, generalizzata al lievito usato):
 * con dose usata d e pronta a t_eq osservato, la dose giusta per il programma è
 * d · (t_eq oss / t_eq prev)^K; errore = dose del modello / dose giusta − 1.
 * Positivo: il modello dà troppo lievito; negativo: troppo poco.
 */
export function erroreStimato(r, s) {
  if (s.scartoOre == null) return null;
  const c = calcola(r.ingressi);
  const prev = c.teq;
  const oss = r.ingressi.oreFrigo * velocita(r.ingressi.tFrigo)
    + Math.max(0, r.ingressi.oreAmbiente + s.scartoOre) * velocita(s.tReale ?? r.ingressi.tAmbiente);
  if (!(oss > 0)) return null;
  const usata = s.lievitoGrammi ? pctFresco(r, s.lievitoTipo ?? r.ingressi.lievito, s.lievitoGrammi) : pctFresco(r, r.ingressi.lievito, r.quantita.lievito);
  const giusta = usata * (oss / prev) ** K;
  return c.percentuali.lievito / giusta - 1;
}

export function riepilogo(r) {
  const errori = r.osservazioni.map((s) => erroreStimato(r, s)).filter((e) => e != null);
  const voti = r.osservazioni.map((s) => s.voto).filter((v) => v != null);
  const ordinate = [...r.osservazioni].sort((a, b) => b.data.localeCompare(a.data));
  return {
    numero: r.osservazioni.length,
    voti: voti.length,
    votoMedio: voti.length ? voti.reduce((a, b) => a + b, 0) / voti.length : null,
    punteggio: voti.length ? (voti.reduce((a, b) => a + b, 0) + PRIORE_VOTO * PRIORE_MEDIA) / (voti.length + PRIORE_VOTO) : null,
    ultimoEsito: ordinate[0]?.esito ?? null,
    erroreMedio: errori.length ? errori.reduce((a, b) => a + b, 0) / errori.length : null,
    esiti: Object.fromEntries(Object.keys(ESITI).map((e) => [e, r.osservazioni.filter((s) => s.esito === e).length])),
  };
}

/** Classifica delle ricette con almeno un voto, per punteggio (media ponderata), poi numero di voti. */
export function classifica(lista, tipo = null) {
  return lista
    .filter((r) => !tipo || r.ingressi.tipo === tipo)
    .map((r) => ({ ricetta: r, ...riepilogo(r) }))
    .filter((x) => x.voti > 0)
    .sort((a, b) => b.punteggio - a.punteggio || b.voti - a.voti || a.ricetta.nome.localeCompare(b.ricetta.nome));
}

export function esportaJSON(lista, adesso = new Date()) {
  return JSON.stringify({ formato: FORMATO, versione: VERSIONE, esportato: adesso.toISOString(), ricette: lista }, null, 2);
}

const CSV_COLONNE = ['ricetta', 'tipo', 'impasto_g', 'idratazione_pct', 'ore_frigo', 't_frigo_c', 'ore_ambiente', 't_ambiente_c',
  'farina_g', 'lievito_tipo', 'lievito_g_ricetta', 'lievito_modello_fresco_pct', 'data', 'esito', 'voto', 'lievito_tipo_usato',
  'lievito_g_usato', 'scarto_ore', 't_reale_c', 'farina_usata', 'errore_dose_modello_pct', 'note'];
const csvCampo = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

/** CSV con una riga per osservazione; BOM per Excel. */
export function esportaCSV(lista) {
  const righe = [CSV_COLONNE.join(',')];
  for (const r of lista) {
    const i = r.ingressi;
    const lievito = calcola(i).percentuali.lievito;
    for (const s of r.osservazioni) {
      const e = erroreStimato(r, s);
      righe.push([r.nome, i.tipo, i.impasto, i.idratazione, i.oreFrigo, i.tFrigo, i.oreAmbiente, i.tAmbiente,
        r.quantita.farina, i.lievito, r.quantita.lievito, tondo(lievito, 4), s.data, s.esito, s.voto, s.lievitoTipo ?? i.lievito,
        s.lievitoGrammi ?? r.quantita.lievito, s.scartoOre, s.tReale, s.farina, e == null ? null : tondo(100 * e, 1), s.note]
        .map(csvCampo).join(','));
    }
  }
  return '\uFEFF' + righe.join('\r\n') + '\r\n';
}

/** Unisce un file esportato alla lista. Lancia un errore se il file non è del formato. */
export function importa(lista, testo) {
  let dati;
  try { dati = JSON.parse(testo); } catch { throw new Error('Il file non è un JSON valido'); }
  if (dati?.formato !== FORMATO || !Array.isArray(dati.ricette)) throw new Error('Il file non è un\'esportazione di Impasto');
  if (dati.versione > VERSIONE) throw new Error('File di una versione più recente dell\'app');
  const out = lista.map((r) => ({ ...r, osservazioni: [...r.osservazioni] }));
  let nuove = 0, aggiornate = 0, scartate = 0;
  for (const grezza of dati.ricette) {
    const r = ricetta(grezza);
    if (!r) { scartate++; continue; }
    const esistente = out.find((x) => x.nome === r.nome);
    if (!esistente) { out.push(r); nuove++; continue; }
    const ids = new Set(esistente.osservazioni.map((s) => s.id));
    const aggiunte = r.osservazioni.filter((s) => !ids.has(s.id));
    const piuRecente = r.salvata > esistente.salvata;
    if (aggiunte.length || piuRecente) aggiornate++;
    esistente.osservazioni.push(...aggiunte);
    if (piuRecente) { esistente.ingressi = r.ingressi; esistente.quantita = r.quantita; esistente.salvata = r.salvata; }
  }
  return { lista: out, nuove, aggiornate, scartate };
}
