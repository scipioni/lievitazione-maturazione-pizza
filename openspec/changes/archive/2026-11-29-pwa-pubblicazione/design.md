# Design: pwa-pubblicazione

## Decisioni

- **Service worker** (D7, P-007): precache dell'elenco dei file all'install;
  per ogni GET della stessa origine risponde dalla cache e intanto scarica la
  versione nuova e la mette in cache (stale-while-revalidate): offline sempre,
  aggiornata alla seconda apertura. Nome della cache con versione
  (`impasto-vN`), `activate` elimina le altre.
- **Icone**: `scripts/icone.mjs` rende `icone/icona.svg` in PNG con Chromium
  (playwright-core già in uso): 192, 512, 512 maskable con margine, 180 per
  `apple-touch-icon`. I PNG si committano: nessuna dipendenza in più nella
  build.
- **Workflow** (D10, D11): `npm ci`, `npm run build`, `npm test` con il
  Chrome dell'immagine Ubuntu (`CHROMIUM=$(which google-chrome)`), poi
  `wrangler pages deploy app`. Un test fallito blocca il deploy.
- **Prova sul prodotto** (IOC): `test/offline.test.mjs` ripete i punti di
  P-008 sul prodotto: controllo del service worker, ricarica offline, banco
  delle dosi dal DOM (`data-lievito` sul body), host esterni, installabilità
  con profilo persistente.
- **Telefono vero** (Q17 rinviata): `docs/prova-telefono.md` con la lista di
  controllo per Android e iPhone.
