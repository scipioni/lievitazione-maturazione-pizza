import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

/** Server statico per i test: serve la cartella `radice` su una porta libera. */
export async function avvia(radice) {
  const srv = createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = normalize(join(radice, p));
    if (!f.startsWith(normalize(radice))) { res.writeHead(403).end(); return; }
    try { const b = await readFile(f); res.writeHead(200, { 'content-type': TIPI[extname(f)] ?? 'application/octet-stream' }).end(b); }
    catch { res.writeHead(404).end('non trovato'); }
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${srv.address().port}/`, chiudi: () => new Promise((r) => srv.close(r)) };
}
