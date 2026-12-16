import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { sincronizza } from '../server/sync.js';
import { Sincronia } from '../app/sincronia.js';
import { salva, aggiungiOsservazione, eliminaOsservazione, eliminaRicetta, elenco } from '../app/ricette.js';
import { unisciListe } from '../app/unione.js';

const SCHEMA = readFileSync(new URL('../migrations/0001_iniziale.sql', import.meta.url), 'utf8');
const ING = (h) => ({ tipo: 'teglia', lievito: 'fresco', impasto: 1000, idratazione: 80, tAmbiente: 20, oreFrigo: h, tFrigo: 4, oreAmbiente: 5 });
const canon = (x) => JSON.stringify(x);

/** D1 di prova su SQLite: stessa interfaccia (prepare/bind/first/all/run, batch come transazione). */
function d1(db = new DatabaseSync(':memory:')) {
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name = 'ricette'").get()) db.exec(SCHEMA);
  const stmt = (sql) => ({ sql, args: [], bind(...a) { this.args = a; return this; },
    async first() { return db.prepare(sql).get(...this.args) ?? null; },
    async all() { return { results: db.prepare(sql).all(...this.args) }; },
    async run() { return { meta: { changes: Number(db.prepare(sql).run(...this.args).changes) } }; } });
  return { grezzo: db, prepare: stmt, async batch(l) {
    db.exec('BEGIN');
    try { const out = l.map((s) => (/RETURNING|^\s*SELECT/is.test(s.sql) ? { results: db.prepare(s.sql).all(...s.args) } : (db.prepare(s.sql).run(...s.args), { results: [] }))); db.exec('COMMIT'); return out; }
    catch (e) { db.exec('ROLLBACK'); throw e; }
  } };
}

/** Un telefono: lista e stato in memoria, orologio sfasato, rete verso il server di prova. */
function telefono(srv, { sfasamento = 0, perdi = () => false, hook = {} } = {}) {
  const t = { lista: [], stato: undefined };
  t.orologioReale = { ora: Date.UTC(2026, 10, 1) };
  t.sync = new Sincronia({
    stato: t.stato, salvaStato: (s) => { t.stato = structuredClone(s); }, lista: () => t.lista, salvaLista: (l) => { t.lista = l; },
    ora: () => t.orologioReale.ora + sfasamento,
    invia: async (corpo) => { const r = await sincronizza(srv.db, 'u1', corpo, t.orologioReale.ora, hook); if (perdi()) throw new Error('rete'); return { status: r.status, testo: r.corpo }; },
  });
  t.fai = (fn) => { const prima = t.lista; t.lista = fn(prima, t.sync.orologio()); t.sync.segnaCambiate(prima, t.lista); };
  t.passa = (ms) => { t.orologioReale.ora += ms; };
  return t;
}
const server = () => ({ db: d1() });
const vis = (t) => elenco(t.lista).map((r) => [r.nome, r.ingressi.oreFrigo, r.osservazioni.map((o) => o.note).sort()]);

test('sync: due telefoni convergono, con cancellazioni di osservazioni e ricette', async () => {
  const srv = server(), A = telefono(srv), B = telefono(srv);
  A.fai((l, ora) => salva(l, 'Sabato', ING(24), ora));
  const id = A.lista[0].id;
  A.fai((l, ora) => aggiungiOsservazione(l, id, { esito: 'giusto', note: 'a1' }, ora));
  await A.sync.sincronizza(); await B.sync.sincronizza();
  assert.deepEqual(vis(B), [['Sabato', 24, ['a1']]]);
  B.fai((l, ora) => aggiungiOsservazione(l, id, { esito: 'troppo', note: 'b1' }, ora));
  B.fai((l, ora) => eliminaOsservazione(l, id, l[0].osservazioni.find((o) => o.note === 'a1').id, ora));
  await B.sync.sincronizza(); await A.sync.sincronizza();
  assert.deepEqual(vis(A), [['Sabato', 24, ['b1']]]);
  A.fai((l, ora) => eliminaRicetta(l, id, ora));
  await A.sync.sincronizza(); await B.sync.sincronizza();
  assert.deepEqual(vis(B), []);
  assert.equal(canon(A.lista), canon(B.lista));
});

