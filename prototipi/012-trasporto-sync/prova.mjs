// P-012: esegue i 7 punti del criterio. node prova.mjs
import { performance } from 'node:perf_hooks';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as U from './unione.js';
import { d1, fase1, fase2, LIMITI, tutte, ingresso } from './server.js';
import { Telefono } from './telefono.js';

const QUI = dirname(fileURLToPath(import.meta.url));
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = mulberry32(12);
const scegli = (xs) => xs[Math.floor(rnd() * xs.length)];
const canon = (x) => JSON.stringify(x);
const T0 = Date.UTC(2026, 10, 1);
const ING = [24, 36, 48, 72].map((h) => ({ tipo: 'teglia', lievito: 'fresco', impasto: 1000, idratazione: 80, tAmbiente: 20, oreFrigo: h, tFrigo: 4, oreAmbiente: 5 }));
const NOMI = ['Sabato', 'Teglia', 'Tonda', 'Prova', 'Nuova'];
const esiti = [];
const punto = (n, ok, info) => { esiti.push(ok); console.log((ok ? '✔ ' : '✖ ') + n + '  [' + info + ']'); };

// server con misure per invocazione
const misure = { maxCorpo: 0, maxRisposta: 0, maxQuery: 0, maxParametri: 0, maxRiga: 0, riletture: 0, errori: 0 };
const B8 = (s) => Buffer.byteLength(s);
const tempoDb = { ms: 0 };
function nuovoServer(sub = 'u1') {
  const db = d1();
  // tempo passato nel database: su Workers è attesa di I/O verso D1, non CPU del Worker
  const prep = db.prepare.bind(db), bat = db.batch.bind(db);
  const cron = (fn) => (...a) => { const s0 = performance.now(); try { return fn(...a); } finally { tempoDb.ms += performance.now() - s0; } };
  db.prepare = (sql) => { const s = prep(sql); for (const m of ['first', 'all', 'run']) s[m] = cron(s[m].bind(s)); return s; };
  db.batch = cron(bat);
  const misura = (fn) => { db.contatori.query = 0; const r = fn(); misure.maxQuery = Math.max(misure.maxQuery, db.contatori.query); misure.maxParametri = Math.max(misure.maxParametri, db.contatori.maxParametri); return r; };
  return {
    db,
    f1: (corpo, t) => { misure.maxCorpo = Math.max(misure.maxCorpo, Buffer.byteLength(corpo)); db.contatori.query = 0; const r = fase1(db, sub, corpo, t); r._q = db.contatori.query; return r; },
    f2: (f, t) => { const q0 = f._q ?? 0; db.contatori.query = 0; const r = fase2(db, sub, f, t); misure.maxQuery = Math.max(misure.maxQuery, q0 + db.contatori.query); misure.maxParametri = Math.max(misure.maxParametri, db.contatori.maxParametri); misure.riletture += r.riletture ?? 0; if (r.errore) misure.errori++; if (r.corpo) misure.maxRisposta = Math.max(misure.maxRisposta, B8(r.corpo)); return r; },
    sincronizza(corpo, t) { return this.f2(this.f1(corpo, t), t); },
    tutte: () => tutte(db, sub),
  };
}
const maxRiga = (srv) => Math.max(0, ...srv.db.grezzo.prepare('SELECT dati FROM ricette').all().map((x) => B8(x.dati)));

