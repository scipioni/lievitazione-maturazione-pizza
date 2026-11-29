# Proposal: account-telegram

## Why
Incremento I2 (decisione dell'utente, U6): chi vuole accede con Telegram e ritrova ricette e osservazioni sugli altri dispositivi. Architettura confermata con R05 (D16, D17, D18; P-010, P-011, P-012).

## What Changes
- Pages Functions: accesso con Telegram OpenID Connect (`/api/auth/login`, `/api/auth/callback`, `/api/auth/esci`), utente e cancellazione dell'account (`/api/io`), sincronizzazione (`/api/sync`).
- D1 `impasto` con le migrazioni (`migrations/0001_iniziale.sql`); `wrangler.toml` con il binding e l'id del client Telegram.
- Lato telefono `app/sincronia.js`: pezzi delle ricette cambiate, cursore ed epoca, orologio corretto e logico, rifiuti e conflitti.
- Sezione «Account» nella pagina, visibile solo se il server risponde: accesso, stato della sincronizzazione, «Sincronizza ora», «Esci», «Cancella account e dati», informativa breve.
- Il service worker non passa mai `/api/` dalla cache.

## Capabilities
### New Capabilities
- `account-sincronizzazione`: accesso, sincronizzazione, uscita e cancellazione dell'account.

## Impact
`server/`, `functions/`, `migrations/`, `wrangler.toml`, `app/sincronia.js`, `app/ui.js`, `app/index.html`, `app/sw.js` (v5), test; `wrangler` 4.169.1 tra le dipendenze di sviluppo. Pubblicazione: migrazioni sul D1 vero e deploy, su autorizzazione dell'utente.
