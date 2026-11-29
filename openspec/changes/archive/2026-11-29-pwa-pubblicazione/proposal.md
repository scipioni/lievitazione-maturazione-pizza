# Proposta: pwa-pubblicazione

## Why

La pagina (C2) deve funzionare offline, installarsi sulla schermata home e
sostituire il prototipo su Cloudflare Pages. Qui si ripete anche la prova
dall'inizio alla fine sul prodotto, richiesta dal traguardo IOC. Riga
**C3** del piano delle change in `docs/affinamento/stato.md`.

## What Changes

- `app/sw.js`: precache di tutti i file, risposta dalla cache e
  aggiornamento in background, cache versionata con pulizia delle vecchie.
- `app/manifest.webmanifest` e icone PNG 192/512 (anche maskable) e
  `apple-touch-icon` 180, generate dall'SVG con uno script.
- Workflow: `npm ci`, build del CSS, test, poi deploy di `app/` invece
  del prototipo.
- Test offline sul prodotto (P-008 ripetuta) e lista di controllo per il
  telefono vero (Q17, rinviata all'utente).
- Implementa D1, D7, D9 (serverless), D10, D11.

## Capabilities

### New Capabilities

- `uso-offline`: funzionamento senza rete, installazione e aggiornamento dell'app.

### Modified Capabilities

Nessuna.

## Impact

- `app/sw.js`, `app/manifest.webmanifest`, `app/icone/*.png`,
  `scripts/icone.mjs`, `test/offline.test.mjs`, `.github/workflows/pubblica.yml`,
  `docs/prova-telefono.md`.
- Il sito pubblicato passa dal prototipo al prodotto.
