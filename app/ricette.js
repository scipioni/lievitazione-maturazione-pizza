// Ricette, osservazioni, analisi, esportazione e importazione (C4, C8, D12–D14, D18)
// Logica pura: nessun accesso a DOM o storage.
import { wValido, calcola, velocita, K, TIPI, CONVERSIONI, leggiPuntata } from './modello.js';
import * as U from './unione.js';

export { visibili } from './unione.js';
/** Tetto di una ricetta salvata (D17): due telefoni insieme restano sotto il limite del server. */
export const TETTO = 30 * 1024;
const byte = (s) => new TextEncoder().encode(s).length;
const isoONull = (x) => { if (typeof x !== 'string' || !x) return null; const t = Date.parse(x); return Number.isNaN(t) ? null : new Date(t).toISOString(); };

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
  // W delle due farine (D20): facoltativi, solo in coppia; se non validi si scartano loro, non la ricetta
  if (wValido(i.w1) && wValido(i.w2)) { o.w1 = Math.round(i.w1); o.w2 = Math.round(i.w2); }
  // puntata (D23): facoltativa; i numeri scritti come stringa si convertono, le chiavi in più si scartano;
  // se non è valida con queste ore di frigo si scarta lei, non la ricetta
  const p = i.puntata;
  if (p && typeof p === 'object' && !Array.isArray(p)) {
    const n = (x) => (x === '' || x == null ? NaN : +x);
    const letta = leggiPuntata({ ore: n(p.ore), pieghe: n(p.pieghe), intervallo: n(p.intervallo) }, o.oreFrigo);
    if (letta?.puntata) o.puntata = letta.puntata;
  }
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
    ...(isoONull(s.registrata) ? { registrata: isoONull(s.registrata) } : {}),
    ...(isoONull(s.ripristinata) ? { ripristinata: isoONull(s.ripristinata) } : {}),
  };
}

/** Ricetta normalizzata nel modello di D18 (id, nome, contenuto, esistenza, cancellazioni), oppure null.
 *  Il formato senza id (fino a C7) si legge con id "nome:<nome>" e date di registro uguali a `salvata`. */
export function ricetta(r) {
  const ingressi = ingressiValidi(r?.ingressi);
  const nome = typeof r?.nome === 'string' ? r.nome.trim().slice(0, 40) : '';
  if (!nome || !ingressi) return null;
  const salvata = new Date(r.salvata ?? 0);
  // una puntata scartata in lettura: le quantità salvate la contavano, si ricalcolano
  const persa = r.ingressi.puntata != null && !ingressi.puntata;
  const q = !persa && r.quantita && Number.isFinite(+r.quantita.lievito) && Number.isFinite(+r.quantita.farina)
    ? { farina: +r.quantita.farina, acqua: +r.quantita.acqua, sale: +r.quantita.sale, olio: +r.quantita.olio, lievito: +r.quantita.lievito }
    : quantita(ingressi);
  const eliminate = {};
  if (r.eliminate && typeof r.eliminate === 'object') for (const [k, v] of Object.entries(r.eliminate)) if (isoONull(v)) eliminate[k] = isoONull(v);
  return U.norm({
    id: typeof r.id === 'string' && r.id && r.id.length <= 64 ? r.id : undefined,
    nome,
    nomeIl: isoONull(r.nomeIl) ?? undefined,
    ingressi,
    quantita: q,
    salvata: Number.isNaN(+salvata) ? new Date(0).toISOString() : salvata.toISOString(),
    eliminata: r.eliminata === true,
    statoIl: isoONull(r.statoIl) ?? undefined,
    cancellataIl: isoONull(r.cancellataIl),
    osservazioni: (Array.isArray(r.osservazioni) ? r.osservazioni : []).map(osservazione).filter(Boolean),
    eliminate,
  });
}

const iso = (d) => (d instanceof Date ? d : new Date(d)).toISOString();
const pesa = (r) => byte(JSON.stringify(r));
function controllaTetto(lista, id) {
  if (pesa(lista.find((r) => r.id === id)) > TETTO) throw new RangeError('Ricetta piena: salvala con un altro nome per continuare a registrare');
  return lista;
}
/** Ricette visibili, la più recente prima. */
export const elenco = (lista) => U.visibili(lista).sort((a, b) => (a.salvata < b.salvata ? 1 : a.salvata > b.salvata ? -1 : 0));

