// P-012: client della sincronizzazione (lato telefono), per la prova.
import * as U from './unione.js';
import { ingresso, LIMITI } from './server.js';
const byte = (s) => new TextEncoder().encode(s).length;

const iso = (ms) => new Date(ms).toISOString();
/** Tutte le date di una ricetta. */
export function timbri(r) {
  const t = [r.salvata, r.nomeIl, r.statoIl, r.cancellataIl, ...Object.values(r.eliminate ?? {})];
  for (const o of r.osservazioni ?? []) t.push(o.registrata, o.ripristinata);
  return t.filter(Boolean);
}

export class Telefono {
  constructor(nome, sfasamentoMs, { correggi = true } = {}) {
    Object.assign(this, { nome, sfasamentoMs, correggi, logico: correggi, lista: [], sporche: new Map(), conflitti: new Map(), cursore: 0, epoca: null, scarto: 0, maxVisto: 0, n: 0, richieste: 0, rifiuti: [] });
  }
  /** Data della prossima modifica: orologio corretto con l'ora del server e successivo a tutto ciò che si è visto. */
  timbro(tReale) {
    let t = tReale + this.sfasamentoMs + (this.correggi ? this.scarto : 0);
    if (this.logico) t = Math.max(t, this.maxVisto + 1);
    this.maxVisto = Math.max(this.maxVisto, t);
    return iso(t);
  }
  sporca(id) { this.sporche.set(id, (this.sporche.get(id) ?? 0) + 1); }
  salva(tR, nome, ingressi, quantita) { const id = U.daSalvare(this.lista, nome)?.id ?? this.nome + '-' + this.n++; this.lista = U.salva(this.lista, nome, ingressi, this.timbro(tR), quantita, id); this.sporca(id); return id; }
  aggiungi(tR, id, oss) {
    const nuova = U.aggiungiOsservazione(this.lista, id, oss, this.timbro(tR));
    // tetto locale: due telefoni insieme restano sotto il limite della riga del server
    if (byte(JSON.stringify(nuova.find((r) => r.id === id))) > LIMITI.ricettaLocale) throw new Error('ricetta piena');
    this.lista = nuova; this.sporca(id);
  }
  eliminaOss(tR, id, oid) { this.lista = U.eliminaOsservazione(this.lista, id, oid, this.timbro(tR)); this.sporca(id); }
  elimina(tR, id) { this.lista = U.eliminaRicetta(this.lista, id, this.timbro(tR)); this.sporca(id); }
  rinomina(tR, id, nome) { this.lista = U.rinomina(this.lista, id, nome, this.timbro(tR)); this.sporca(id); }

