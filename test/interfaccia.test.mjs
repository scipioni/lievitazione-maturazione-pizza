import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { avvia } from './server.mjs';

let srv, browser;
before(async () => {
  srv = await avvia(new URL('../app/', import.meta.url).pathname);
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium' });
});
after(async () => { await browser.close(); await srv.chiudi(); });

async function pagina(opz = {}) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT', ...opz });
  const p = await ctx.newPage();
  const errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  await p.goto(srv.url);
  return { p, ctx, errori };
}
const imposta = async (p, id, v) => { await p.fill('#' + id, String(v)); await p.dispatchEvent('#' + id, 'input'); };
const grammi = async (p, sel) => parseFloat((await p.textContent(sel)).replace(/\./g, '').replace(',', '.'));

test('il piano si aggiorna a ogni modifica', async () => {
  const { p, ctx, errori } = await pagina();
  const prima = await grammi(p, '#l-fresco');
  await imposta(p, 'oreFrigo', 48);
  assert.ok((await grammi(p, '#l-fresco')) < prima);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('prima apertura: 12 h di frigo, ora d\'inizio attuale, fine sotto l\'ora', async () => {
  const { p, ctx, errori } = await pagina();
  assert.equal(await p.inputValue('#oreFrigo'), '12');
  const [ora, adesso] = await p.evaluate(() => {
    const d = new Date();
    return [document.querySelector('#inizio').value, String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')];
  });
  assert.equal(ora.slice(0, 2), adesso.slice(0, 2));
  assert.match(await p.textContent('#fine'), /alle \d\d:\d\d/);
  assert.deepEqual(errori, []);
  await ctx.close();
});

test('stima della fine: 20:00 + 24 h + 6 h = dopodomani alle 02:00', async () => {
  const { p, ctx } = await pagina();
  await imposta(p, 'oreFrigo', 24);
  await imposta(p, 'oreAmbiente', 6);
  await imposta(p, 'inizio', '20:00');
  assert.equal(await p.textContent('#fine'), 'dopodomani alle 02:00');
  await imposta(p, 'oreFrigo', 72);
  assert.match(await p.textContent('#fine'), /^[a-zì]+ \d+ [a-z]+\.? alle 02:00$/);
  await ctx.close();
});

test('ora d\'inizio non ripristinata, valori predefiniti con il pulsante', async () => {
  const { p, ctx } = await pagina();
  await imposta(p, 'inizio', '03:07');
  await imposta(p, 'oreFrigo', 48);
  await p.reload();
  assert.notEqual(await p.inputValue('#inizio'), '03:07');
  assert.equal(await p.inputValue('#oreFrigo'), '48');
  await p.click('#predefiniti');
  assert.equal(await p.inputValue('#oreFrigo'), '12');
  await ctx.close();
});

test('passaggio a teglia: idratazione 80% e stesura', async () => {
  const { p, ctx } = await pagina();
  await p.click('text=Teglia');
  assert.equal(await p.inputValue('#idratazione'), '80');
  assert.equal(await p.locator('[data-ev="stesura"]').count(), 1);
  await ctx.close();
});

test('arrotondamento e avviso della dose piccola', async () => {
  const { p, ctx } = await pagina();
  await imposta(p, 'impasto', 300);
  assert.match(await p.textContent('#l-fresco'), /^\d+,\d g$/);
  assert.match(await p.textContent('[data-ing="farina"]'), /^\d+ g$/);
  assert.equal(await p.locator('[data-avviso="dose-piccola"]').count(), 1);
  await ctx.close();
});

test('orari assoluti con il giorno', async () => {
  const { p, ctx } = await pagina();
  await imposta(p, 'oreFrigo', 24);
  await imposta(p, 'inizio', '20:00');
  const forno = await p.textContent('[data-ev="forno"]');
  assert.match(forno, /02:00/);
  assert.match(forno, /\+2 g/);
  await ctx.close();
});

test('ingressi non validi: errore al posto del piano', async () => {
  const { p, ctx } = await pagina();
  await imposta(p, 'oreFrigo', 0);
  await imposta(p, 'oreAmbiente', 0);
  assert.ok(await p.isVisible('#errore'));
  assert.ok(await p.isHidden('#risultati'));
  await ctx.close();
});

test('360 px senza scorrimento orizzontale, tastierino numerico, tocchi da 44 px', async () => {
  const { p, ctx } = await pagina();
  const [sw, cw] = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  assert.ok(sw <= cw, sw + ' > ' + cw);
  for (const id of ['impasto', 'idratazione', 'oreFrigo', 'oreAmbiente', 'tAmbiente', 'tFrigo']) {
    assert.equal(await p.getAttribute('#' + id, 'inputmode'), 'decimal');
    assert.ok((await p.locator('#' + id).boundingBox()).height >= 44);
  }
  await ctx.close();
});

test('ultimi valori ripristinati', async () => {
  const { p, ctx } = await pagina();
  await imposta(p, 'oreFrigo', 48);
  await p.reload();
  assert.equal(await p.inputValue('#oreFrigo'), '48');
  await ctx.close();
});

test('preferite: salvare, ricaricare, caricare, sostituire, eliminare', async () => {
  const { p, ctx } = await pagina();
  await p.click('text=Teglia');
  await imposta(p, 'oreFrigo', 40);
  await p.fill('#nome', 'Sabato <b>teglia</b>');
  await p.click('button:has-text("Salva")');
  await p.reload();
  assert.equal(await p.locator('[data-carica]').count(), 1);
  assert.match(await p.textContent('[data-carica]'), /Sabato <b>teglia<\/b>/);
  await p.click('text=Tonda napoletana');
  await imposta(p, 'oreFrigo', 10);
  await p.click('[data-carica="0"]');
  assert.equal(await p.inputValue('#oreFrigo'), '40');
  assert.ok(await p.isChecked('input[value="teglia"]'));
  await p.fill('#nome', 'Sabato <b>teglia</b>');
  await p.click('button:has-text("Salva")');
  assert.equal(await p.locator('[data-carica]').count(), 1);
  await p.click('[data-elimina="0"]');
  assert.equal(await p.locator('[data-carica]').count(), 0);
  assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('impasto:preferite'))), []);
  await ctx.close();
});

test('storage bloccato: il calcolo funziona, salvataggio segnalato', async () => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await ctx.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('bloccato', 'SecurityError'); } });
  });
  const p = await ctx.newPage();
  const errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  await p.goto(srv.url);
  assert.ok((await grammi(p, '#l-fresco')) > 0);
  assert.ok(await p.isVisible('#nota-storage'));
  assert.deepEqual(errori, []);
  await ctx.close();
});
