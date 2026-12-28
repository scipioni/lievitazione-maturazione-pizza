import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { COOKIE, sha256 } from '../server/auth.js';

// Prova dall'inizio alla fine dell'account (C9): Functions vere (wrangler pages dev), D1 locale con le migrazioni,
// finto Telegram con gli endpoint documentati, due telefoni nel browser.
const RADICE = new URL('..', import.meta.url).pathname;
const CHROME = process.env.CHROMIUM ?? '/usr/bin/chromium';
const P_TG = 8700 + Math.floor(Math.random() * 90), P_APP = P_TG + 100;
const TG = 'http://127.0.0.1:' + P_TG, APP = 'http://127.0.0.1:' + P_APP;
const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: 'true', PORTA_TG: String(P_TG) };
let dati, tg, app, browser;

async function pronto(url, ms = 90000) {
  const fine = Date.now() + ms;
  while (Date.now() < fine) { try { if ((await fetch(url)).ok) return; } catch {} await new Promise((r) => setTimeout(r, 300)); }
  throw new Error('non risponde: ' + url);
}
/** Il sito con le Functions vere sul D1 della cartella `stato`. */
const servi = (porta, stato) => spawn('npx', ['wrangler', 'pages', 'dev', 'app', '--port', String(porta), '--ip', '127.0.0.1', '--persist-to', stato,
  '--binding', 'TG_BASE=' + TG, '--binding', 'TG_ISSUER=' + TG, '--binding', 'TG_CLIENT_ID=123456', '--binding', 'TG_CLIENT_SECRET=segreto-di-prova'],
  { cwd: RADICE, env, stdio: 'ignore', detached: true });
before(async () => {
  dati = await mkdtemp(join(tmpdir(), 'impasto-d1-'));
  execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'impasto', '--local', '--persist-to', dati], { cwd: RADICE, env, stdio: 'ignore' });
  tg = spawn('node', ['test/finto-telegram.mjs'], { cwd: RADICE, env, stdio: 'ignore' });
  app = servi(P_APP, dati);
  await pronto(TG + '/.well-known/jwks.json');
  await pronto(APP + '/');
  browser = await chromium.launch({ executablePath: CHROME });
});
after(async () => {
  await browser?.close();
  tg?.kill();
  if (app) try { process.kill(-app.pid); } catch {}
  await rm(dati, { recursive: true, force: true });
});

async function telefono(app = APP) {
  const ctx = await browser.newContext({ viewport: { width: 380, height: 900 }, locale: 'it-IT' });
  const p = await ctx.newPage();
  await p.goto(app + '/');
  return { ctx, p };
}
async function accedi(p) {
  await p.click('[data-accedi]');
  await p.waitForSelector('[data-utente]');
  await attendiSync(p);
}
async function attendiSync(p) {
  await p.waitForFunction(() => {
    const s = JSON.parse(localStorage.getItem('impasto:sync') ?? '{}');
    return s.ultima && Object.keys(s.sporche ?? {}).length === 0 && /Sincronizzato/.test(document.querySelector('[data-stato-sync]')?.textContent ?? '');
  }, null, { timeout: 20000 });
}
async function sincronizza(p) {
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('impasto:sync')); s.ultima = null; localStorage.setItem('impasto:sync', JSON.stringify(s)); });
  await p.click('[data-azione="sincronizza"]');
  await attendiSync(p);
}
async function salvaRicetta(p, nome) {
  await p.fill('#nome', nome);
  await p.click('button:has-text("Salva")');
  await p.waitForTimeout(100);
}

test('account: accesso con Telegram, ricette su due telefoni, cancellazione, uscita, account cancellato', async () => {
  const A = await telefono();
  assert.match(await A.p.textContent('#account'), /Accedi con Telegram/);
  assert.match(await A.p.textContent('[data-informativa]'), /identificativo Telegram/);
  // senza sessione il server rifiuta
  assert.equal((await fetch(APP + '/api/sync', { method: 'POST', body: '{}' })).status, 401);

  await salvaRicetta(A.p, 'Prima del login');   // salvata prima dell'accesso: si invia al primo accesso
  await accedi(A.p);
  assert.match(await A.p.textContent('[data-utente]'), /Utente 1001/);
  await salvaRicetta(A.p, 'Sabato');
  await sincronizza(A.p);

  const B = await telefono();
  await accedi(B.p);
  const nomi = async (p) => (await p.locator('[data-carica] span:first-child').allTextContents()).sort();
  assert.deepEqual(await nomi(B.p), ['Prima del login', 'Sabato']);

  // B elimina «Sabato»; A sincronizza e non la vede più
  const k = (await B.p.locator('[data-carica] span:first-child').allTextContents()).indexOf('Sabato');
  await B.p.click('[data-elimina="' + k + '"]');
  await sincronizza(B.p);
  await sincronizza(A.p);
  assert.deepEqual(await nomi(A.p), ['Prima del login']);

  // A esce: le ricette restano nel browser, il server non lo riconosce più
  await A.p.click('[data-azione="esci"]');
  await A.p.waitForSelector('[data-accedi]');
  assert.deepEqual(await nomi(A.p), ['Prima del login']);
  assert.equal(await A.p.evaluate(async () => (await fetch('api/io')).status), 401);

  // B cancella l'account: un telefono nuovo con lo stesso utente non riceve più nulla
  B.p.once('dialog', (d) => d.accept());
  await B.p.click('[data-azione="cancella"]');
  await B.p.waitForSelector('[data-accedi]');
  const C = await telefono();
  await accedi(C.p);
  assert.deepEqual(await nomi(C.p), []);
  for (const t of [A, B, C]) await t.ctx.close();
});

