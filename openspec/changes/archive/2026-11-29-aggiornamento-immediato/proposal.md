# Proposta: aggiornamento-immediato

## Why

L'utente, dopo un aggiornamento, ha visto ancora la versione vecchia: con la
risposta dalla cache e l'aggiornamento in background (C3) la versione nuova
arriva solo alla seconda apertura. Tocca: D7, spec `uso-offline`; nessun P.

## What Changes

- Service worker: con la rete risponde sempre la versione pubblicata e
  aggiorna la copia locale; senza rete, o se la rete non risponde entro 4 s,
  usa la copia locale. Cache `impasto-v2`.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `uso-offline`: l'aggiornamento arriva alla prima apertura con la rete.

## Impact

- `app/sw.js`, `test/offline.test.mjs`, D7 in `docs/architettura.md`.
