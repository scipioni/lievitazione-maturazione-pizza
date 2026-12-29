// Service worker: rete prima, copia locale senza rete (D7, C3)
const VERSIONE = 'impasto-v17'; // stesso numero di VERSIONE.n in ui.js
const ATTESA_RETE_MS = 4000;
const FILE = [
  './', 'index.html', 'stile.css', 'ui.js', 'guida.js', 'modello.js', 'simulatore.js', 'grafici.js', 'ricette.js', 'unione.js', 'sincronia.js', 'manifest.webmanifest',
  'icone/icona.svg', 'icone/icona-192.png', 'icone/icona-512.png', 'icone/icona-maskable-512.png', 'icone/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSIONE).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomi) => Promise.all(nomi.filter((n) => n !== VERSIONE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Con la rete: sempre la versione pubblicata (e la copia locale si aggiorna).
// Senza rete, o se la rete non risponde entro ATTESA_RETE_MS: la copia locale.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // il server dell'account (C9) non passa mai dalla cache
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith((async () => {
    const locale = () => caches.match(req, { ignoreSearch: true, cacheName: VERSIONE })
      .then((r) => r ?? (req.mode === 'navigate' ? caches.match('index.html', { cacheName: VERSIONE }) : undefined));
    const rete = fetch(req, { cache: 'no-cache' }).then(async (r) => {
      // match/has con cacheName non creano la cache: un worker vecchio non resuscita una cache eliminata
      if (r.ok && (await caches.has(VERSIONE))) await (await caches.open(VERSIONE)).put(req, r.clone());
      return r;
    });
    const scaduto = new Promise((_, no) => setTimeout(() => no(new Error('rete lenta')), ATTESA_RETE_MS));
    try {
      return await Promise.race([rete, scaduto]);
    } catch {
      e.waitUntil(rete.catch(() => {}));
      return (await locale()) ?? Response.error();
    }
  })());
});