test('sync: al primo accesso si inviano le ricette già salvate; un secondo telefono le riceve', async () => {
  const srv = server(), A = telefono(srv), B = telefono(srv);
  for (const [n, h] of [['P', 24], ['Q', 36], ['R', 48]]) A.fai((l, ora) => salva(l, n, ING(h), ora));
  A.sync.azzera();   // come prima dell'accesso: nulla segnato da inviare
  await A.sync.sincronizza(); await B.sync.sincronizza();
  assert.equal(elenco(B.lista).length, 3);
  assert.equal(A.sync.daInviare(), 0);
});

test('sync: tre riletture fallite non perdono l\'osservazione (riprova)', async () => {
  const srv = server(), hook = {};
  const A = telefono(srv, { hook }), B = telefono(srv);
  A.fai((l, ora) => salva(l, 'Sabato', ING(24), ora));
  const id = A.lista[0].id;
  await A.sync.sincronizza(); await B.sync.sincronizza();
  A.fai((l, ora) => aggiungiOsservazione(l, id, { esito: 'giusto', note: 'vittima' }, ora));
  let n = 0;
  hook.primaDelBatch = async () => { if (n < 3) { n++; B.fai((l, ora) => aggiungiOsservazione(l, id, { esito: 'giusto', note: 'b' + n }, ora)); await B.sync.sincronizza(); } };
  await A.sync.sincronizza();
  hook.primaDelBatch = null;
  await A.sync.sincronizza(); await B.sync.sincronizza();
  assert.deepEqual(vis(B), [['Sabato', 24, ['b1', 'b2', 'b3', 'vittima']]]);
  assert.equal(canon(A.lista), canon(B.lista));
});

test('sync: database ripristinato (cursore oltre la versione): il telefono reinvia e nulla si perde', async () => {
  const srv = server(), A = telefono(srv);
  A.fai((l, ora) => salva(l, 'Prima', ING(24), ora));
  await A.sync.sincronizza();
  const copia = srv.db.grezzo.serialize?.();
  const backup = new DatabaseSync(':memory:'); backup.exec(SCHEMA);
  for (const t of ['utenti', 'ricette', 'meta']) for (const x of srv.db.grezzo.prepare('SELECT * FROM ' + t).all()) backup.prepare('INSERT INTO ' + t + ' VALUES (' + Object.keys(x).map(() => '?').join(',') + ')').run(...Object.values(x));
  A.fai((l, ora) => salva(l, 'Dopo', ING(36), ora));
  await A.sync.sincronizza();
  srv.db = d1(backup);   // ripristino: stessa epoca, versione indietro
  await A.sync.sincronizza();
  const B = telefono(srv); await B.sync.sincronizza();
  assert.deepEqual(elenco(B.lista).map((r) => r.nome).sort(), ['Dopo', 'Prima']);
});

test('sync: telefono 25 h avanti, rifiutato una volta, poi le date si correggono e convergono', async () => {
  const srv = server(), A = telefono(srv), B = telefono(srv, { sfasamento: 25 * 3600e3 });
  A.fai((l, ora) => salva(l, 'Di A', ING(24), ora)); await A.sync.sincronizza();
  B.fai((l, ora) => salva(l, 'Di B', ING(36), ora));
  const id = B.lista[0].id;
  B.fai((l, ora) => aggiungiOsservazione(l, id, { esito: 'giusto', note: 'dopo' }, ora));
  await B.sync.sincronizza(); await B.sync.sincronizza(); await A.sync.sincronizza();
  assert.deepEqual(vis(A).sort(), [['Di A', 24, []], ['Di B', 36, ['dopo']]]);
  assert.equal(canon(A.lista), canon(B.lista));
});

