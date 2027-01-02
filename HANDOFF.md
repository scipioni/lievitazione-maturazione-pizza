# HANDOFF — lievitazione-maturazione-pizza

## 1. Stato al 2026-12-29

**Obiettivo**: calcolatore domestico per impasti da pizza (tonda e teglia), PWA
offline su https://impasto-pizza.pages.dev. In corso l'incremento **I5**,
simulatore dell'impasto, con il metodo Spirale (skill 1.15). Specifica
`docs/architettura.md` (bozza 70); traguardi, backlog, domande e rischi in
`docs/affinamento/stato.md`; cronologia in `docs/affinamento/diario.md`.

**Fatto e verificato**
- **Versione 19 online** dal 2026-12-29: GitHub Action riuscita, file principali
  del sito uguali a quelli locali, suite 396 su 396 in locale.
- Versioni 16–19 (C24, D29, D30), senza change OpenSpec: simulatore anche per la
  teglia, colonne e grafici su desktop, programma in scala, ore a 24 ore.
  Dose, orari e dati salvati non sono cambiati.
- I5: LCA raggiunto; C19–C22 archiviate e pubblicate. CS9 misurata sul prodotto
  (C21, verdetto `parziale`, limite accettato con U24).

**Non fatto / non verificato**
- Telefono vero, mai provato: guida (C18, Q36), simulatore, programma in scala e
  uso in generale (Q17), accesso con il Telegram vero (Q25). Finora solo Chromium.
- `docs/prova-telefono.md` non copre il simulatore della teglia né le novità 16–19.
- IOC di I5: mancano la prova d'uso sul telefono (Q17) e la conferma dell'utente.
- Nessun impasto reale (U3): dose della teglia, puntata e simulatore mai tarati
  (Q30, Q31, Q40, Q43, Q46, Q49). Per la teglia rischio accettato (U27) fino a C11.
- Test del ricalcolo (100 ms): margine stretto a macchina carica (77–84 ms).
- CPU delle Functions (Q27). Change aperte: `prova-guida` (C18, 4/5) e
  `account-telegram` (C9, 13/15). L'avviso di
  `controlla.py` su C24 senza cartella è atteso.
- Minori: Q53 (guida della teglia con poco ambiente); il campo «Data» delle
  osservazioni segue ancora la lingua del browser.

## 2. Git

- `main`, `origin/main` e `affinamento` allo stesso commit: la versione 19
  (`596557a`) più questa nota.
- Il push di `main` ripubblica il sito.
- Rami di backup solo locali: `affinamento-pre-squash`, `-i4` e `-i5`. **Non
  cancellare `affinamento-pre-squash-i5`**: ha i commit citati nei documenti, e
  `test/prova-simulatore/run.sh` usa cef87ca e f3369fd.

## 3. In esecuzione

- Nessun processo locale. Questo progetto non usa container: quelli attivi sulla
  macchina sono di altri, non toccarli.
- Online: Cloudflare Pages `impasto-pizza` con Functions e D1 `impasto` (WEUR).

## 4. File locali non versionati e segreti

- `TG_CLIENT_SECRET` solo tra le variabili cifrate di Pages; token Cloudflare nei
  secret di GitHub. Wrangler autenticato via OAuth su questa macchina:
  `npx wrangler logout` quando non serve più.
- Ignorati: `.wrangler/`, `.dev.vars`, `node_modules/`, `app/stile.css`, .ics di P-016.

## 5. Prossimi passi

1. Aggiungere a `docs/prova-telefono.md` il simulatore della teglia e le novità
   16–19; poi l'utente fa le liste su Android e iPhone, annotando la versione.
   Registrare le risposte in C18 e C9 (attività 4.3).
2. **Prima dell'impasto**: proporre C11 `prova-impasto-reale` con OpenSpec, perché
   il criterio va scritto prima della prova.
3. Utente: impasto in teglia senza puntata (C11), con
   `prototipi/019-segno-raddoppio/foglio.md`; poi la tonda con puntata e guida (C23).

## 6. Decisioni prese

- Registro con i perché in `docs/architettura.md` §10 (D1–D30); domande decise
  (fino a U27) in `docs/affinamento/stato-archivio.md`.
- **Non tornare online a una versione prima della 15**: legge la colonna
  `username`, che non c'è più, e l'account si romperebbe.
- Colori del grafico: il rosso sembrava un pericolo. Marrone della fascia e verde
  di «pronto» si confondono per i daltonici: accettato, li distingue la forma.

## 7. Problemi aperti esterni

- Nessuno noto.

## 8. Comandi per riprendere

```sh
cd /lab/impasto-pizza && git switch affinamento
npm test                                    # suite del prodotto (~3 min)
python3 ~/.claude/skills/spirale/modelli/controlla.py --prototipi-da 13 --diario-da 2026-11-30
python3 ~/.claude/skills/spirale/modelli/controlla.py --contesto   # avvio di un'iterazione
gh run list -L3                             # deploy
```
