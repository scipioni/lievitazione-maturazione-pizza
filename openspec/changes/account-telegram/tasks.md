# Tasks: account-telegram

## 1. Server
- [x] 1.1 `server/auth.js`: OIDC Telegram, JWKS in memoria, sessioni con hash, correzioni di P-010
- [x] 1.2 `server/sync.js`: protocollo D17 sopra D1, con i difetti annotati in P-012
- [x] 1.3 Functions `/api/auth/*`, `/api/io` (GET, DELETE), `/api/sync`
- [x] 1.4 `migrations/0001_iniziale.sql`, `wrangler.toml`

## 2. Telefono e pagina
- [x] 2.1 `app/sincronia.js`: stato, pezzi, orologio, rifiuti, conflitti, ricomincia
- [x] 2.2 `ui.js`: modifiche con l'orologio, sezione Account, sincronizzazione automatica
- [x] 2.3 `sw.js`: `/api/` mai dalla cache, `sincronia.js` in cache, v5

## 3. Prove
- [x] 3.1 `test/sync.test.mjs`: client e server veri su SQLite (7 scenari, 100 simulazioni)
- [x] 3.2 `test/account.test.mjs`: wrangler pages dev, D1 locale migrato, finto Telegram, tre telefoni
- [x] 3.3 Suite completa: 46 test verdi

## 4. Pubblicazione (su autorizzazione dell'utente)
- [x] 4.1 Migrazioni sul D1 vero (`wrangler d1 migrations apply impasto --remote`)
- [x] 4.2 Push su `main`: test e deploy dalla GitHub Action
- [ ] 4.3 Prima prova con il Telegram vero dal telefono dell'utente (Q25)
- [ ] 4.4 CPU per richiesta nelle analitiche di Cloudflare (Q27)
- [x] 4.5 Migrazione 0002 sul D1 online (toglie lo username, Q50), autorizzata dall'utente e applicata il 2026-12-28 con la versione 15 online: colonna tolta, 2 utenti, 2 sessioni e 1 ricetta come prima, le rotte rispondono; l'accesso completo si prova in 4.3 (da C22, `openspec/changes/archive/2026-12-28-correzioni-username-e-teglia/design.md`)
