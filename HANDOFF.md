# HANDOFF — lievitazione-maturazione-pizza

## 1. Stato al 2026-11-30

**Aggiornamento del 2026-12-15**: skill Spirale dalla 1.5 alla 1.14, portata
dalla sessione del metodo (`/lab/spirale`): solo procedura, nessuna modifica
al prodotto né alla specifica. `progetto.md` ha il profilo, la sezione «Harness» e
quattro voci nuove sulla prova dall'inizio alla fine (garanzie, scorta,
scala, prova a secco), compilate dai file e **da rivedere** alla prossima
revisione di coerenza; `openspec/config.yaml` con le regole attuali. Script
di controllo: 0 errori, 0 avvisi. `npm test` non rilanciato (nessun file del
prodotto toccato). Un commit su `affinamento`, non pushato. La cartella del
progetto ora è `/lab/impasto-pizza`.

**Aggiornamento del 2026-12-08 (3)**: revisione di coerenza (iterazione 21)
fatta: specifica bozza 39, nuova D21 (orari solo nell'interfaccia, ricette
in ore), contatore delle change azzerato. Poi l'utente ha deciso U14, U15,
U16 come raccomandato e confermato R06 (aggiornata al 2026-12-08): CS4
rischio accettato fino a C11, nuova CS7 sul W (misura Q29 in C11), **IOC di
I3 raggiunto**; specifica bozza 40. Nessuna revisione d'impegno in attesa:
il ciclo /spirale è libero.

**Aggiornamento del 2026-12-08 (2)**: change C14 `riapertura-stessa-ricetta`
archiviata e pubblicata (cache `impasto-v9`, Action verde, provata sul sito
vero da browser): riaprendo l'app torna l'ultima ricetta con le sue ore di
frigo e di ambiente, impasto adesso e forno spostato delle stesse ore. 60
test verdi.

**Aggiornamento del 2026-12-08**: change C13 `ora-forno-maturazione`
(richiesta dell'utente) archiviata e pubblicata: giorno e ora del forno al
posto delle ore di frigo e di ambiente, slider della maturazione con «Togli
dal frigo» accanto; lievito, W e programma seguono. Calcolo, ricette e
sincronizzazione invariati. Action verde al secondo tentativo (test dello
slider reso robusto), sito con cache `impasto-v8` e «versione 8 · 8 dic
2026», provato da browser sul sito vero; **non provato dal telefono** (Q17).
59 test verdi. Contatore delle change archiviate dall'ultima revisione di
coerenza: 2 (alla terza la revisione è dovuta).

**Aggiornamento del 2026-12-03**: skill Spirale alla versione 1.5; iterazione
19 (P-013, `parziale`): incremento I3, W consigliato e miscela di due farine,
solo nella specifica (bozza 33, D19, D20), nulla nell'app. U12 e U13 decise (i W si salvano con
la ricetta; rischio della regola accettato): LCA di I3, bozza 35. Change C10
`farina-w-miscela` implementata, archiviata e pubblicata (Action verde, sito
con cache `impasto-v6` e sezione «Ho due farine»); non provata dal telefono.
Change C12 `miscela-sempre-grammi` archiviata (segnalazione dell'utente: la
miscela «non funziona», non riprodotta online): grammi di entrambe le farine
sempre visibili, invito con un solo W, versione in fondo alla pagina (cache
`impasto-v7`); 58 test verdi. I W che l'utente aveva inserito restano ignoti. Lo stato del prodotto
qui sotto è quello del 30 novembre, non riverificato.

**Obiettivo**: calcolatore domestico per impasti da pizza (tonda e teglia),
offline sul telefono, con quaderno di esperienze (I1) e account facoltativo
con Telegram per ritrovare le ricette su più dispositivi (I2). Specifica con
il metodo Spirale 1.2: `docs/architettura.md` (bozza 32), stato e backlog in
`docs/affinamento/stato.md`, diario in `docs/affinamento/diario.md`.

**Fatto e verificato**
- Online su https://impasto-pizza.pages.dev: calcolo, forno, ricette con id e
  cancellazioni con data (C8), osservazioni, analisi, JSON/CSV, PWA offline.