// --- C22 correzioni-username-e-teglia: criterio in openspec/changes/correzioni-username-e-teglia/design.md ---
const INFORMATIVA = "Con l'accesso salviamo sul server (Cloudflare, database in Europa) solo il tuo identificativo Telegram, il nome, le ricette e le osservazioni, per sincronizzarle tra i tuoi dispositivi. Niente pubblicità né statistiche. Puoi cancellare tutto da qui; le ricette restano comunque in questo browser.";
const wrangler = (...a) => execFileSync('npx', ['wrangler', ...a], { cwd: RADICE, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 });
const sql = (stato, comando) => JSON.parse(wrangler('d1', 'execute', 'impasto', '--local', '--persist-to', stato, '--json', '--command', comando))[0].results;
/** Tutte le tabelle del D1, riga per riga (senza quelle interne). */
function tabelle(stato) {
  const nomi = sql(stato, "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite~_%' ESCAPE '~' AND name NOT LIKE '~_cf~_%' ESCAPE '~' AND name <> 'd1_migrations' ORDER BY name");
  return Object.fromEntries(nomi.map(({ name }) => [name, sql(stato, 'SELECT * FROM "' + name + '" ORDER BY 1, 2')]));
}
const colonne = (stato) => sql(stato, "SELECT name FROM pragma_table_info('utenti')").map((c) => c.name).sort();
const scegliUtente = async (q) => assert.equal((await fetch(TG + '/prova/utente?u=' + q)).status, 200);
const ultimoToken = async () => (await fetch(TG + '/prova/ultimo')).json();
const contoNelTelefono = (p) => p.evaluate(() => localStorage.getItem('impasto:account'));
const informativa = async (p) => (await p.locator('[data-informativa]').allTextContents()).map((s) => s.trim());

test('C22 punti 1 e 4: lo username inviato da Telegram non si salva e non si restituisce; informativa intera', async (t) => {
  await scegliUtente('1003');
  const { ctx, p } = await telefono();
  t.after(() => ctx.close());
  const prima = await informativa(p);
  await accedi(p);
  const token = await ultimoToken();
  assert.deepEqual([token.name, token.preferred_username], ['Utente 1003', 'u1003'], 'il finto Telegram invia nome e username');
  await t.test('punto 4: informativa prima e dopo l\'accesso', async () => assert.deepEqual([prima, await informativa(p)], [[INFORMATIVA], [INFORMATIVA]]));
  const io = await p.evaluate(async () => (await fetch('api/io')).json());
  await t.test('punto 1 (F): risposta di api/io', () => assert.deepEqual(io, { nome: 'Utente 1003' }));
  await t.test('punto 1 (F): copia nel telefono', async () => assert.equal(await contoNelTelefono(p), '{"nome":"Utente 1003"}'));
  const d1 = tabelle(dati);
  await t.test('punto 1 (F): D1 letto per intero', () => {
    assert.ok(d1.utenti.some((u) => u.sub === 'sub-1003' && u.nome === 'Utente 1003'), 'l\'utente c\'è, con il nome');
    assert.ok(d1.sessioni.some((s) => s.sub === 'sub-1003'));
    const celle = Object.entries(d1).flatMap(([n, righe]) => righe.flatMap((r) => Object.entries(r).map(([c, v]) => [n + '.' + c, String(v)])));
    assert.deepEqual(celle.filter(([, v]) => v.includes('u1003')), []);
  });
  await t.test('punto 1 (F): colonne di utenti', () => assert.deepEqual(colonne(dati), ['creato', 'nome', 'sub', 'versione']));
});

test('C22 punto 3 (F): senza nome la pagina dice «utente Telegram», mai lo username', async (t) => {
  await scegliUtente('1004&senzanome=1');
  t.after(() => scegliUtente('1001'));
  const { ctx, p } = await telefono();
  t.after(() => ctx.close());
  await accedi(p);
  const token = await ultimoToken();
  assert.deepEqual([token.name, token.preferred_username], [undefined, 'u1004']);
  assert.equal((await p.textContent('#account-corpo p')).trim(), 'Collegato come utente Telegram');
  assert.ok(!(await p.content()).includes('u1004'));
});

