// Genera le icone PNG da app/icone/icona.svg con Chromium (C3)
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';

const dir = new URL('../app/icone/', import.meta.url).pathname;
const svg = await readFile(dir + 'icona.svg', 'utf8');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium' });
const pagina = await browser.newPage();
const varianti = [
  ['icona-192.png', 192, 0, 'transparent'],
  ['icona-512.png', 512, 0, 'transparent'],
  ['icona-maskable-512.png', 512, 0.12, '#d9472b'],
  ['apple-touch-icon.png', 180, 0.08, '#d9472b'],
];
for (const [nome, lato, margine, sfondo] of varianti) {
  await pagina.setViewportSize({ width: lato, height: lato });
  const pad = Math.round(lato * margine);
  await pagina.setContent(`<html><body style="margin:0;background:${sfondo}"><div style="padding:${pad}px;width:${lato - 2 * pad}px;height:${lato - 2 * pad}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></body></html>`);
  await pagina.screenshot({ path: dir + nome, omitBackground: sfondo === 'transparent' });
}
await browser.close();
console.log('icone generate in', dir);