  /** Pezzi da inviare: solo le ricette cambiate, ≤ 40 per pezzo e sotto il limite del corpo. */
  pezzi() {
    const out = []; let cur = [], usati = 0;
    for (const id of this.sporche.keys()) {
      const r = this.lista.find((x) => x.id === id);
      if (!r) continue;
      const s = byte(JSON.stringify(r)) + 1;
      if (cur.length && (cur.length >= LIMITI.ricettePerInvio || usati + s > LIMITI.corpo - 1024)) { out.push(cur); cur = []; usati = 0; }
      cur.push(r); usati += s;
    }
    if (cur.length) out.push(cur);
    return out.length ? out : [[]];
  }
  corpo(ricette) { return JSON.stringify({ epoca: this.epoca, cursore: this.cursore, ricette }); }
  /** Date oltre il limite del server (orologio avanti): ricalcolate con l'ora corretta. Solo le proprie modifiche non inviate. */
  ristampa(id, oraServer, tReale) {
    const lim = oraServer + LIMITI.futuro;
    const r0 = this.lista.find((r) => r.id === id);
    const future = timbri(r0).map(Date.parse).filter((t) => t > lim);
    if (!future.length) return;
    // le date viste si ricalcolano senza quelle nel futuro; le future si spostano tutte della stessa quantità (l'ordine resta)
    this.maxVisto = Math.max(0, ...this.lista.flatMap(timbri).map(Date.parse).filter((t) => t <= lim));
    const base = Date.parse(this.timbro(tReale)), delta = base - Math.min(...future);
    const f = (x) => (x && Date.parse(x) > lim ? iso(Date.parse(x) + delta) : x);
    this.lista = this.lista.map((r) => r.id !== id ? r : { ...r, salvata: f(r.salvata), nomeIl: f(r.nomeIl), statoIl: f(r.statoIl), cancellataIl: f(r.cancellataIl),
      osservazioni: r.osservazioni.map((o) => ({ ...o, registrata: f(o.registrata), ...(o.ripristinata ? { ripristinata: f(o.ripristinata) } : {}) })),
      eliminate: Object.fromEntries(Object.entries(r.eliminate).map(([k, v]) => [k, f(v)])) });
    for (const t of timbri(this.lista.find((r) => r.id === id))) this.maxVisto = Math.max(this.maxVisto, Date.parse(t));
  }
  /** Applica una risposta: unisce, aggiorna cursore, scarto dell'orologio e date viste; pulisce le sporche inviate e non più toccate. */
  applica(risposta, tReale, inviate) {
    const d = JSON.parse(risposta);
    this.scarto = d.oraServer - (tReale + this.sfasamentoMs);
    if (d.errore) return false;
    if (d.epoca !== this.epoca) {
      // altro database (nuovo o ripristinato): tutte le ricette locali vanno reinviate
      if (this.epoca !== null) for (const r of this.lista) this.sporca(r.id);
      this.epoca = d.epoca;
    }
    const ricevute = d.ricette.map((r) => ingresso(r, d.oraServer));
    this.lista = U.unisciListe(this.lista, ricevute);
    this.cursore = d.cursore;
    this.scarto = d.oraServer - (tReale + this.sfasamentoMs);
    for (const r of ricevute) for (const t of timbri(r)) this.maxVisto = Math.max(this.maxVisto, Date.parse(t));
    const rif = new Map((d.rifiutate ?? []).map((x) => [x.id, x.motivo]));
    for (const [id, versione] of inviate) if (!rif.has(id) && this.sporche.get(id) === versione) this.sporche.delete(id);
    for (const [id, motivo] of rif) {
      this.rifiuti.push(motivo);
      if (motivo === 'futuro') this.ristampa(id, d.oraServer, tReale);
      // rifiuto definitivo: fuori dalle sporche, segnato come conflitto da mostrare; i dati restano sul telefono
      if (motivo === 'troppo grande' || motivo === 'non valida') { this.sporche.delete(id); this.conflitti.set(id, motivo); }
    }
    return d.altro;
  }
  /** Sincronizzazione completa: invia i pezzi, poi chiede pagine finché ce ne sono. */
  sincronizza(server, tReale, opz = {}) {
    // si ripete finché ci sono ricette rimandate dal budget del server e il numero delle sporche scende
    for (let giro = 0; giro < 20; giro++) {
      const prima = this.sporche.size;
      this.giro(server, tReale, opz);
      if (opz.perdiRisposta || !this.sporche.size || this.sporche.size >= prima) return;
    }
  }
  giro(server, tReale, { perdiRisposta = false } = {}) {
    for (const pezzo of this.pezzi()) {
      const inviate = pezzo.map((r) => [r.id, this.sporche.get(r.id)]);
      const corpo = this.corpo(pezzo);
      this.richieste++;
      const ris = server.sincronizza(corpo, tReale);
      if (perdiRisposta) return;
      if (ris.errore) { this.applica(ris.corpo, tReale, []); throw new Error('errore ' + ris.errore); }
      let altro = this.applica(ris.corpo, tReale, inviate);
      while (altro) { this.richieste++; const p = server.sincronizza(this.corpo([]), tReale); altro = this.applica(p.corpo, tReale, []); }
    }
  }
}