/** Salva per nome (D18): aggiorna la ricetta visibile con quel nome o fa rivivere la cancellata, altrimenti ne crea una;
 *  le quantità si fissano al salvataggio; le osservazioni restano. */
export function salva(lista, nome, ingressi, adesso = new Date()) {
  const i = ingressiValidi(ingressi);
  nome = typeof nome === 'string' ? nome.trim().slice(0, 40) : '';
  if (!i || !nome) throw new RangeError('Ricetta non valida');
  return U.salva(lista, nome, i, iso(adesso), quantita(i), nuovoId());
}
/** Aggiunge un'osservazione (normalizzata) alla ricetta con quell'id. */
export function aggiungiOsservazione(lista, id, s, adesso = new Date()) {
  const o = osservazione(s);
  if (!o) throw new RangeError('Osservazione non valida');
  return controllaTetto(U.aggiungiOsservazione(lista, id, o, iso(adesso)), id);
}
export const eliminaOsservazione = (lista, id, oid, adesso = new Date()) => U.eliminaOsservazione(lista, id, oid, iso(adesso));
export const eliminaRicetta = (lista, id, adesso = new Date()) => U.eliminaRicetta(lista, id, iso(adesso));

/** Lievito in % di fresco equivalente sulla farina della ricetta. */
const pctFresco = (r, tipo, grammi) => (100 * grammi * A_FRESCO[tipo]) / r.quantita.farina;

/**
 * Errore stimato della dose del modello (P-009, generalizzata al lievito usato):
 * con dose usata d e pronta a t_eq osservato, la dose giusta per il programma è
 * d · (t_eq oss / t_eq prev)^K; errore = dose del modello / dose giusta − 1.
 * Positivo: il modello dà troppo lievito; negativo: troppo poco.
 * Teglia: null, l'ora in cui i panetti sono pronti non basta a correggere la dose (D28).
 */
export function erroreStimato(r, s) {
  if (s.scartoOre == null || r.ingressi.tipo === 'teglia') return null;
  const c = calcola(r.ingressi);
  const prev = c.teq;
  // la puntata (D23) è passata a temperatura reale, dentro le ore di frigo
  const p = leggiPuntata(r.ingressi.puntata, r.ingressi.oreFrigo)?.puntata?.ore ?? 0;
  const tR = s.tReale ?? r.ingressi.tAmbiente;
  const oss = (r.ingressi.oreFrigo - p) * velocita(r.ingressi.tFrigo) + p * velocita(tR)
    + Math.max(0, r.ingressi.oreAmbiente + s.scartoOre) * velocita(tR);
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
  return U.visibili(lista)
    .filter((r) => !tipo || r.ingressi.tipo === tipo)
    .map((r) => ({ ricetta: r, ...riepilogo(r) }))
    .filter((x) => x.voti > 0)
    .sort((a, b) => b.punteggio - a.punteggio || b.voti - a.voti || a.ricetta.nome.localeCompare(b.ricetta.nome));
}

/** Esportazione per l'utente: ricette e osservazioni visibili, con l'id, senza i segni di cancellazione (D13). */
export function esportaJSON(lista, adesso = new Date()) {
  const ricette = elenco(lista).map(({ id, nome, ingressi, quantita, salvata, osservazioni }) => ({ id, nome, ingressi, quantita, salvata, osservazioni }));
  return JSON.stringify({ formato: FORMATO, versione: VERSIONE, esportato: adesso.toISOString(), ricette }, null, 2);
}

const CSV_COLONNE = ['ricetta', 'tipo', 'impasto_g', 'idratazione_pct', 'ore_frigo', 't_frigo_c', 'ore_ambiente', 't_ambiente_c', 'farina_w1', 'farina_w2',
  'puntata_ore', 'pieghe_serie', 'pieghe_intervallo_min',
  'farina_g', 'lievito_tipo', 'lievito_g_ricetta', 'lievito_modello_fresco_pct', 'data', 'esito', 'voto', 'lievito_tipo_usato',
  'lievito_g_usato', 'scarto_ore', 't_reale_c', 'farina_usata', 'errore_dose_modello_pct', 'note'];
