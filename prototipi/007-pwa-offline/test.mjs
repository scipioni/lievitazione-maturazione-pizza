import { chromium } from 'playwright-core';
import { readdirSync, statSync } from 'node:fs';
const URL = 'http://localhost:8765/';
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium' });
const ctx = await browser.newContext();
const page = await ctx.newPage();
const hosts = new Set();
page.on('request', r => hosts.add(new globalThis.URL(r.url()).host));
await page.goto(URL);
await page.evaluate(() => navigator.serviceWorker.ready);
await page.reload(); // la pagina ora è controllata dal service worker
console.log('pagina controllata dal service worker:', await page.evaluate(() => !!navigator.serviceWorker.controller));
const online = await page.textContent('#dose');
console.log('dose online:', online);
await ctx.setOffline(true);
let offline = 'ERRORE';
try { await page.reload(); offline = await page.textContent('#dose'); } catch (e) { console.log('reload offline fallito:', e.message.split('\n')[0]); }
console.log('dose offline:', offline, offline === online ? '(uguale)' : '(DIVERSA)');
await page.fill('#hf', '48'); await page.dispatchEvent('#hf', 'input');
console.log('offline, frigo 48 h:', await page.textContent('#dose'));
const cdp = await ctx.newCDPSession(page);
const m = await cdp.send('Page.getAppManifest');
console.log('manifest errori:', JSON.stringify(m.errors), 'url:', m.url.replace(URL, ''));
const inst = await cdp.send('Page.getInstallabilityErrors').catch(e => ({ errore: e.message }));
console.log('errori di installabilità:', JSON.stringify(inst));
console.log('host contattati:', [...hosts].join(', '));
const tot = readdirSync('app').reduce((s, f) => s + statSync('app/' + f).size, 0);
console.log('peso totale app/:', tot, 'byte');
await browser.close();
