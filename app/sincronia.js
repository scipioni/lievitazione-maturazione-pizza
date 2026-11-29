// Sincronizzazione lato telefono (D17, P-012, C9): pezzi delle ricette cambiate, cursore ed epoca,
// orologio corretto con l'ora del server e logico, rifiuti per ricetta. Nessun accesso diretto a rete o storage.
import * as U from './unione.js';
import { ricetta } from './ricette.js';

export const LIMITI = { corpo: 128 * 1024, ricettePerInvio: 40, futuro: 24 * 3600e3 };
const byte = (s) => new TextEncoder().encode(s).length;
const iso = (ms) => new Date(ms).toISOString();
export const STATO_INIZIALE = () => ({ epoca: null, cursore: 0, scarto: 0, maxVisto: 0, sporche: {}, conflitti: {}, ultima: null });

/** Tutte le date di una ricetta. */
export function timbri(r) {
  const t = [r.salvata, r.nomeIl, r.statoIl, r.cancellataIl, ...Object.values(r.eliminate ?? {})];
  for (const o of r.osservazioni ?? []) t.push(o.registrata, o.ripristinata);
  return t.filter(Boolean);
}

export class Sincronia {
  /** @param {{stato: object, salvaStato: Function, lista: () => any[], salvaLista: Function, invia: (corpo: string) => Promise<{status: number, testo: string}>, ora?: () => number}} o */
  constructor(o) { Object.assign(this, { ora: () => Date.now() }, o); this.stato = { ...STATO_INIZIALE(), ...(o.stato ?? {}) }; }
  salva() { this.salvaStato(this.stato); }

  /** Data per la prossima modifica: ora corretta con lo scarto dal server e successiva a ogni data vista. */
  orologio() {
    const t = Math.max(this.ora() + this.stato.scarto, this.stato.maxVisto + 1);
    this.stato.maxVisto = t; this.salva();
    return new Date(t);
  }
  /** Dopo una modifica locale: le ricette cambiate diventano da inviare. */
  segnaCambiate(prima, dopo) {
    const vecchie = new Map(prima.map((r) => [r.id, JSON.stringify(r)]));
    for (const r of dopo) if (vecchie.get(r.id) !== JSON.stringify(r)) this.stato.sporche[r.id] = (this.stato.sporche[r.id] ?? 0) + 1;
    this.salva();
  }
  daInviare() { return Object.keys(this.stato.sporche).length; }

  /** Pezzi da inviare: solo le ricette cambiate, ≤ 40 per pezzo e sotto il limite del corpo; una ricetta troppo grande si salta. */
  pezzi() {
    const lista = this.lista(), out = [];
    let cur = [], usati = 0;
    for (const id of Object.keys(this.stato.sporche)) {
      const r = lista.find((x) => x.id === id);
      if (!r) { delete this.stato.sporche[id]; continue; }
      const s = byte(JSON.stringify(r)) + 1;
      if (s > LIMITI.corpo - 1024) { delete this.stato.sporche[id]; this.stato.conflitti[id] = 'troppo grande'; continue; }
      if (cur.length && (cur.length >= LIMITI.ricettePerInvio || usati + s > LIMITI.corpo - 1024)) { out.push(cur); cur = []; usati = 0; }
      cur.push(r); usati += s;
    }
    if (cur.length) out.push(cur);
    return out.length ? out : [[]];
  }
  corpo(ricette) { return JSON.stringify({ epoca: this.stato.epoca, cursore: this.stato.cursore, ricette }); }

