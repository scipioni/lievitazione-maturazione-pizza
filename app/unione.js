// Identità e cancellazioni delle ricette (D18, P-011, P-012). Modulo puro, condiviso da app e server.
// Unione commutativa, associativa e idempotente: nome, contenuto ed esistenza «vince l'ultimo».
// Ricetta: { id, nome, nomeIl, ingressi, quantita, salvata, eliminata, statoIl, cancellataIl,
//            osservazioni: [{id, registrata, ripristinata?, ...}], eliminate: {id: data} }
// Le date sono ISO UTC (normalizzate all'ingresso: Q24).
const canon = (x) => JSON.stringify(x);
const timbro = (o) => o.ripristinata ?? o.registrata ?? '';
const piuTardi = (a, b) => (a == null ? b : b == null ? a : a > b ? a : b);
const viva = (o, el, cancellataIl) => (el[o.id] === undefined || timbro(o) > el[o.id]) && (cancellataIl == null || timbro(o) > cancellataIl);
const ordina = (obj) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => (a < b ? -1 : 1)));
/** Vince il timbro più recente; a parità il valore maggiore come JSON (semireticolo). */
const vince = (ta, va, tb, vb) => (ta > tb ? [ta, va] : tb > ta ? [tb, vb] : canon(va) >= canon(vb) ? [ta, va] : [tb, vb]);

function unici(oss) {
  const corpi = new Map();
  for (const o of oss) {
    const p = corpi.get(o.id);
    if (!p || timbro(o) > timbro(p) || (timbro(o) === timbro(p) && canon(o) > canon(p))) corpi.set(o.id, o);
  }
  return [...corpi.values()];
}

/** Normalizza, anche dal formato attuale (senza id): id = "nome:<nome>", registri datati `salvata`. */
export function norm(r) {
  const salvata = r.salvata ?? '';
  const cancellataIl = r.cancellataIl ?? null;
  // pulizia (P-012): una data di cancellazione dell'osservazione non più recente di quella della ricetta è superflua
  const eliminate = ordina(Object.fromEntries(Object.entries(r.eliminate ?? {}).filter(([, v]) => cancellataIl == null || v > cancellataIl)));
  return {
    id: r.id ?? 'nome:' + r.nome,
    nome: r.nome, nomeIl: r.nomeIl ?? salvata,
    ingressi: r.ingressi, quantita: r.quantita ?? null, salvata,
    eliminata: !!r.eliminata, statoIl: r.statoIl ?? salvata, cancellataIl,
    osservazioni: unici(r.osservazioni ?? []).filter((o) => viva(o, eliminate, cancellataIl)).sort((a, b) => (a.id < b.id ? -1 : 1)),
    eliminate,
  };
}

export function unisciRicetta(a, b) {
  if (!a) return norm(b);
  if (!b) return norm(a);
  a = norm(a); b = norm(b);
  const [nomeIl, nome] = vince(a.nomeIl, a.nome, b.nomeIl, b.nome);
  const [salvata, cont] = vince(a.salvata, [a.ingressi, a.quantita], b.salvata, [b.ingressi, b.quantita]);
  const [statoIl, eliminata] = vince(a.statoIl, a.eliminata, b.statoIl, b.eliminata);
  const eliminate = { ...a.eliminate };
  for (const [k, v] of Object.entries(b.eliminate)) if (!(eliminate[k] >= v)) eliminate[k] = v;
  return norm({ id: a.id, nome, nomeIl, ingressi: cont[0], quantita: cont[1], salvata, eliminata, statoIl,
    cancellataIl: piuTardi(a.cancellataIl, b.cancellataIl), osservazioni: [...a.osservazioni, ...b.osservazioni], eliminate });
}

export function unisciListe(A, B) {
  const m = new Map();
  for (const r of [...A, ...B].map(norm)) m.set(r.id, unisciRicetta(m.get(r.id), r));
  return [...m.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
}

const sostituisci = (lista, r) => [...lista.filter((x) => x.id !== r.id), norm(r)].sort((a, b) => (a.id < b.id ? -1 : 1));
const per = (lista, id) => lista.find((r) => r.id === id);
export const visibili = (lista) => lista.filter((r) => !r.eliminata);
export const perNome = (lista, nome) => visibili(lista).find((r) => r.nome === nome);
/** Ricetta da aggiornare salvando per nome: la visibile con quel nome, altrimenti la cancellata più recente con quel nome. */
export const daSalvare = (lista, nome) => perNome(lista, nome)
  ?? lista.filter((r) => r.eliminata && r.nome === nome).sort((a, b) => (a.statoIl < b.statoIl ? 1 : -1))[0];

/** Salva per nome: aggiorna (o fa rivivere) la ricetta con quel nome, altrimenti ne crea una con idNuovo. */
export function salva(lista, nome, ingressi, adesso, quantita, idNuovo) {
  const es = daSalvare(lista, nome);
  const r = es ?? { id: idNuovo, nome, nomeIl: adesso, osservazioni: [], eliminate: {} };
  // far rivivere una cancellata riafferma anche il nome salvato (X3: rinomina concorrente)
  const nomeNuovo = es?.eliminata ? { nome, nomeIl: adesso } : {};
  return sostituisci(lista, { ...r, ...nomeNuovo, ingressi, quantita, salvata: adesso, eliminata: false, statoIl: adesso });
}
export function aggiungiOsservazione(lista, id, oss, adesso) {
  const r = per(lista, id);
  if (!r || r.eliminata) throw new Error('ricetta assente');
  return sostituisci(lista, { ...r, osservazioni: [...r.osservazioni, { ...oss, registrata: adesso }] });
}
export function eliminaOsservazione(lista, id, oid, adesso) {
  const r = per(lista, id);
  return sostituisci(lista, { ...r, eliminate: { ...r.eliminate, [oid]: adesso } });
}
/** Cancella la ricetta e tutto ciò che vi era stato registrato prima, anche altrove. */
export function eliminaRicetta(lista, id, adesso) {
  const r = per(lista, id);
  return sostituisci(lista, { ...r, eliminata: true, statoIl: adesso, cancellataIl: piuTardi(r.cancellataIl, adesso) });
}
/** Rinomina: cambia solo il nome; osservazioni e contenuto restano con l'id. */
export function rinomina(lista, id, nuovo, adesso) {
  const r = per(lista, id);
  return sostituisci(lista, { ...r, nome: nuovo, nomeIl: adesso });
}
/** Esportazione per l'utente: ricette e osservazioni visibili, con l'id, senza i segni di cancellazione. */
export const esportaFile = (lista) => visibili(lista).map(({ id, nome, ingressi, quantita, salvata, osservazioni }) => structuredClone({ id, nome, ingressi, quantita, salvata, osservazioni }));
/** Ripristino da file: conta come un salvataggio del contenuto del file, adesso; riporta le sue osservazioni. */
export function ripristinaDaFile(lista, file, adesso) {
  let out = lista;
  for (const f of file) {
    const id = f.id ?? perNome(out, f.nome)?.id ?? 'nome:' + f.nome;
    const r = { id, nome: f.nome, nomeIl: adesso, ingressi: f.ingressi, quantita: f.quantita ?? null, salvata: adesso, eliminata: false, statoIl: adesso,
      osservazioni: (f.osservazioni ?? []).map((o) => ({ ...o, ripristinata: adesso })), eliminate: {} };
    out = sostituisci(out, unisciRicetta(per(out, id), r));
  }
  return out;
}
