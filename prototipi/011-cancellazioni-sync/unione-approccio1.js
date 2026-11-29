// P-011: regole di unione con cancellazioni (Q23). Puro, senza dipendenze.
// Ricetta: { nome, ingressi, salvata, eliminata, osservazioni: [{id, registrata, ripristinata?, ...}], eliminate: {id: data} }
const canon = (x) => JSON.stringify(x);
const timbro = (o) => o.ripristinata ?? o.registrata ?? '';
const viva = (o, el) => el[o.id] === undefined || timbro(o) > el[o.id];
const ordina = (obj) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => (a < b ? -1 : 1)));

export function norm(r) {
  const eliminate = ordina({ ...(r.eliminate ?? {}) });
  const osservazioni = (r.osservazioni ?? []).filter((o) => viva(o, eliminate)).sort((a, b) => (a.id < b.id ? -1 : 1));
  return { nome: r.nome, ingressi: r.ingressi, salvata: r.salvata, eliminata: !!r.eliminata, osservazioni, eliminate };
}

export function unisciRicetta(a, b) {
  if (!a) return norm(b);
  if (!b) return norm(a);
  const base = (r) => canon([r.salvata, !!r.eliminata, r.ingressi]);
  const w = a.salvata > b.salvata ? a : b.salvata > a.salvata ? b : base(a) >= base(b) ? a : b;
  const eliminate = { ...(a.eliminate ?? {}) };
  for (const [k, v] of Object.entries(b.eliminate ?? {})) if (!(eliminate[k] >= v)) eliminate[k] = v;
  const corpi = new Map();
  for (const o of [...(a.osservazioni ?? []), ...(b.osservazioni ?? [])]) {
    const p = corpi.get(o.id);
    if (!p || timbro(o) > timbro(p) || (timbro(o) === timbro(p) && canon(o) > canon(p))) corpi.set(o.id, o);
  }
  return norm({ nome: a.nome, ingressi: w.ingressi, salvata: w.salvata, eliminata: w.eliminata, osservazioni: [...corpi.values()], eliminate });
}

export function unisciListe(A, B) {
  const m = new Map();
  for (const r of [...A, ...B]) m.set(r.nome, unisciRicetta(m.get(r.nome), r));
  return [...m.values()].sort((a, b) => (a.nome < b.nome ? -1 : 1));
}

const sostituisci = (lista, r) => [...lista.filter((x) => x.nome !== r.nome), norm(r)].sort((a, b) => (a.nome < b.nome ? -1 : 1));
const trova = (lista, nome) => lista.find((r) => r.nome === nome);

export function salva(lista, nome, ingressi, adesso) {
  const r = trova(lista, nome) ?? { nome, osservazioni: [], eliminate: {} };
  return sostituisci(lista, { ...r, ingressi, salvata: adesso, eliminata: false });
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
export function eliminaRicetta(lista, nome, adesso) {
  const r = trova(lista, nome);
  const eliminate = { ...r.eliminate };
  for (const o of r.osservazioni) eliminate[o.id] = adesso;
  return sostituisci(lista, { ...r, salvata: adesso, eliminata: true, osservazioni: [], eliminate });
}
/** Esportazione per l'utente: solo ricette e osservazioni visibili, senza i segni di cancellazione. */
export const esportaFile = (lista) => lista.filter((r) => !r.eliminata).map(({ eliminate, eliminata, ...r }) => structuredClone(r));
/** Ripristino da file: conta come un salvataggio; gli ingressi più recenti tra file e copia locale viva. */
export function ripristinaDaFile(lista, file, adesso) {
  let out = lista;
  for (const f of file) {
    const loc = trova(out, f.nome);
    const ingressi = loc && !loc.eliminata && loc.salvata >= f.salvata ? loc.ingressi : f.ingressi;
    const r = { nome: f.nome, ingressi, salvata: adesso, eliminata: false, eliminate: {},
      osservazioni: f.osservazioni.map((o) => ({ ...o, ripristinata: adesso })) };
    out = sostituisci(out, unisciRicetta(loc, r));
  }
  return out;
}
export const visibili = (lista) => lista.filter((r) => !r.eliminata);