test('C22 punto 2 (F): dati esistenti, prima e dopo la migrazione', { timeout: 180000 }, async (t) => {
  const stato = await mkdtemp(join(tmpdir(), 'impasto-d1-vecchio-')), conf = join(stato, 'config');
  let server = null;
  const spegni = async () => {
    if (!server) return;
    const fine = new Promise((r) => server.once('exit', r));
    try { process.kill(-server.pid); } catch { /* già spento */ }
    await fine; server = null;
  };
  t.after(async () => { await spegni(); await rm(stato, { recursive: true, force: true }); });
  // D1 com'è oggi online: sola migrazione 0001
  await mkdir(join(conf, 'migrations'), { recursive: true });
  await cp(join(RADICE, 'wrangler.toml'), join(conf, 'wrangler.toml'));
  await cp(join(RADICE, 'migrations/0001_iniziale.sql'), join(conf, 'migrations/0001_iniziale.sql'));
  execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'impasto', '--local', '--persist-to', stato, '-c', join(conf, 'wrangler.toml')], { cwd: RADICE, env, stdio: 'ignore' });
  const ora = Date.now(), TOK = 'sessione-di-prova-c22', ID = ['11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222'];
  const ricetta = (id, nome) => JSON.stringify({ id, nome, nomeIl: '2026-12-01T10:00:00.000Z', salvata: '2026-12-01T10:00:00.000Z',
    ingressi: { tipo: 'tonda', lievito: 'fresco', impasto: 1000, idratazione: 65, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 6 },
    quantita: { farina: 595.3, acqua: 386.9, sale: 16.67, olio: 0, lievito: 1.14 }, osservazioni: [] });
  const seme = join(stato, 'seme.sql');
  await writeFile(seme, `INSERT INTO utenti (sub, nome, username, creato, versione) VALUES ('sub-2001', 'Utente 2001', 'u2001', 5, 2), ('sub-2002', 'Utente 2002', NULL, 6, 0);
INSERT INTO sessioni VALUES ('${await sha256(TOK)}', 'sub-2001', ${ora + 864e5});
INSERT INTO ricette VALUES ('sub-2001', '${ID[0]}', '${ricetta(ID[0], 'Sabato')}', 1), ('sub-2001', '${ID[1]}', '${ricetta(ID[1], 'Domenica')}', 2);
INSERT INTO meta VALUES ('epoca', 'epoca-di-prova');
`);
  wrangler('d1', 'execute', 'impasto', '--local', '--persist-to', stato, '--file', seme);
  const io = async (app) => { const r = await fetch(app + '/api/io', { headers: { Cookie: COOKIE + '=' + TOK } }); return [r.status, r.status === 200 ? await r.json() : null]; };
  const entra = async (app, u) => { await scegliUtente(u); const x = await telefono(app); await accedi(x.p); await x.ctx.close(); };

  // il codice nuovo sul database vecchio: la finestra tra pubblicazione e migrazione
  let app = 'http://127.0.0.1:' + (P_APP + 100);
  server = servi(P_APP + 100, stato);
  await pronto(app + '/');
  assert.deepEqual(await io(app), [200, { nome: 'Utente 2001' }], 'prima della migrazione la sessione vale');
  await entra(app, '2003');
  await spegni();
  const prima = tabelle(stato);
  assert.deepEqual(prima.utenti.map((u) => [u.sub, u.username]), [['sub-2001', 'u2001'], ['sub-2002', null], ['sub-2003', null]]);

  // migrazione vera del repository
  execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'impasto', '--local', '--persist-to', stato], { cwd: RADICE, env, stdio: 'ignore' });
  assert.deepEqual(colonne(stato), ['creato', 'nome', 'sub', 'versione']);
  assert.deepEqual(tabelle(stato), { ...prima, utenti: prima.utenti.map(({ username, ...u }) => u) });
  assert.deepEqual([prima.sessioni.length, prima.ricette.length, prima.meta.length], [2, 2, 1]);

  app = 'http://127.0.0.1:' + (P_APP + 200);
  server = servi(P_APP + 200, stato);
  await pronto(app + '/');
  assert.deepEqual(await io(app), [200, { nome: 'Utente 2001' }], 'dopo la migrazione la stessa sessione vale');
  await scegliUtente('2001');
  const x = await telefono(app);
  await accedi(x.p);
  assert.deepEqual((await x.p.locator('[data-carica] span:first-child').allTextContents()).sort(), ['Domenica', 'Sabato']);
  await x.ctx.close();
  await scegliUtente('1001');
});
