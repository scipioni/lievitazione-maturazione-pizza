// P-012: server della sincronizzazione su un D1 simulato (node:sqlite). Stesso SQL previsto per D1.
import { DatabaseSync } from 'node:sqlite';
import { unisciRicetta, norm } from './unione.js';

export const LIMITI = { corpo: 256 * 1024, ricettePerInvio: 40, pagina: 256 * 1024, riga: 64 * 1024, futuro: 24 * 3600e3 };

/** D1 simulato: prepare/bind/first/all/run, batch come transazione; conta le query per invocazione. */
export function d1(path = ':memory:') {
  const db = new DatabaseSync(path);
  db.exec(`CREATE TABLE utenti (sub TEXT PRIMARY KEY, versione INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE ricette (sub TEXT NOT NULL, id TEXT NOT NULL, dati TEXT NOT NULL, versione INTEGER NOT NULL, PRIMARY KEY (sub, id));
    CREATE INDEX ricette_versione ON ricette (sub, versione);`);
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
  if (typeof o.id !== 'string' || !o.id) throw new Error('ricetta senza id');
  return norm(o);
}

/** Fase 1: lettura delle righe toccate. */
export function fase1(db, sub, corpo, ora) {
  if (corpo.length > LIMITI.corpo) return { errore: 413 };
  let dati;
  try { dati = JSON.parse(corpo); } catch { return { errore: 400 }; }
  let ricette;
  try { ricette = (dati.ricette ?? []).map((r) => ingresso(r, ora)); } catch (e) { return { errore: 400, motivo: e.message }; }
  if (ricette.length > LIMITI.ricettePerInvio) return { errore: 413 };
  const ids = ricette.map((r) => r.id);
  const lette = ids.length ? db.prepare('SELECT id, dati, versione FROM ricette WHERE sub = ? AND id IN (SELECT value FROM json_each(?))').bind(sub, JSON.stringify(ids)).all().results : [];
  return { cursore: Number(dati.cursore) || 0, ricette, lette };
}

/** Fase 2: unione, scrittura condizionata (rilettura e nuova unione se cambiata), pagina di risposta. */
export function fase2(db, sub, f1, ora) {
  if (f1.errore) return f1;
  db.prepare('INSERT INTO utenti (sub) VALUES (?) ON CONFLICT DO NOTHING').bind(sub).run();
  let daScrivere = f1.ricette, lette = f1.lette, riletture = 0;
  for (let giro = 0; giro < 3 && daScrivere.length; giro++) {
    const perId = new Map(lette.map((x) => [x.id, x]));
    const istruzioni = [], ids = [];
    for (const r of daScrivere) {
      const es = perId.get(r.id);
      const unita = unisciRicetta(es ? JSON.parse(es.dati) : null, r);
      const testo = JSON.stringify(unita);
      if (es && testo === es.dati) continue;
      if (testo.length > LIMITI.riga) return { errore: 413, motivo: 'ricetta troppo grande' };
      ids.push(r.id);
      istruzioni.push(db.prepare('UPDATE utenti SET versione = versione + 1 WHERE sub = ?').bind(sub));
      istruzioni.push(db.prepare(`INSERT INTO ricette (sub, id, dati, versione) VALUES (?, ?, ?, (SELECT versione FROM utenti WHERE sub = ?))
        ON CONFLICT (sub, id) DO UPDATE SET dati = excluded.dati, versione = excluded.versione WHERE ricette.versione = ?`)
        .bind(sub, r.id, testo, sub, es ? es.versione : -1));
    }
    if (!istruzioni.length) break;
    const esiti = db.batch(istruzioni);
    const falliti = ids.filter((_, k) => esiti[2 * k + 1].meta.changes === 0);
    if (!falliti.length) break;
    riletture++;
    daScrivere = daScrivere.filter((r) => falliti.includes(r.id));
    lette = db.prepare('SELECT id, dati, versione FROM ricette WHERE sub = ? AND id IN (SELECT value FROM json_each(?))').bind(sub, JSON.stringify(falliti)).all().results;
  }
  const righe = db.prepare('SELECT id, dati, versione FROM ricette WHERE sub = ? AND versione > ? ORDER BY versione LIMIT 100').bind(sub, f1.cursore).all().results;
  const pagina = []; let byte = 0, cursore = f1.cursore;
  for (const x of righe) { if (byte + x.dati.length > LIMITI.pagina && pagina.length) break; pagina.push(x.dati); byte += x.dati.length; cursore = x.versione; }
  return { corpo: '{"oraServer":' + ora + ',"cursore":' + cursore + ',"altro":' + (pagina.length < righe.length || righe.length === 100) + ',"ricette":[' + pagina.join(',') + ']}', riletture };
}

export function sincronizza(db, sub, corpo, ora) { return fase2(db, sub, fase1(db, sub, corpo, ora), ora); }
export function tutte(db, sub) { return db.grezzo.prepare('SELECT dati FROM ricette WHERE sub = ? ORDER BY id').all(sub).map((x) => JSON.parse(x.dati)); }