const csvCampo = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

/** CSV con una riga per osservazione; BOM per Excel. */
export function esportaCSV(lista) {
  const righe = [CSV_COLONNE.join(',')];
  for (const r of elenco(lista)) {
    const i = r.ingressi;
    const lievito = calcola(i).percentuali.lievito;
    // in ordine cronologico: data dell'impasto, poi data di registrazione
    const cron = [...r.osservazioni].sort((a, b) => a.data.localeCompare(b.data) || (a.registrata ?? '').localeCompare(b.registrata ?? ''));
    for (const s of cron) {
      const e = erroreStimato(r, s);
      righe.push([r.nome, i.tipo, i.impasto, i.idratazione, i.oreFrigo, i.tFrigo, i.oreAmbiente, i.tAmbiente, i.w1, i.w2,
        i.puntata?.ore, i.puntata?.pieghe, i.puntata?.intervallo,
        r.quantita.farina, i.lievito, r.quantita.lievito, tondo(lievito, 4), s.data, s.esito, s.voto, s.lievitoTipo ?? i.lievito,
        s.lievitoGrammi ?? r.quantita.lievito, s.scartoOre, s.tReale, s.farina, e == null ? null : tondo(100 * e, 1), s.note]
        .map(csvCampo).join(','));
    }
  }
  return '\uFEFF' + righe.join('\r\n') + '\r\n';
}

/** Importa un file esportato (D13, D18). Per una ricetta visibile (stesso id, o stesso nome per i file senza id) si
 *  uniscono le osservazioni e restano gli ingressi più recenti; ricette e osservazioni cancellate presenti nel file tornano
 *  visibili (ripristino). Lancia un errore se il file non è del formato. */
export function importa(lista, testo, adesso = new Date()) {
  let dati;
  try { dati = JSON.parse(testo); } catch { throw new Error('Il file non è un JSON valido'); }
  if (dati?.formato !== FORMATO || !Array.isArray(dati.ricette)) throw new Error('Il file non è un\'esportazione di Impasto');
  if (dati.versione > VERSIONE) throw new Error('File di una versione più recente dell\'app');
  const ora = iso(adesso);
  const vista = (r) => JSON.stringify(r && !r.eliminata ? [r.nome, r.ingressi, r.quantita, r.osservazioni.map((o) => o.id)] : null);
  let out = lista.map(ricetta).filter(Boolean);
  let nuove = 0, aggiornate = 0, scartate = 0;
  for (const grezza of dati.ricette) {
    const f = ricetta(grezza);
    if (!f) { scartate++; continue; }
    const loc = out.find((x) => x.id === f.id && !x.eliminata) ?? U.perNome(out, f.nome) ?? out.find((x) => x.id === f.id);
    const id = loc?.id ?? f.id;
    let unita;
    if (loc && !loc.eliminata) {
      // le osservazioni del file cancellate qui tornano visibili; le altre si uniscono con le loro date
      const osservazioni = f.osservazioni.map((o) => (loc.eliminate[o.id] !== undefined || (loc.cancellataIl && (o.ripristinata ?? o.registrata ?? '') <= loc.cancellataIl) ? { ...o, ripristinata: ora } : o));
      unita = U.unisciRicetta(loc, { ...f, id, nome: loc.nome, nomeIl: loc.nomeIl, statoIl: loc.statoIl, eliminata: false, osservazioni });
    } else {
      unita = U.unisciRicetta(loc, { ...f, id, nomeIl: ora, salvata: ora, statoIl: ora, eliminata: false, osservazioni: f.osservazioni.map((o) => ({ ...o, ripristinata: ora })) });
    }
    if (pesa(unita) > TETTO) { scartate++; continue; }
    if (vista(unita) !== vista(loc)) { if (loc && !loc.eliminata) aggiornate++; else nuove++; }
    out = [...out.filter((x) => x.id !== id), unita];
  }
  return { lista: out, nuove, aggiornate, scartate };
}
