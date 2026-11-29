import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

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
before(async () => {
  dati = await mkdtemp(join(tmpdir(), 'impasto-d1-'));
  execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'impasto', '--local', '--persist-to', dati], { cwd: RADICE, env, stdio: 'ignore' });
  tg = spawn('node', ['test/finto-telegram.mjs'], { cwd: RADICE, env, stdio: 'ignore' });
  app = spawn('npx', ['wrangler', 'pages', 'dev', 'app', '--port', String(P_APP), '--ip', '127.0.0.1', '--persist-to', dati,
    '--binding', 'TG_BASE=' + TG, '--binding', 'TG_ISSUER=' + TG, '--binding', 'TG_CLIENT_ID=123456', '--binding', 'TG_CLIENT_SECRET=segreto-di-prova'],
    { cwd: RADICE, env, stdio: 'ignore', detached: true });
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

async function telefono() {
  const ctx = await browser.newContext({ viewport: { width: 380, height: 900 }, locale: 'it-IT' });
  const p = await ctx.newPage();
  await p.goto(APP + '/');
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
