import { chromium } from 'playwright-core';
import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
// contesto persistente (non incognito) per leggere gli errori di installabilità
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'p007-')), { executablePath: '/usr/bin/chromium' });
const page = await ctx.newPage();
await page.goto('http://localhost:8765/');
await page.evaluate(() => navigator.serviceWorker.ready);
const cdp = await ctx.newCDPSession(page);
console.log('errori di installabilità (profilo persistente):', JSON.stringify(await cdp.send('Page.getInstallabilityErrors')));
await ctx.close();