// 1. simulazioni
let nonConv = 0, perse = 0, eccezioni = '';
for (let s = 0; s < 300; s++) {
  const srv = nuovoServer();
  const T = [0, 1, 2].map((k) => new Telefono('t' + k + 's' + s, Math.round((rnd() * 2 - 1) * 24 * 3600e3)));
  let t = T0;
  const aggiunte = new Map(), ossCancellate = new Set(), ricCancellate = new Set();
  try {
    for (let k = 0; k < 60; k++) {
      t += 1000 * (1 + Math.floor(rnd() * 600));
      const tel = scegli(T), x = rnd(), vis = U.visibili(tel.lista), r = vis.length ? scegli(vis) : null;
      if (x < 0.18) tel.salva(t, scegli(NOMI), scegli(ING), { lievito: 1 });
      else if (x < 0.40 && r) { const oid = 'o' + s + '-' + k; tel.aggiungi(t, r.id, { id: oid, voto: 3 }); aggiunte.set(oid, r.id); }
      else if (x < 0.46 && r && r.osservazioni.length) { const o = scegli(r.osservazioni); tel.eliminaOss(t, r.id, o.id); ossCancellate.add(o.id); }
      else if (x < 0.51 && r) { tel.elimina(t, r.id); ricCancellate.add(r.id); }
      else if (x < 0.56 && r) tel.rinomina(t, r.id, scegli(NOMI));
      else if (x < 0.64) tel.sincronizza(srv, t, { perdiRisposta: true });
      else if (x < 0.74) {
        // richieste concorrenti: fase 1 di un telefono, sincronizzazione completa di un altro, poi fase 2 del primo
        const a = tel, b = scegli(T.filter((y) => y !== a));
        const pezzo = a.pezzi()[0], inviate = pezzo.map((q) => [q.id, a.sporche.get(q.id)]);
        const f = srv.f1(a.corpo(pezzo), t);
        b.sincronizza(srv, t);
        const ris = srv.f2(f, t);
        let altro = a.applica(ris.corpo, t, inviate);
        while (altro) { const p = srv.sincronizza(a.corpo([]), t); altro = a.applica(p.corpo, t, []); }
      } else tel.sincronizza(srv, t);
    }
    for (let g = 0; g < 2; g++) for (const tel of T) { t += 1000; tel.sincronizza(srv, t); }
    const S = canon(U.unisciListe([], srv.tutte()));
    if (!T.every((tel) => canon(tel.lista) === S)) nonConv++;
    const vis = new Map(U.visibili(srv.tutte()).map((r) => [r.id, new Set(r.osservazioni.map((o) => o.id))]));
    for (const [oid, rid] of aggiunte) if (!ossCancellate.has(oid) && !ricCancellate.has(rid) && !vis.get(rid)?.has(oid)) perse++;
    misure.maxRiga = Math.max(misure.maxRiga, maxRiga(srv));
  } catch (e) { nonConv++; if (!eccezioni) eccezioni = e.message; }
}
punto('1 convergenza senza perdite', nonConv === 0 && perse === 0, nonConv + ' simulazioni non convergenti su 300, ' + perse + ' osservazioni perse' + (eccezioni ? ' — ' + eccezioni : '') + ', riletture ' + misure.riletture);

