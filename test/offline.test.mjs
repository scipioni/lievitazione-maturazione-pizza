import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { cp, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { avvia } from './server.mjs';

// Prova dall'inizio alla fine sul prodotto (P-008 ripetuta, IOC)
const CHROME = process.env.CHROMIUM ?? '/usr/bin/chromium';
let dir, srv, browser;
before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'impasto-'));
  await cp(new URL('../app/', import.meta.url).pathname, dir, { recursive: true });
  srv = await avvia(dir);
  browser = await chromium.launch({ executablePath: CHROME });
});
after(async () => { await browser.close(); await srv.chiudi(); await rm(dir, { recursive: true, force: true }); });

async function online() {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT' });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date('2026-12-08T10:00:00')); // la dose dipende dall'ora d'impasto (C13): stessa ora alla ricarica
  const host = new Set();
  p.on('request', (r) => host.add(new URL(r.url()).host));
  await p.goto(srv.url);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload();
  return { ctx, p, host };
}
const imposta = async (p, id, v) => { await p.fill('#' + id, String(v)); await p.dispatchEvent('#' + id, 'input'); };
// C13: ore di frigo e di ambiente dagli orari (impasto 00:00, giorno e ora del forno) e dallo slider
const programma = (p, f, a) => p.evaluate(([f, a]) => {
  const q = (s) => document.querySelector(s), ev = (el) => el.dispatchEvent(new Event('input', { bubbles: true }));
  q('#inizio').value = '00:00';
  const min = Math.round((f + a) * 60), r = min % 1440;
  q('#giorno').value = String(Math.floor(min / 1440));
  q('#ora-forno').value = String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0');
  ev(q('#ora-forno'));
  q('#maturazione').value = String(a); ev(q('#maturazione'));
}, [f, a]);
const lievito = (p) => p.evaluate(() => +document.body.dataset.lievito);

test('offline: ricarica con stile e stessa dose, banco entro le tolleranze', async () => {
  const { ctx, p, host } = await online();
  assert.ok(await p.evaluate(() => !!navigator.serviceWorker.controller), 'pagina controllata dal service worker');
  const prima = await lievito(p);
  await ctx.setOffline(true);
  await p.reload();
  assert.equal(await lievito(p), prima);
  const bg = await p.evaluate(() => getComputedStyle(document.querySelector('header')).backgroundImage);
  assert.match(bg, /gradient/, 'stile caricato dalla cache');

  const DS = [[18,6,0,.38],[20,6,0,.29],[26,6,0,.15],[20,8,0,.21],[22,8,0,.16],[26,8,0,.11],[20,12,0,.13],[22,12,0,.10],
    [18,24,0,.07],[20,24,0,.06],[22,24,0,.04],[26,24,0,.03],
    [18,6,18,.27],[20,6,18,.21],[22,6,18,.16],[18,8,40,.16],[20,8,40,.12],[22,8,40,.10],[18,8,64,.13],[20,8,64,.10],[22,8,64,.08]];
  await p.click('text=Tonda napoletana');
  for (const [ta, ha, hf, d] of DS) {
    await imposta(p, 'tAmbiente', ta); await imposta(p, 'tFrigo', 4); await programma(p, hf, ha);
    const l = await lievito(p);
    assert.ok(Math.abs(l / d - 1) <= 0.25, ta + '°C ' + ha + 'h frigo ' + hf + ': ' + l);
  }
  await p.click('text=Teglia');
  for (const [ta, ha, hf, tf] of [[22, 5, 24, 5], [21, 4, 24, 4], [22, 3.5, 44, 4]]) {
    await imposta(p, 'tAmbiente', ta); await imposta(p, 'tFrigo', tf); await programma(p, hf, ha);
    const l = await lievito(p);
    assert.ok(l >= 0.5 && l <= 1.0, 'teglia ' + l);
  }
  assert.deepEqual([...host], [new URL(srv.url).host], 'nessun host esterno');
  await ctx.close();
});

test('installabile: manifest senza errori, icone, nessun errore di installabilità', async () => {
  const profilo = await mkdtemp(join(tmpdir(), 'impasto-profilo-'));
  const ctx = await chromium.launchPersistentContext(profilo, { executablePath: CHROME });
  const p = await ctx.newPage();
  await p.goto(srv.url);
  await p.evaluate(() => navigator.serviceWorker.ready);
  const cdp = await ctx.newCDPSession(p);
  const m = await cdp.send('Page.getAppManifest');
  assert.deepEqual(m.errors, []);
  const inst = await cdp.send('Page.getInstallabilityErrors');
  assert.deepEqual(inst.installabilityErrors, []);
  const ios = await p.evaluate(async () => (await fetch(document.querySelector('link[rel=apple-touch-icon]').href)).ok);
  assert.ok(ios, 'apple-touch-icon');
  await ctx.close();
  await rm(profilo, { recursive: true, force: true });
});

test('aggiornamento: con la rete la versione nuova arriva subito, cache vecchie eliminate', async () => {
  const { ctx, p } = await online();
  const f = join(dir, 'index.html');
  const orig = await readFile(f, 'utf8');
  await writeFile(f, orig.replace('Dosi e orari per la tua pizza', 'Versione nuova'));
  await p.reload();             // con la rete: subito la versione pubblicata
  assert.match(await p.textContent('header'), /Versione nuova/);
  await writeFile(f, orig);
  // nuova versione del service worker: la cache vecchia sparisce
  const sw = join(dir, 'sw.js');
  const swOrig = await readFile(sw, 'utf8');
  const n = Number(swOrig.match(/'impasto-v(\d+)'/)[1]), nuova = 'impasto-v' + (n + 1); // la versione dopo quella attuale
  const swNuovo = swOrig.replace(`'impasto-v${n}'`, `'${nuova}'`);
  assert.notEqual(swNuovo, swOrig);
  await writeFile(sw, swNuovo);
  const chiavi = await p.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    const cambio = new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
    await reg.update();
    await cambio;
    // controllerchange arriva prima che activate finisca: aspetta lo stato activated
    const w = reg.active;
    if (w.state !== 'activated') await new Promise((r) => w.addEventListener('statechange', () => w.state === 'activated' && r()));
    return caches.keys();
  });
  await writeFile(sw, swOrig);
  assert.deepEqual(chiavi, [nuova]);
  await ctx.close();
});
