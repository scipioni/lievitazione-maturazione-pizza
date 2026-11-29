// P-012: server della sincronizzazione su un D1 simulato (node:sqlite). Stesso SQL previsto per D1.
import { DatabaseSync } from 'node:sqlite';
import { unisciRicetta, norm } from './unione.js';

export const LIMITI = { corpo: 128 * 1024, ricettePerInvio: 40, pagina: 128 * 1024, riga: 64 * 1024, ricettaLocale: 30 * 1024, budget: 256 * 1024, futuro: 24 * 3600e3, id: 64 };
const byte = (s) => new TextEncoder().encode(s).length;
/** Epoca del database: casuale alla creazione, salvata in una riga di metadati; cambia con un database nuovo o ripristinato. */
function epoca(db) {
  db.prepare('INSERT INTO meta (chiave, valore) VALUES (\'epoca\', ?) ON CONFLICT DO NOTHING').bind(crypto.randomUUID()).run();
  return db.prepare('SELECT valore FROM meta WHERE chiave = \'epoca\'').first().valore;
}

/** D1 simulato: prepare/bind/first/all/run, batch come transazione; conta le query per invocazione. */
export function d1(path = ':memory:') {
  const db = new DatabaseSync(path);
  db.exec(`CREATE TABLE utenti (sub TEXT PRIMARY KEY, versione INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE ricette (sub TEXT NOT NULL, id TEXT NOT NULL, dati TEXT NOT NULL, versione INTEGER NOT NULL, PRIMARY KEY (sub, id));
    CREATE INDEX ricette_versione ON ricette (sub, versione);
    CREATE TABLE meta (chiave TEXT PRIMARY KEY, valore TEXT NOT NULL);`);
  const c = { query: 0, maxParametri: 0, maxIstruzione: 0 };
  const stmt = (sql) => ({ sql, args: [], bind(...a) { this.args = a; c.maxParametri = Math.max(c.maxParametri, a.length); c.maxIstruzione = Math.max(c.maxIstruzione, sql.length); return this; },
    first() { c.query++; return db.prepare(sql).get(...this.args) ?? null; },
    all() { c.query++; return { results: db.prepare(sql).all(...this.args) }; },
    run() { c.query++; return { meta: { changes: Number(db.prepare(sql).run(...this.args).changes) } }; } });
  return {
    contatori: c, grezzo: db,
    prepare: stmt,
    batch(lista) {
      c.query++;
      db.exec('BEGIN');
      try {
        const out = lista.map((s) => (/^\s*(SELECT|.*RETURNING)/is.test(s.sql) ? { results: db.prepare(s.sql).all(...s.args) } : { meta: { changes: Number(db.prepare(s.sql).run(...s.args).changes) } }));
        db.exec('COMMIT');
        return out;
      } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  };
}

const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/;
function utc(x, ora) {
  if (x == null || x === '') return x;
  if (typeof x !== 'string' || !ISO.test(x)) throw new Error('data non valida: ' + x);
  const t = Date.parse(x);
  if (t > ora + LIMITI.futuro) throw new Error('data nel futuro: controlla l\'orologio del telefono');
  return new Date(t).toISOString();
}
/** Normalizza le date in UTC e valida la ricetta. */
export function ingresso(r, ora) {
  const u = (x) => utc(x, ora);
  const o = { ...r, salvata: u(r.salvata), nomeIl: u(r.nomeIl), statoIl: u(r.statoIl), cancellataIl: r.cancellataIl == null ? null : u(r.cancellataIl),
    osservazioni: (r.osservazioni ?? []).map((s) => ({ ...s, registrata: u(s.registrata), ...(s.ripristinata ? { ripristinata: u(s.ripristinata) } : {}) })),
    eliminate: Object.fromEntries(Object.entries(r.eliminate ?? {}).map(([k, v]) => [k, u(v)])) };
  if (typeof o.id !== 'string' || !o.id || o.id.length > LIMITI.id) throw new Error('id non valido');
  if (typeof o.nome !== 'string' || !o.nome || o.nome.length > 40) throw new Error('nome non valido');
  return norm(o);
}

/** Fase 1: lettura delle righe toccate; una ricetta non valida si rifiuta da sola, con il motivo. */
export function fase1(db, sub, corpo, ora) {
  if (byte(corpo) > LIMITI.corpo) return { errore: 413, oraServer: ora };
  let dati;
  try { dati = JSON.parse(corpo); } catch { return { errore: 400, oraServer: ora }; }
  if (!Array.isArray(dati.ricette ?? []) || (dati.ricette ?? []).length > LIMITI.ricettePerInvio) return { errore: 413, oraServer: ora };
  const ricette = [], rifiutate = [];
  for (const r of dati.ricette ?? []) {
    try { ricette.push(ingresso(r, ora)); } catch (e) {
      const id = typeof r?.id === 'string' && r.id.length <= LIMITI.id ? r.id : null;   // niente eco di id lunghi
      rifiutate.push({ id, motivo: /futuro/.test(e.message) ? 'futuro' : 'non valida' });
    }
  }
  const ids = ricette.map((r) => r.id);
  const lette = ids.length ? db.prepare('SELECT id, dati, versione FROM ricette WHERE sub = ? AND id IN (SELECT value FROM json_each(?))').bind(sub, JSON.stringify(ids)).all().results : [];
  return { cursoreChiesto: Number(dati.cursore) || 0, epocaChiesta: dati.epoca, ricette, lette, rifiutate, primaDelBatch: null };
}

/** Fase 2: unione, scrittura condizionata (rilettura e nuova unione se cambiata), pagina di risposta. */
export function fase2(db, sub, f1, ora) {
  if (f1.errore) return { ...f1, corpo: JSON.stringify({ oraServer: ora, errore: f1.errore }) };
  const rifiutate = [...f1.rifiutate];
  db.prepare('INSERT INTO utenti (sub) VALUES (?) ON CONFLICT DO NOTHING').bind(sub).run();
  const ep = epoca(db);
  const cursore0 = f1.epocaChiesta === ep ? f1.cursoreChiesto : 0;   // altro database: si riparte da capo
  // budget di unione: byte letti (ricette inviate e righe esistenti); oltre, la ricetta torna «riprova»
  let spesi = 0;
  const perIdLette = new Map(f1.lette.map((x) => [x.id, x]));
  const entro = [];
  for (const r of f1.ricette) {
    const costo = byte(JSON.stringify(r)) + byte(perIdLette.get(r.id)?.dati ?? '');
    if (entro.length && spesi + costo > LIMITI.budget) rifiutate.push({ id: r.id, motivo: 'riprova' });
    else { entro.push(r); spesi += costo; }
  }
  let daScrivere = entro, lette = f1.lette, riletture = 0;
  for (let giro = 0; giro < 3 && daScrivere.length; giro++) {
    const perId = new Map(lette.map((x) => [x.id, x]));
    const istruzioni = [], ids = [];
    for (const r of daScrivere) {
      const es = perId.get(r.id);
      const unita = unisciRicetta(es ? JSON.parse(es.dati) : null, r);
      const testo = JSON.stringify(unita);
      if (es && testo === es.dati) continue;
      if (byte(testo) > LIMITI.riga) { rifiutate.push({ id: r.id, motivo: 'troppo grande' }); continue; }
      ids.push(r.id);
      istruzioni.push(db.prepare('UPDATE utenti SET versione = versione + 1 WHERE sub = ?').bind(sub));
      istruzioni.push(db.prepare(`INSERT INTO ricette (sub, id, dati, versione) VALUES (?, ?, ?, (SELECT versione FROM utenti WHERE sub = ?))
        ON CONFLICT (sub, id) DO UPDATE SET dati = excluded.dati, versione = excluded.versione WHERE ricette.versione = ?
        RETURNING id`)
        .bind(sub, r.id, testo, sub, es ? es.versione : -1));
    }
    if (!istruzioni.length) { daScrivere = []; break; }
    f1.primaDelBatch?.(giro);   // solo per la prova: scrittura concorrente iniettata
    const esiti = db.batch(istruzioni);
    // RETURNING id: nessuna riga restituita = la versione letta è cambiata nel frattempo
    const falliti = ids.filter((_, k) => esiti[2 * k + 1].results.length === 0);
    if (!falliti.length) { daScrivere = []; break; }
    riletture++;
    daScrivere = daScrivere.filter((r) => falliti.includes(r.id));
    if (giro === 2) break;
    lette = db.prepare('SELECT id, dati, versione FROM ricette WHERE sub = ? AND id IN (SELECT value FROM json_each(?))').bind(sub, JSON.stringify(falliti)).all().results;
  }
  // dopo 3 riletture fallite: niente «ok» silenzioso, la ricetta si rifiuta e il telefono la reinvia
  for (const r of daScrivere) rifiutate.push({ id: r.id, motivo: 'riprova' });
  const righe = db.prepare('SELECT id, dati, versione FROM ricette WHERE sub = ? AND versione > ? ORDER BY versione LIMIT 100').bind(sub, cursore0).all().results;
  const testa = (cur, altro) => '{"oraServer":' + ora + ',"epoca":"' + ep + '","cursore":' + cur + ',"altro":' + altro + ',"rifiutate":' + JSON.stringify(rifiutate) + ',"ricette":[';
  const pagina = []; let usati = byte(testa(Number.MAX_SAFE_INTEGER, false)) + 2, cursore = cursore0;
  for (const x of righe) { const b = byte(x.dati) + 1; if (usati + b > LIMITI.pagina && pagina.length) break; pagina.push(x.dati); usati += b; cursore = x.versione; }
  return { corpo: testa(cursore, pagina.length < righe.length || righe.length === 100) + pagina.join(',') + ']}', riletture };
}

export function sincronizza(db, sub, corpo, ora) { return fase2(db, sub, fase1(db, sub, corpo, ora), ora); }
export function tutte(db, sub) { return db.grezzo.prepare('SELECT dati FROM ricette WHERE sub = ? ORDER BY id').all(sub).map((x) => JSON.parse(x.dati)); }