// 2. causalità con orologi sbagliati
function causalita(correggi) {
  const srv = nuovoServer();
  const A = new Telefono('A', 20 * 3600e3, { correggi }), B = new Telefono('B', 0, { correggi });
  let t = T0;
  const id = A.salva(t, 'Sabato', ING[0], { lievito: 1 }); A.sincronizza(srv, t += 1000); B.sincronizza(srv, t += 1000);
  A.salva(t += 1000, 'Sabato', ING[1], { lievito: 1 }); A.sincronizza(srv, t += 1000);
  B.sincronizza(srv, t += 1000); B.salva(t += 60000, 'Sabato', ING[3], { lievito: 1 }); B.sincronizza(srv, t += 1000); A.sincronizza(srv, t += 1000);
  return U.visibili(srv.tutte()).find((r) => r.id === id).ingressi.oreFrigo;
}
function causalitaSoloScarto() {   // controllo: solo la correzione con l'ora del server, senza orologio logico
  const srv = nuovoServer();
  const A = new Telefono('A', 20 * 3600e3), B = new Telefono('B', 0); A.logico = false; B.logico = false;
  let t = T0;
  const id = A.salva(t, 'Sabato', ING[0], { lievito: 1 }); A.sincronizza(srv, t += 1000); B.sincronizza(srv, t += 1000);
  A.salva(t += 1000, 'Sabato', ING[1], { lievito: 1 }); A.sincronizza(srv, t += 1000);
  B.sincronizza(srv, t += 1000); B.salva(t += 60000, 'Sabato', ING[3], { lievito: 1 }); B.sincronizza(srv, t += 1000);
  return U.visibili(srv.tutte()).find((r) => r.id === id).ingressi.oreFrigo;
}
function avanti25() {   // telefono 25 h avanti: rifiutato una volta, poi ricalcola le date e si allinea
  const srv = nuovoServer(); const A = new Telefono('A', 0), B = new Telefono('B', 25 * 3600e3); let t = T0;
  A.salva(t, 'Di A', ING[0], { lievito: 1 }); A.sincronizza(srv, t += 1000);
  B.salva(t += 1000, 'Di B', ING[1], { lievito: 1 });
  for (let k = 0; k < 3; k++) { try { B.sincronizza(srv, t += 1000); } catch {} }
  A.sincronizza(srv, t += 1000);
  return U.visibili(srv.tutte()).length === 2 && canon(A.lista) === canon(B.lista) && B.rifiuti.includes('futuro');
}
function ristampaOrdine() {   // telefono 25 h avanti: cancella, fa rivivere, aggiunge; dopo il ricalcolo l'osservazione resta
  const srv = nuovoServer(); const B = new Telefono('B', 25 * 3600e3); let t = T0;
  const id = B.salva(t, 'R', ING[0], { lievito: 1 }); B.elimina(t += 1000, id); B.salva(t += 1000, 'R', ING[1], { lievito: 1 }); B.aggiungi(t += 1000, id, { id: 'dopo' });
  for (let k = 0; k < 3; k++) { try { B.sincronizza(srv, t += 1000); } catch {} }
  return U.visibili(srv.tutte())[0]?.osservazioni.some((o) => o.id === 'dopo') && U.visibili(B.lista)[0]?.osservazioni.some((o) => o.id === 'dopo');
}
const c1 = causalita(true), c0 = causalita(false), cs = causalitaSoloScarto(), c25 = avanti25() && ristampaOrdine();
punto('2 causalità con orologio 20 h avanti', c1 === 72 && c0 !== 72, 'con correzione vince ' + (c1 === 72 ? 'B' : 'A') + '; controllo negativo senza correzione vince ' + (c0 === 72 ? 'B (non fallisce!)' : 'A') + '; solo correzione senza orologio logico vince ' + (cs === 72 ? 'B' : 'A') + ' (l\'orologio logico è necessario); telefono 25 h avanti ' + (c25 ? 'si riallinea' : 'BLOCCATO'));

