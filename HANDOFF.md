# HANDOFF — lievitazione-maturazione-pizza

## 1. Stato al 2026-11-29 (sera)

**Obiettivo**: calcolatore domestico offline per impasti da pizza (tonda
napoletana e teglia): dosi di farina, acqua, sale, olio, lievito e orari di
staglio/stesura per il programma impasto → frigo → ambiente → forno.
Specifica affinata con il metodo Spirale (`.claude/skills/spirale/`).

**Fatto** (18 iterazioni, specifica `docs/architettura.md` bozza 30, metodo Spirale 1.2):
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

- **incremento I2 (account facoltativo)**: Cloudflare Functions + D1 e login
  Telegram OIDC (scelta dell'utente, U6 confermata); bot, segreti e D1
  `impasto` pronti (U7). Prototipi: P-010 login e sessioni (`confermata`),
  P-011 identità e cancellazioni (`smentita` sull'invio unico, regole D18
  verificate), P-012 trasporto a pezzi (`parziale`: CPU per richiesta da
  misurare su Workers, Q27). LCA di I2 confermato (R05). Change C8
  `ricette-con-id` archiviata; **C9 `account-telegram` implementata e
  provata in locale (46 test), non pubblicata**: mancano le migrazioni sul
  D1 vero, il deploy e la prova con il Telegram vero.
- revisione di coerenza (iterazione 16) e R04 scritta; U8 (rischio su LCA 4
  del prodotto base) decisa dall'utente in un'altra sessione.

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

1. Con l'autorizzazione dell'utente: `npx wrangler d1 migrations apply impasto
   --remote`, poi push di `main` (test e deploy dalla Action; controllare
   che il token permetta il deploy con il binding D1 di `wrangler.toml`).
2. Prova con il Telegram vero dal telefono (Q25), CPU nelle analitiche di
   Cloudflare (Q27); poi archiviare la change C9.
3. Prova su telefono vero con `docs/prova-telefono.md` (Q17).
4. Usare le osservazioni sugli impasti veri; esportare il JSON ogni tanto
   (i dati stanno solo nel browser).
5. Impasto reale di teglia con `prototipi/009-foglio-registrazione/foglio.md` (U3):
   se la dose sbaglia oltre il 25%, correggere il fattore in `app/modello.js`.
6. Valutare quali proposte M1–M14 portare nel repository di Spirale.
7. Conferma dell'utente per IOC.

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
- D16 login Telegram OpenID Connect (il widget con hash è legacy); D17
  sincronizzazione a pezzi con cursore ed epoca (P-012); D18 id stabile,
  registri «vince l'ultimo», date di cancellazione (P-011).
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
prototipi/011-cancellazioni-sync/run.sh  # regole di unione (D18)
prototipi/012-trasporto-sync/run.sh      # trasporto a pezzi (D17)
python3 .claude/skills/spirale/modelli/controlla.py --prototipi-da 11
claude   # poi: /loop /spirale
```