test('sync: ricetta oltre il limite del server dopo l\'unione: conflitto, le altre passano', async () => {
  const srv = server(), A = telefono(srv), B = telefono(srv), C = telefono(srv);
  A.fai((l, ora) => salva(l, 'Grande', ING(24), ora)); const id = A.lista[0].id;
  await A.sync.sincronizza(); await B.sync.sincronizza(); await C.sync.sincronizza();
  for (const T of [A, B, C]) for (let j = 0; j < 200; j++) { try { T.fai((l, ora) => aggiungiOsservazione(l, id, { esito: 'giusto', note: '漢'.repeat(300) }, ora)); } catch { break; } }
  await A.sync.sincronizza(); await B.sync.sincronizza();
  C.fai((l, ora) => salva(l, 'Altra', ING(36), ora));
  await C.sync.sincronizza();
  assert.ok(C.sync.stato.conflitti[id], 'conflitto segnato');
  assert.equal(C.sync.daInviare(), 0);
  const D = telefono(srv); await D.sync.sincronizza();
  assert.ok(elenco(D.lista).some((r) => r.nome === 'Altra'));
});

test('sync: 100 simulazioni con orologi sfasati e risposte perse convergono', async () => {
  let a = 7; const rnd = () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; };
  for (let s = 0; s < 100; s++) {
    const srv = server();
    const T = [0, 1, 2].map(() => telefono(srv, { sfasamento: Math.round((rnd() * 2 - 1) * 20 * 3600e3), perdi: () => rnd() < 0.15 }));
    for (let k = 0; k < 30; k++) {
      const t = T[Math.floor(rnd() * 3)]; for (const x of T) x.passa(60000);
      const v = elenco(t.lista), r = v.length ? v[Math.floor(rnd() * v.length)] : null, x = rnd();
      try {
        if (x < 0.25) t.fai((l, ora) => salva(l, ['A', 'B', 'C'][Math.floor(rnd() * 3)], ING(24 + Math.floor(rnd() * 3) * 12), ora));
        else if (x < 0.5 && r) t.fai((l, ora) => aggiungiOsservazione(l, r.id, { esito: 'giusto', note: 'n' + s + '-' + k }, ora));
        else if (x < 0.58 && r && r.osservazioni.length) t.fai((l, ora) => eliminaOsservazione(l, r.id, r.osservazioni[0].id, ora));
        else if (x < 0.64 && r) t.fai((l, ora) => eliminaRicetta(l, r.id, ora));
        else await t.sync.sincronizza();
      } catch (e) { if (e.message !== 'rete') throw e; }
    }
    for (const t of T) t.sync.invia = ((orig) => orig)(t.sync.invia);
    for (let g = 0; g < 3; g++) for (const t of T) { const p = t.sync.invia; t.sync.invia = async (c) => { const r = await sincronizza(srv.db, 'u1', c, t.orologioReale.ora); return { status: r.status, testo: r.corpo }; }; await t.sync.sincronizza(); t.sync.invia = p; }
    const S = (await srv.db.prepare('SELECT dati FROM ricette ORDER BY id').all()).results.map((x) => JSON.parse(x.dati));
    for (const t of T) assert.equal(canon(unisciListe([], t.lista)), canon(unisciListe([], S)), 'simulazione ' + s);
  }
});

test('C10: i W delle due farine passano dal server e arrivano uguali sul secondo telefono', async () => {
  const srv = server(), A = telefono(srv), B = telefono(srv);
  A.fai((l, ora) => salva(l, 'Farine', { ...ING(24), w1: 240, w2: 400 }, ora));
  A.fai((l, ora) => salva(l, 'Senza', ING(12), ora));
  await A.sync.sincronizza(); await B.sync.sincronizza();
  const b = Object.fromEntries(elenco(B.lista).map((r) => [r.nome, r.ingressi]));
  assert.deepEqual([b.Farine.w1, b.Farine.w2], [240, 400]);
  assert.ok(!('w1' in b.Senza));
  assert.deepEqual(canon(unisciListe(A.lista, [])), canon(unisciListe(B.lista, [])));
});

test('C16 punto 7: la puntata passa dalla sincronizzazione', async () => {
  const srv = server(), A = telefono(srv), B = telefono(srv);
  const p = { ore: 1.5, pieghe: 3, intervallo: 25 };
  A.fai((l, ora) => salva(l, 'Puntata', { ...ING(24), puntata: p }, ora));
  await A.sync.sincronizza(); await B.sync.sincronizza();
  assert.equal(elenco(B.lista).length, 1);
  assert.deepEqual(elenco(B.lista)[0].ingressi.puntata, p);
});
