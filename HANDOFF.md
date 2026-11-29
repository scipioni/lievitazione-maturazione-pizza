# HANDOFF — lievitazione-maturazione-pizza

## 1. Stato al 2026-11-29

**Obiettivo**: calcolatore domestico offline per impasti da pizza (tonda
napoletana e teglia): dosi di farina, acqua, sale, olio, lievito e orari di
staglio/stesura per il programma impasto → frigo → ambiente → forno.
Specifica affinata con il metodo Spirale (`.claude/skills/spirale/`).

**Fatto** (15 iterazioni, specifica `docs/architettura.md` bozza 27):
- LCO raggiunto: scopo, principi, fuori ambito, condizioni di successo
  confermati dall'utente; R01, R02 confermate; U1–U5 confermate;
- **LCA raggiunto** (R03 confermata il 2026-11-29); piano delle change C1–C4 in
  `docs/affinamento/stato.md`; `openspec/config.yaml` compilato;
- **app implementata e online** su https://impasto-pizza.pages.dev: change C1–C7
  archiviate (C7: temperatura del forno e accensione nel programma); incremento I1 (quaderno di esperienze): ricette con lievito e
  quantità, osservazioni multiple, Analisi con classifica, esportazione JSON/CSV
  e importazione; 33 test verdi; ogni push su `main` esegue test e deploy;
- bilancio del metodo Spirale con proposte M1–M14 e valutazione di Fable in
  `docs/miglioramenti-spirale.md`;
- interfaccia web per smartphone, serverless (D9, decisione dell'utente);
- modello della dose per la tonda (tempo equivalente Craig/Gänzle +
  C · t_eq^−1,19): entro il 12,6% sulla tabella De Santis (P-002, P-003) —
  **tabella che è a sua volta una formula, non impasti reali**;
- teglia: modello tonda × 3,6 provvisorio (P-005, P-006);
- orari: staglio tonda e teglia all'uscita dal frigo (tonda senza frigo: dopo
  30 min, D8), stesura teglia 1 h prima del forno;
- PWA statica offline (P-007) e **prova dall'inizio alla fine** (P-008,
  parziale): 49 casi del banco calcolati offline nella PWA su Chromium, tutto
  entro le tolleranze con il min–max allargato del ±25% (U5). Prova in buona parte sugli stessi dati usati per tarare.

- foglio di registrazione per l'impasto reale pronto:
  `prototipi/009-foglio-registrazione/foglio.md` + `confronto.py` (P-009).

- **incremento I2 (account facoltativo)**: scelti dall'utente Cloudflare
  Functions + D1 e login con Telegram; P-010 confermata in locale con un
  finto Telegram (OIDC codice + PKCE, sessioni, sincronizzazione con
  `importa()`); **non ancora nell'app**. Aperte Q23 (cancellazioni, A) e
  Q24; U6 confermata (chiunque con Telegram, solo le proprie ricette, cancellazione
  di account e dati con informativa); U7 fatta: bot Telegram in modalità OIDC, `TG_CLIENT_ID` e `TG_CLIENT_SECRET`
  nel progetto Pages, D1 `impasto` (WEUR, id `82d234ac-7372-41ec-b581-2428fa70fc59`)
  legato come `DB` in Production, senza tabelle (arriveranno con le migrazioni).

**Non fatto**: impasto reale (U3, prima teglia); prova su telefono vero (Q17,
rinviata all'utente); correzioni sale/idratazione/olio
e riscaldamento dopo il frigo rinviate a U3 (Q5, Q4). IOC non raggiunto.

## 2. Git

- Remoto pubblico `origin` = https://github.com/scipioni/lievitazione-maturazione-pizza
- `main` pushato: le 13 iterazioni e il README uniti in un solo commit
  (scelta dell'utente).
- `affinamento` e `main` allineati dopo C3; `main` pushato.
- `affinamento-pre-squash`: storia per iterazione, solo locale (backup).

## 3. In esecuzione

Niente. Niente in locale. Il sito su Cloudflare Pages è statico.
- `node_modules/` (in `.gitignore`), `app/stile.css` generato da `npm run build`.

## 4. File locali non versionati

- `.claude/scheduled_tasks.lock` (escluso in `.git/info/exclude`).
- `prototipi/007-pwa-offline/node_modules/` (in `.gitignore`; usato anche da P-008).
- Nessun segreto nel repository. Wrangler è autenticato su questa macchina
  (OAuth, `~/.config/.wrangler/`): `npx wrangler logout` per revocarlo.

## 5. Prossimi passi

1. `/spirale`: revisione di coerenza (iterazione 16), poi Q23 cancellazioni.
2. Prova su telefono vero con `docs/prova-telefono.md` (Q17).
3. Usare le osservazioni sugli impasti veri; esportare il JSON ogni tanto
   (i dati stanno solo nel browser).
4. Impasto reale di teglia con `prototipi/009-foglio-registrazione/foglio.md` (U3):
   se la dose sbaglia oltre il 25%, correggere il fattore in `app/modello.js`.
5. Valutare quali proposte M1–M14 portare nel repository di Spirale.
6. Conferma dell'utente per IOC.

## 6. Decisioni prese

- D1 nessun backend; D2 programma fisso (utente); D3 impasto in grammi
  totali, frigo 4 °C impostabile (utente); soglia ±25% (utente).
- D4 k = 1,19 e D5 tempo equivalente Craig/Gänzle, dalla fonte primaria De
  Santis (U2 confermata).
- D6 staglio teglia all'uscita; D7 PWA statica senza framework; D8 staglio
  tonda all'uscita (senza frigo dopo 30 min), tolta la regola A − 6 h che
  sbagliava 15 righe De Santis su 21.
- D9 interfaccia web per smartphone, file statici senza server (utente).
- D10 Cloudflare Pages via GitHub Actions; D11 prodotto statico in `app/`,
  senza build, test con `node:test` e Playwright.
- D15 temperatura del forno fissa per tipo, solo testo (tonda al massimo
  250–300 °C, teglia 250 °C): pratica comune, da confermare con U3.
- D16 login Telegram OpenID Connect (il widget con hash è legacy), D17
  sincronizzazione con l'esportazione D13 unita da `importa()` (P-010).
- U5: il controllo min–max delle fonti usa la tolleranza ±25% (utente).

## 7. Problemi aperti esterni

- Nessuno; in attesa della conferma di R03.

## 8. Comandi per riprendere

```sh
cd /lab/lievitazione-maturazione-pizza
git switch affinamento
cat docs/affinamento/stato.md
cat docs/affinamento/revisioni/R03.md
prototipi/008-prova-completa/run.sh      # prova completa offline
prototipi/010-login-telegram-d1/run.sh   # login Telegram finto + D1 locale
claude   # poi: /loop /spirale
```
