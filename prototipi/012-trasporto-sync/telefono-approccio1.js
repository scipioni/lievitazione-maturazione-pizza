// P-012: client della sincronizzazione (lato telefono), per la prova.
import * as U from './unione.js';
import { ingresso, LIMITI } from './server.js';

const iso = (ms) => new Date(ms).toISOString();
/** Tutte le date di una ricetta. */
export function timbri(r) {
  const t = [r.salvata, r.nomeIl, r.statoIl, r.cancellataIl, ...Object.values(r.eliminate ?? {})];
  for (const o of r.osservazioni ?? []) t.push(o.registrata, o.ripristinata);
  return t.filter(Boolean);
}

export class Telefono {
  constructor(nome, sfasamentoMs, { correggi = true } = {}) {
    Object.assign(this, { nome, sfasamentoMs, correggi, lista: [], sporche: new Map(), cursore: 0, scarto: 0, maxVisto: 0, n: 0, richieste: 0 });
  }
  /** Data della prossima modifica: orologio corretto con l'ora del server e successivo a tutto ciò che si è visto. */
  timbro(tReale) {
    let t = tReale + this.sfasamentoMs + (this.correggi ? this.scarto : 0);
    if (this.correggi) t = Math.max(t, this.maxVisto + 1);
    this.maxVisto = Math.max(this.maxVisto, t);
    return iso(t);
  }
  sporca(id) { this.sporche.set(id, (this.sporche.get(id) ?? 0) + 1); }
  salva(tR, nome, ingressi, quantita) { const id = U.daSalvare(this.lista, nome)?.id ?? this.nome + '-' + this.n++; this.lista = U.salva(this.lista, nome, ingressi, this.timbro(tR), quantita, id); this.sporca(id); return id; }
  aggiungi(tR, id, oss) { this.lista = U.aggiungiOsservazione(this.lista, id, oss, this.timbro(tR)); this.sporca(id); }
  eliminaOss(tR, id, oid) { this.lista = U.eliminaOsservazione(this.lista, id, oid, this.timbro(tR)); this.sporca(id); }
  elimina(tR, id) { this.lista = U.eliminaRicetta(this.lista, id, this.timbro(tR)); this.sporca(id); }
  rinomina(tR, id, nome) { this.lista = U.rinomina(this.lista, id, nome, this.timbro(tR)); this.sporca(id); }

  /** Pezzi da inviare: solo le ricette cambiate, ≤ 40 per pezzo e sotto il limite del corpo. */
  pezzi() {
    const out = []; let cur = [], byte = 0;
    for (const id of this.sporche.keys()) {
      const r = this.lista.find((x) => x.id === id);
      if (!r) continue;
      const s = JSON.stringify(r).length;
      if (cur.length && (cur.length >= LIMITI.ricettePerInvio || byte + s > LIMITI.corpo - 1024)) { out.push(cur); cur = []; byte = 0; }
      cur.push(r); byte += s;
    }
    if (cur.length) out.push(cur);
    return out.length ? out : [[]];
  }
  corpo(ricette) { return JSON.stringify({ cursore: this.cursore, ricette }); }
  /** Applica una risposta: unisce, aggiorna cursore, scarto dell'orologio e date viste; pulisce le sporche inviate e non più toccate. */
  applica(risposta, tReale, inviate) {
    const d = JSON.parse(risposta);
    const ricevute = d.ricette.map((r) => ingresso(r, d.oraServer));
    this.lista = U.unisciListe(this.lista, ricevute);
    this.cursore = d.cursore;
    this.scarto = d.oraServer - (tReale + this.sfasamentoMs);
    for (const r of ricevute) for (const t of timbri(r)) this.maxVisto = Math.max(this.maxVisto, Date.parse(t));
    for (const [id, versione] of inviate) if (this.sporche.get(id) === versione) this.sporche.delete(id);
    return d.altro;
  }
  /** Sincronizzazione completa: invia i pezzi, poi chiede pagine finché ce ne sono. */
  sincronizza(server, tReale, { perdiRisposta = false } = {}) {
    for (const pezzo of this.pezzi()) {
      const inviate = pezzo.map((r) => [r.id, this.sporche.get(r.id)]);
      const corpo = this.corpo(pezzo);
      this.richieste++;
      const ris = server.sincronizza(corpo, tReale);
      if (ris.errore) throw new Error('errore ' + ris.errore + ' ' + (ris.motivo ?? ''));
      if (perdiRisposta) return;
      let altro = this.applica(ris.corpo, tReale, inviate);
      while (altro) { this.richieste++; const p = server.sincronizza(this.corpo([]), tReale); altro = this.applica(p.corpo, tReale, []); }
    }
  }
}