// 3. carico iniziale
{
  const srv = nuovoServer('grande');
  const A = new Telefono('G', 0); let t = T0;
  for (let k = 0; k < 200; k++) {
    const id = A.salva(t += 1000, 'Ricetta ' + k, ING[k % 4], { lievito: 1 });
    for (let j = 0; j < (k % 3 === 0 ? 8 : 20); j++) A.aggiungi(t += 1000, id, { id: 'g' + k + '-' + j, data: new Date(t).toISOString(), esito: 'giusto', voto: 4, lievitoTipo: 'fresco', lievitoGrammi: 2.5, scartoOre: -1, tReale: 21, farina: 'f'.repeat(60), note: (k % 3 === 0 ? '漢' : k % 3 === 1 ? 'è' : 'n').repeat(500) });
    if (k % 10 < 3) A.elimina(t += 1000, id);
  }
  A.sincronizza(srv, t += 1000);
  const B = new Telefono('H', 0); B.sincronizza(srv, t += 1000);
  const ok0 = canon(U.unisciListe([], srv.tutte())) === canon(A.lista) && canon(B.lista) === canon(A.lista);
  // ricetta che supera 64 KB dopo l'unione: rifiutata da sola, le altre passano
  const C = new Telefono('C', 0), D = new Telefono('D', 0);
  const gid = C.salva(t += 1000, 'Grande', ING[0], { lievito: 1 }); C.sincronizza(srv, t += 1000); D.sincronizza(srv, t += 1000);
  // tre telefoni riempiono la stessa ricetta fino al tetto locale: l'unione supera il limite della riga
  const E = new Telefono('E', 0); E.sincronizza(srv, t += 1000);
  for (const tel of [C, D, E]) for (let j = 0; j < 200; j++) { try { tel.aggiungi(t += 1000, gid, { id: tel.nome + 'g' + j, note: '漢'.repeat(300) }); } catch { break; } }
  E.sincronizza(srv, t += 1000);
  C.sincronizza(srv, t += 1000);
  D.salva(t += 1000, 'Altra', ING[1], { lievito: 1 });
  let bloccato = false; try { D.sincronizza(srv, t += 1000); } catch { bloccato = true; }
  let piena = false; try { C.aggiungi(t += 1000, gid, { id: 'oltre', note: '漢'.repeat(300) }); } catch (e) { piena = e.message === 'ricetta piena'; }
  const eOk = !bloccato && piena && U.visibili(srv.tutte()).some((r) => r.nome === 'Altra') && D.rifiuti.includes('troppo grande') && D.conflitti.has(gid) && !D.sporche.has(gid);
  const ok = ok0 && eOk;
  misure.maxRiga = Math.max(misure.maxRiga, maxRiga(srv));
  const lim = misure.maxCorpo <= LIMITI.corpo && misure.maxRisposta <= LIMITI.pagina && misure.maxQuery <= 10 && misure.maxParametri <= 100 && misure.maxRiga <= LIMITI.riga;
  punto('3 limiti (byte, note con accenti e caratteri cinesi)', ok && lim && misure.errori === 0, 'carico iniziale ' + (ok0 ? 'completo' : 'INCOMPLETO') + ', ricetta troppo grande ' + (eOk ? 'rifiutata da sola' : 'BLOCCA') + ' in ' + A.richieste + ' richieste (secondo telefono ' + B.richieste + '); corpo max ' + misure.maxCorpo + ' byte, risposta max ' + misure.maxRisposta + ' byte, query max ' + misure.maxQuery + ', parametri max ' + misure.maxParametri + ', riga max ' + (misure.maxRiga / 1024).toFixed(1) + ' KB, errori ' + misure.errori);
}

