// Service worker: offline e aggiornamento in background (D7, C3)
const VERSIONE = 'impasto-v1';
const FILE = [
  './', 'index.html', 'stile.css', 'ui.js', 'modello.js', 'manifest.webmanifest',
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

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    // match con cacheName non crea la cache: un worker vecchio non resuscita una cache eliminata
    const inCache = await caches.match(req, { ignoreSearch: true, cacheName: VERSIONE });
    const rete = fetch(req)
      .then(async (r) => {
        if (r.ok && (await caches.has(VERSIONE))) await (await caches.open(VERSIONE)).put(req, r.clone());
        return r;
      })
      .catch(() => undefined);
    if (inCache) { e.waitUntil(rete); return inCache; }
    return (await rete) ?? (req.mode === 'navigate'
      ? caches.match('index.html', { cacheName: VERSIONE }) : Response.error());
  })());
});
