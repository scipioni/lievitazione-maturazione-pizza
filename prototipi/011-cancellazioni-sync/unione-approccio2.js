// P-011, approccio 2: regole di unione con cancellazioni (Q23). Puro, senza dipendenze.
// Ricetta: { nome, ingressi, quantita, salvata, eliminata, cancellataIl, osservazioni: [{id, registrata, ripristinata?, ...}], eliminate: {id: data} }
// Le date sono ISO UTC (normalizzate all'ingresso: Q24).
const canon = (x) => JSON.stringify(x);
const timbro = (o) => o.ripristinata ?? o.registrata ?? '';
const piuTardi = (a, b) => (a == null ? b : b == null ? a : a > b ? a : b);
/** Visibile se più recente della sua cancellazione e dell'ultima cancellazione della ricetta. */
const viva = (o, el, cancellataIl) => (el[o.id] === undefined || timbro(o) > el[o.id]) && (cancellataIl == null || timbro(o) > cancellataIl);
const ordina = (obj) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => (a < b ? -1 : 1)));
const RECORD = (r) => { const { osservazioni, eliminate, cancellataIl, ...resto } = r; return resto; };

/** Un corpo per id: il più recente, a parità il maggiore come JSON (stessa scelta dell'unione). */
function unici(oss) {
  const corpi = new Map();
  for (const o of oss) {
    const p = corpi.get(o.id);
    if (!p || timbro(o) > timbro(p) || (timbro(o) === timbro(p) && canon(o) > canon(p))) corpi.set(o.id, o);
  }
  return [...corpi.values()];
}

export function norm(r) {
  const eliminate = ordina({ ...(r.eliminate ?? {}) });
  const cancellataIl = r.cancellataIl ?? null;
  const osservazioni = unici(r.osservazioni ?? []).filter((o) => viva(o, eliminate, cancellataIl)).sort((a, b) => (a.id < b.id ? -1 : 1));
  return { ...RECORD(r), eliminata: !!r.eliminata, cancellataIl, osservazioni, eliminate };
}

export function unisciRicetta(a, b) {
  if (!a) return norm(b);
  if (!b) return norm(a);
  const base = (r) => canon(RECORD({ ...r, eliminata: !!r.eliminata }));
  const w = a.salvata > b.salvata ? a : b.salvata > a.salvata ? b : base(a) >= base(b) ? a : b;
  const eliminate = { ...(a.eliminate ?? {}) };
  for (const [k, v] of Object.entries(b.eliminate ?? {})) if (!(eliminate[k] >= v)) eliminate[k] = v;
  return norm({ ...RECORD(w), cancellataIl: piuTardi(a.cancellataIl, b.cancellataIl), osservazioni: [...(a.osservazioni ?? []), ...(b.osservazioni ?? [])], eliminate });
}

export function unisciListe(A, B) {
  const m = new Map();
  for (const r of [...A, ...B]) m.set(r.nome, unisciRicetta(m.get(r.nome), r));
  return [...m.values()].sort((a, b) => (a.nome < b.nome ? -1 : 1));
}

const sostituisci = (lista, r) => [...lista.filter((x) => x.nome !== r.nome), norm(r)].sort((a, b) => (a.nome < b.nome ? -1 : 1));
const trova = (lista, nome) => lista.find((r) => r.nome === nome);

export function salva(lista, nome, ingressi, adesso, quantita = { lievito: 1 }) {
  const r = trova(lista, nome) ?? { nome, osservazioni: [], eliminate: {} };
  return sostituisci(lista, { ...r, ingressi, quantita, salvata: adesso, eliminata: false });
}
export function aggiungiOsservazione(lista, nome, oss, adesso) {
  const r = trova(lista, nome);
  if (!r || r.eliminata) throw new Error('ricetta assente');
  return sostituisci(lista, { ...r, osservazioni: [...r.osservazioni, { ...oss, registrata: adesso }] });
}
export function eliminaOsservazione(lista, nome, id, adesso) {
  const r = trova(lista, nome);
  return sostituisci(lista, { ...r, eliminate: { ...r.eliminate, [id]: adesso } });
}
/** Cancella la ricetta e tutto ciò che vi era stato registrato prima, anche altrove. */
export function eliminaRicetta(lista, nome, adesso) {
  const r = trova(lista, nome);
  return sostituisci(lista, { ...r, salvata: adesso, eliminata: true, cancellataIl: piuTardi(r.cancellataIl, adesso) });
}
/** Rinomina: il nome nuovo riceve ingressi, quantità e osservazioni visibili; il vecchio si cancella. */
export function rinomina(lista, vecchio, nuovo, adesso) {
  const v = trova(lista, vecchio);
  if (!v || v.eliminata || vecchio === nuovo) throw new Error('rinomina non valida');
  const n = trova(lista, nuovo) ?? { nome: nuovo, osservazioni: [], eliminate: {} };
  const copiate = v.osservazioni.map((o) => ({ ...o, ripristinata: adesso }));
  const out = sostituisci(lista, unisciRicetta(n, { ...RECORD(v), nome: nuovo, salvata: adesso, eliminata: false, osservazioni: copiate, eliminate: {} }));
  return eliminaRicetta(out, vecchio, adesso);
}
/** Esportazione per l'utente: solo ricette e osservazioni visibili, senza i segni di cancellazione. */
export const esportaFile = (lista) => lista.filter((r) => !r.eliminata).map(({ eliminate, eliminata, cancellataIl, ...r }) => structuredClone(r));
/** Ripristino da file: conta come un salvataggio con gli ingressi del file, adesso; riporta le sue osservazioni. */
export function ripristinaDaFile(lista, file, adesso) {
  let out = lista;
  for (const f of file) {
    const r = { ...RECORD(f), salvata: adesso, eliminata: false, eliminate: {},
      osservazioni: f.osservazioni.map((o) => ({ ...o, ripristinata: adesso })) };
    out = sostituisci(out, unisciRicetta(trova(out, f.nome), r));
  }
  return out;
}
export const visibili = (lista) => lista.filter((r) => !r.eliminata);