// 4. interruzioni e concorrenza
let s4a, s4b;
{
  const srv = nuovoServer(); const A = new Telefono('A', 0); let t = T0;
  const id = A.salva(t, 'Sabato', ING[0], { lievito: 1 }); A.aggiungi(t += 1000, id, { id: 'p1' });
  A.sincronizza(srv, t += 1000, { perdiRisposta: true });
  const prima = canon(srv.db.grezzo.prepare('SELECT * FROM ricette').all());
  A.sincronizza(srv, t += 1000);
  const dopo = canon(srv.db.grezzo.prepare('SELECT * FROM ricette').all());
  s4a = prima === dopo && canon(U.unisciListe([], srv.tutte())) === canon(A.lista) && A.sporche.size === 0;
}
{
  const srv = nuovoServer(); const A = new Telefono('A', 0), B = new Telefono('B', 0); let t = T0;
  const id = A.salva(t, 'Sabato', ING[0], { lievito: 1 }); A.sincronizza(srv, t += 1000); B.sincronizza(srv, t += 1000);
  A.aggiungi(t += 1000, id, { id: 'a1' }); B.aggiungi(t += 1000, id, { id: 'b1' });
  const r0 = misure.riletture;
  const pezzo = A.pezzi()[0], inv = pezzo.map((q) => [q.id, A.sporche.get(q.id)]);
  const f = srv.f1(A.corpo(pezzo), t += 1000);
  B.sincronizza(srv, t);
  A.applica(srv.f2(f, t).corpo, t, inv);
  B.sincronizza(srv, t += 1000);
  const oss = U.visibili(srv.tutte())[0].osservazioni.map((o) => o.id);
  s4b = canon(oss) === '["a1","b1"]' && misure.riletture > r0 && canon(A.lista) === canon(B.lista);
}
let s4c;
{
  const srv = nuovoServer(); const A = new Telefono('A', 0), B = new Telefono('B', 0); let t = T0;
  const id = A.salva(t, 'Sabato', ING[0], { lievito: 1 }); A.sincronizza(srv, t += 1000); B.sincronizza(srv, t += 1000);
  A.aggiungi(t += 1000, id, { id: 'vittima' });
  const pezzo = A.pezzi()[0], inv = pezzo.map((q) => [q.id, A.sporche.get(q.id)]);
  const f = srv.f1(A.corpo(pezzo), t += 1000);
  let n = 0; f.primaDelBatch = () => { B.aggiungi(t += 1000, id, { id: 'b' + n++ }); B.sincronizza(srv, t); };
  A.applica(srv.f2(f, t).corpo, t, inv);
  const tenuta = A.sporche.has(id) && A.rifiuti.includes('riprova');
  for (let g = 0; g < 2; g++) { A.sincronizza(srv, t += 1000); B.sincronizza(srv, t += 1000); }
  s4c = tenuta && U.visibili(srv.tutte())[0].osservazioni.some((o) => o.id === 'vittima') && canon(A.lista) === canon(B.lista);
}
// d: semantica di RETURNING sull'upsert condizionato nel D1 locale di wrangler (stesso motore di D1)
let s4d, info4d = '';
try {
  const dir = join(QUI, '../010-login-telegram-d1'), persist = mkdtempSync(join(tmpdir(), 'p012-d1-'));
  const sql = (q) => JSON.parse(execFileSync('npx', ['wrangler', 'd1', 'execute', 'impasto', '--local', '--persist-to', persist, '--json', '--command', q], { cwd: dir, encoding: 'utf8', env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } }));
  sql('CREATE TABLE r (id TEXT PRIMARY KEY, dati TEXT, versione INTEGER); INSERT INTO r VALUES (\'x\', \'a\', 5)');
  const up = (v) => sql(`INSERT INTO r VALUES ('x', 'b', 6) ON CONFLICT (id) DO UPDATE SET dati = excluded.dati, versione = excluded.versione WHERE r.versione = ${v} RETURNING id`)[0];
  const falso = up(4), vero = up(5);
  rmSync(persist, { recursive: true, force: true });
  s4d = falso.results.length === 0 && vero.results.length === 1;
  info4d = 'condizione falsa: ' + falso.results.length + ' righe (changes ' + falso.meta.changes + '), vera: ' + vero.results.length + ' (changes ' + vero.meta.changes + ')';
} catch (e) { s4d = false; info4d = 'non eseguito: ' + e.message.slice(0, 120); }
let s4e;
{
  const srv = nuovoServer(); const A = new Telefono('A', 0); let t = T0;
  for (const nm of ['P', 'Q', 'R']) A.salva(t += 1000, nm, ING[0], { lievito: 1 });
  A.sincronizza(srv, t += 1000);
  const nuovo = nuovoServer(); const B = new Telefono('B', 0);   // database nuovo (altra epoca)
  B.salva(t += 1000, 'Nuova', ING[1], { lievito: 1 }); B.sincronizza(nuovo, t += 1000);
  A.sincronizza(nuovo, t += 1000); A.sincronizza(nuovo, t += 1000);
  s4e = U.visibili(nuovo.tutte()).length === 4 && U.visibili(A.lista).length === 4;
}
punto('4 interruzioni e concorrenza', s4a && s4b && s4c && s4d && s4e, 'a ' + (s4a ? '✔' : '✖') + ' b ' + (s4b ? '✔' : '✖') + ' c (3 riletture fallite) ' + (s4c ? '✔' : '✖') + ' d (RETURNING nel D1 di wrangler) ' + (s4d ? '✔' : '✖') + ' e (epoca) ' + (s4e ? '✔' : '✖') + ' — ' + info4d);