- Traguardi: LCA e IOC del prodotto base (rischio accettato U8 fino
  all'impasto reale); LCA di I1; LCA di I2 (R05, rischio accettato U11).
- Prototipi I2: P-010 login (`confermata`), P-011 cancellazioni
  (`smentita` sull'invio unico, regole D18 ok), P-012 trasporto
  (`parziale`: CPU per richiesta, Q27).
- C9 `account-telegram` pubblicata il 2026-11-29: migrazione 0001 applicata
  al D1 `impasto`, Action verde (46 test, compresa la prova con wrangler,
  D1 locale e finto Telegram). Dall'esterno: `/api/io` → 401,
  `/api/auth/login` → pagina «Telegram Authorization» del bot.

**Non fatto / non verificato**
- Primo accesso con il Telegram vero dal telefono (Q25): non provato.
  Se fallisce dopo la conferma su Telegram, prima ipotesi: il Client Secret
  su Cloudflare.
- CPU reale delle Functions sul piano gratuito (Q27): non misurata.
- Change C9 non archiviata (tasks 4.3, 4.4 aperti).
- Telefono vero (Q17), impasto reale di teglia (U3, da cui Q4, Q5).

## 2. Git

- `affinamento`: sopra 3b0a784 (C10) i commit della nota di pubblicazione,
  della revisione di coerenza (iterazione 20, R06), di C12, di C13 (con la
  correzione del test dello slider) e di C14. `main` = 9229b1b (pubblicato,
  2026-12-08); su `affinamento` resta in più solo il commit del diario e di
  questa nota, non pushato. `main` si porta
  su `affinamento` a ogni pubblicazione: controllare con `git status -sb` e
  `gh run list -L1` se l'ultimo push è arrivato e l'Action è verde.
- `affinamento-pre-squash`: backup locale della storia per iterazione.

## 3. In esecuzione

- Nulla in locale (nessun wrangler o finto Telegram attivo; i container Docker
  della macchina appartengono ad altri progetti).
- Online: Cloudflare Pages `impasto-pizza` con Functions e D1 `impasto` (WEUR).

## 4. File locali non versionati e segreti

- Segreti: `TG_CLIENT_SECRET` solo tra le variabili cifrate del progetto
  Pages; token Cloudflare nei secret di GitHub. Nulla nel repository.
- Wrangler autenticato via OAuth su questa macchina (`~/.config/.wrangler/`,
  permessi ampi sull'account): `npx wrangler logout` quando non serve più.
- `.wrangler/`, `.dev.vars`, `node_modules/`, `app/stile.css`: ignorati.

## 5. Prossimi passi

1. Utente: dal telefono provare C13 e C14 (slider col dito, selettori di
   giorno e ora, «Togli dal frigo» leggibile, riapertura con la stessa
   ricetta), insieme alla prova di Q17 (`docs/prova-telefono.md`).
2. Utente: accesso con Telegram dal telefono, poi da un secondo dispositivo;
   controllare che ricette e cancellazioni si sincronizzino (Q25).
3. CPU delle Functions nelle analitiche Cloudflare (Q27); se oltre 10 ms,
   ridurre pezzi e budget in `server/sync.js` e `app/sincronia.js`.
4. Archiviare la change C9 con `openspec archive account-telegram -y` e
   aggiornare `stato.md`; poi push di `affinamento` su `main`.
5. Impasto reale di teglia (C11: misura CS4, CS7 e la dose fuori campione) (U3) con il foglio di
   `prototipi/009-foglio-registrazione/` o con le osservazioni dell'app.

## 6. Decisioni prese

Registro completo in `docs/architettura.md` §10 (D1–D18). Le ultime:
- D16 login Telegram OpenID Connect (codice + PKCE); il widget con hash è legacy.
- D17 sincronizzazione a pezzi (128 KB) con cursore ed epoca, budget di unione,
  orologio corretto dal server e logico.
- D18 id stabile; nome, contenuto ed esistenza «vince l'ultimo»; date di
  cancellazione; un backup importato ripristina ciò che contiene.
- C8 e C9 separate (piano in `stato.md`); `wrangler.toml` è la
  configurazione del progetto Pages (binding `DB`, `TG_CLIENT_ID`).

## 7. Problemi aperti esterni

- Nessuno noto. Nessun'altra sessione attiva sul progetto (ListAgents).

## 8. Comandi per riprendere

```sh
cd /lab/impasto-pizza && git switch affinamento
npm test                                    # 58 test (Chromium, wrangler)
python3 .claude/skills/spirale/modelli/controlla.py --prototipi-da 13 --diario-da 2026-11-30
python3 .claude/skills/spirale/modelli/controlla.py --contesto   # avvio di un'iterazione
prototipi/013-w-consigliato-miscela/run.sh  # regola del W e miscela (P-013)
npx wrangler d1 execute impasto --remote --command "SELECT count(*) FROM utenti"
gh run list -L3                             # deploy
```