  /** Date oltre il limite del server (orologio avanti): spostate tutte della stessa quantità, l'ordine resta. */
  ristampa(id, oraServer) {
    const lim = oraServer + LIMITI.futuro, lista = this.lista();
    const r0 = lista.find((r) => r.id === id);
    if (!r0) return;
    const future = timbri(r0).map(Date.parse).filter((t) => t > lim);
    if (!future.length) return;
    this.stato.maxVisto = Math.max(0, ...lista.flatMap(timbri).map(Date.parse).filter((t) => t <= lim));
    const delta = this.orologio().getTime() - Math.min(...future);
    const f = (x) => (x && Date.parse(x) > lim ? iso(Date.parse(x) + delta) : x);
    const r = { ...r0, salvata: f(r0.salvata), nomeIl: f(r0.nomeIl), statoIl: f(r0.statoIl), cancellataIl: f(r0.cancellataIl),
      osservazioni: r0.osservazioni.map((o) => ({ ...o, registrata: f(o.registrata), ...(o.ripristinata ? { ripristinata: f(o.ripristinata) } : {}) })),
      eliminate: Object.fromEntries(Object.entries(r0.eliminate).map(([k, v]) => [k, f(v)])) };
    this.salvaLista(lista.map((x) => (x.id === id ? U.norm(r) : x)));
    for (const t of timbri(r)) this.stato.maxVisto = Math.max(this.stato.maxVisto, Date.parse(t));
  }

  /** Applica una risposta del server; restituisce {altro, ricomincia}. */
  applica(d, inviate) {
    this.stato.scarto = d.oraServer - this.ora();
    let ricomincia = false;
    if (d.ricomincia || d.epoca !== this.stato.epoca) {
      // primo accesso, altro database o database ripristinato: tutte le ricette locali vanno reinviate
      ricomincia = true;
      for (const r of this.lista()) this.stato.sporche[r.id] = (this.stato.sporche[r.id] ?? 0) + 1;
      this.stato.epoca = d.epoca;
    }
    const ricevute = (d.ricette ?? []).map(ricetta).filter(Boolean);
    if (ricevute.length) this.salvaLista(U.unisciListe(this.lista(), ricevute));
    for (const r of ricevute) for (const t of timbri(r)) this.stato.maxVisto = Math.max(this.stato.maxVisto, Date.parse(t));
    const rif = new Map((d.rifiutate ?? []).filter((x) => x.id != null).map((x) => [x.id, x.motivo]));
    for (const [id, n] of inviate) if (!rif.has(id)) { if (this.stato.sporche[id] === n && !ricomincia) delete this.stato.sporche[id]; delete this.stato.conflitti[id]; }
    for (const [id, motivo] of rif) {
      if (motivo === 'futuro') this.ristampa(id, d.oraServer);
      if (motivo === 'troppo grande' || motivo === 'non valida') { delete this.stato.sporche[id]; this.stato.conflitti[id] = motivo; }
    }
    this.stato.cursore = d.cursore;
    this.salva();
    return { altro: d.altro, ricomincia };
  }

  async chiedi(corpo) {
    const r = await this.invia(corpo);
    if (r.status === 401) { const e = new Error('Accesso scaduto: accedi di nuovo'); e.accesso = true; throw e; }
    let d = null; try { d = JSON.parse(r.testo); } catch {}
    if (r.status !== 200 || !d) { if (d?.oraServer) { this.stato.scarto = d.oraServer - this.ora(); this.salva(); } throw new Error('Sincronizzazione non riuscita (' + r.status + ')'); }
    return d;
  }
  async giro() {
    let ricomincia = false;
    for (const pezzo of this.pezzi()) {
      const inviate = pezzo.map((r) => [r.id, this.stato.sporche[r.id]]);
      let esito = this.applica(await this.chiedi(this.corpo(pezzo)), inviate);
      ricomincia ||= esito.ricomincia;
      while (esito.altro) { esito = this.applica(await this.chiedi(this.corpo([])), []); ricomincia ||= esito.ricomincia; }
      if (ricomincia) break;   // le ricette vanno reinviate: nuovo giro
    }
    return ricomincia;
  }
  /** Sincronizzazione completa: giri finché ci sono ricette rimandate e il loro numero scende (o si è ricominciato). */
  async sincronizza() {
    for (let k = 0; k < 20; k++) {
      const prima = this.daInviare();
      const ricomincia = await this.giro();
      if (!this.daInviare() || (!ricomincia && this.daInviare() >= prima)) break;
    }
    this.stato.ultima = this.ora(); this.salva();
    return { daInviare: this.daInviare(), conflitti: Object.keys(this.stato.conflitti).length };
  }
  /** Uscita o cancellazione dell'account: lo stato si azzera, le ricette locali restano. */
  azzera() { this.stato = STATO_INIZIALE(); this.salva(); }
}