// 5. UTC e date future
let s5a, s5b;
{
  const srv = nuovoServer(); const t = Date.UTC(2026, 0, 1, 12);
  const r = { id: 'z', nome: 'Z', nomeIl: '2026-01-01T09:00:00.000Z', ingressi: ING[0], quantita: { lievito: 1 }, salvata: '2026-01-01T09:00:00.000Z', eliminata: false, statoIl: '2026-01-01T09:00:00.000Z', cancellataIl: null,
    osservazioni: [{ id: 'k', registrata: '2026-01-01T10:30:00+01:00' }], eliminate: { k: '2026-01-01T09:45:00.000Z' } };
  srv.sincronizza(JSON.stringify({ cursore: 0, ricette: [r] }), t);
  s5a = U.visibili(srv.tutte())[0].osservazioni.length === 0;
  const fut = srv.sincronizza(JSON.stringify({ cursore: 0, ricette: [{ ...r, salvata: new Date(t + 48 * 3600e3).toISOString() }] }), t);
  s5b = JSON.parse(fut.corpo).rifiutate.some((x) => x.id === 'z' && x.motivo === 'futuro') && U.visibili(srv.tutte())[0].salvata === '2026-01-01T09:00:00.000Z';
}
punto('5 UTC e date future', s5a && s5b, 'osservazione cancellata con +01:00 ' + (s5a ? 'resta cancellata' : 'RICOMPARE') + '; data a +48 h ' + (s5b ? 'rifiutata' : 'ACCETTATA'));

// 6. pulizia: P-011 con le regole ripulite, e dimensione dopo 1000 cancellazioni
const tmp = mkdtempSync(join(tmpdir(), 'p012-'));
const p11 = readFileSync(join(QUI, '../011-cancellazioni-sync/prova.mjs'), 'utf8')
  .replace("from './unione.js'", "from '" + join(QUI, 'unione.js') + "'")
  .replace("from '../../app/ricette.js'", "from '" + join(QUI, '../../app/ricette.js') + "'");
writeFileSync(join(tmp, 'p11.mjs'), p11);
let out11 = '';
try { out11 = execFileSync('node', [join(tmp, 'p11.mjs')], { encoding: 'utf8' }); } catch (e) { out11 = e.stdout; }
rmSync(tmp, { recursive: true, force: true });
const p11ok = [1, 2, 3, 4, 5].every((n) => new RegExp('^✔ ' + n + ' ', 'm').test(out11));
let L = U.salva([], 'X', ING[0], new Date(T0).toISOString(), { lievito: 1 }, 'x');
let tt = T0;
for (let k = 0; k < 1000; k++) { L = U.aggiungiOsservazione(L, 'x', { id: 'q' + k, note: 'n'.repeat(40) }, new Date(tt += 1000).toISOString()); L = U.eliminaOsservazione(L, 'x', 'q' + k, new Date(tt += 1000).toISOString()); }
const primaB = JSON.stringify(L).length;
L = U.eliminaRicetta(L, 'x', new Date(tt += 1000).toISOString());
const dopoB = JSON.stringify(L).length;
punto('6 pulizia', p11ok && dopoB < 2048, 'P-011 punti 1–5 con le regole ripulite: ' + (p11ok ? 'sì' : 'NO') + '; 1000 osservazioni cancellate ' + (primaB / 1024).toFixed(0) + ' KB, dopo la cancellazione della ricetta ' + dopoB + ' byte');

// 7. CPU della richiesta intera (SQLite e risposta compresi), due casi: pezzo pieno nuovo; telefono indietro con righe grandi sul server
{
  // CPU JavaScript: tempo della richiesta meno il tempo nel database
  const tempo = (fn) => { tempoDb.ms = 0; const s0 = performance.now(); fn(); return performance.now() - s0 - tempoDb.ms; };
  const stat = (xs) => { xs.sort((a, b) => a - b); return [xs[Math.floor(xs.length / 2)], xs[xs.length - 1]]; };
  // (i) pezzo nuovo da ~250 KB su un database vuoto
  const A = new Telefono('C', 0); let t = T0;
  for (let k = 0; k < 40; k++) { const id = A.salva(t += 1000, 'C' + k, ING[k % 4], { lievito: 1 }); for (let j = 0; j < 12; j++) A.aggiungi(t += 1000, id, { id: 'c' + k + '-' + j, esito: 'giusto', note: 'n'.repeat(500) }); }   // il pezzo si riempie fino al limite del corpo
  const corpo1 = A.corpo(A.pezzi()[0]);
  const t1 = [];
  for (let k = 0; k < 200; k++) { const srv = nuovoServer('cpu'); t1.push(tempo(() => srv.sincronizza(corpo1, t + 10000))); }
  // (ii) telefono rimasto indietro: 40 ricette piccole contro righe da ~60 KB sul server
  const srv2 = nuovoServer('cpu2'); const G = new Telefono('G', 0), H = new Telefono('H', 0); let u = T0;
  const ids = []; for (let k = 0; k < 40; k++) ids.push(G.salva(u += 1000, 'V' + k, ING[k % 4], { lievito: 1 }));
  G.sincronizza(srv2, u += 1000); H.sincronizza(srv2, u += 1000);
  for (const id of ids) for (let j = 0; j < 100; j++) { try { G.aggiungi(u += 1000, id, { id: id + 'g' + j, note: 'n'.repeat(500) }); } catch { break; } }
  for (const id of ids) for (let j = 0; j < 100; j++) { try { H.aggiungi(u += 1000, id, { id: id + 'h' + j, note: 'n'.repeat(500) }); } catch { break; } }
  G.sincronizza(srv2, u += 1000);
  const H2 = new Telefono('H2', 0); H2.lista = structuredClone(H.lista); H2.epoca = H.epoca; H2.cursore = H.cursore; for (const id of ids) H2.sporca(id);
  const corpo2 = H2.corpo(H2.pezzi()[0]);
  const righe = Math.max(...srv2.db.grezzo.prepare('SELECT dati FROM ricette').all().map((x) => B8(x.dati)));
  const t2 = [];
  for (let k = 0; k < 200; k++) {
    const copia = nuovoServer('cpu2');   // stesso stato del server per ogni ripetizione
    for (const x of srv2.db.grezzo.prepare('SELECT * FROM ricette').all()) copia.db.grezzo.prepare('INSERT INTO ricette VALUES (?, ?, ?, ?)').run(x.sub, x.id, x.dati, x.versione);
    copia.db.grezzo.prepare('INSERT INTO utenti VALUES (?, 1000)').run('cpu2');
    t2.push(tempo(() => copia.sincronizza(corpo2, u + 10000)));
  }
  const [m1, x1] = stat(t1), [m2, x2] = stat(t2);
  punto('7 CPU JavaScript della richiesta (lettura JSON, unione, scrittura JSON; escluso il tempo nel database)', Math.max(m1, m2) < 5 && Math.max(x1, x2) < 10, 'pezzo nuovo da ' + (B8(corpo1) / 1024).toFixed(0) + ' KB: mediana ' + m1.toFixed(2) + ' ms, max ' + x1.toFixed(2) + '; telefono indietro (' + (B8(corpo2) / 1024).toFixed(0) + ' KB contro righe fino a ' + (righe / 1024).toFixed(0) + ' KB): mediana ' + m2.toFixed(2) + ' ms, max ' + x2.toFixed(2));
}

console.log(esiti.every(Boolean) ? 'TUTTI I PUNTI SUPERATI' : 'PUNTI FALLITI: ' + esiti.filter((x) => !x).length);
process.exit(esiti.every(Boolean) ? 0 : 1);
