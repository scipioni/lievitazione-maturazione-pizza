# HANDOFF — lievitazione-maturazione-pizza

## 1. Stato al 2026-12-29

**Versione 19** (C24, D29, D30), push su `main` il 2026-12-29: simulatore anche per la teglia,
colonne e grafici su desktop, programma in scala anche sul
telefono, ore sempre a 24 ore, fascia del volume marrone invece che rossa. Suite 396 su 396 in locale; provata solo su Chromium, non sul
telefono. Rischio della teglia senza impasto reale accettato (U27) fino a C11. Esito del
deploy: `gh run list -L3`.

**Obiettivo**: calcolatore domestico per impasti da pizza (tonda e teglia), PWA
offline su https://impasto-pizza.pages.dev, versione 15 online dal 2026-12-28, poi le versioni 16–19.
In corso l'incremento **I5**, simulatore dell'impasto (tonda), con il metodo
Spirale (skill 1.15). Specifica `docs/architettura.md` (bozza 70); traguardi,
backlog, domande e rischi in `docs/affinamento/stato.md`; cronologia in
`docs/affinamento/diario.md`.

**Fatto e verificato**
- I5: LCA raggiunto; C19, C20, C21 e C22 archiviate e pubblicate. Suite 364 su
  364 in locale e nella GitHub Action.
- CS9 misurata sul prodotto (C21, verdetto `parziale`, limite accettato con U24).
- Username Telegram tolti dal codice e dal D1 online (C22, migrazione 0002
  applicata il 2026-12-28): utenti, sessioni e ricette nello stesso numero di prima.

**Non fatto / non verificato**
- Telefono, tutto sulla versione 15: guida (C18, Q36), simulatore e uso in
  generale (Q17), accesso con il Telegram vero (Q25).
- IOC di I5: mancano la prova d'uso sul telefono (Q17) e la conferma dell'utente.
- Nessun impasto reale (U3): dose della teglia, puntata e simulatore mai tarati
  (Q30, Q31, Q40, Q43, Q46, Q49).
- CPU delle Functions (Q27). Change aperte: `prova-guida` (C18, 4/5) e
  `account-telegram` (C9, 13/15).
- Q53 (C), aperta: teglia con al massimo 1 h di ambiente, un solo passo della
  guida dice di far lievitare e subito dopo di stendere.

## 2. Git

- `main`, `origin/main` e `affinamento` allo stesso commit, quello della versione 19. Il push di
  `main` ripubblica il sito.
- Rami di backup solo locali: `affinamento-pre-squash`, `-i4` e `-i5`. **Non
  cancellare `affinamento-pre-squash-i5`**: ha i commit citati nei documenti, e
  `test/prova-simulatore/run.sh` usa cef87ca e f3369fd.

## 3. In esecuzione

- Nulla in locale per questo progetto (i container `kamelia-*` sono di un altro).
- Online: Cloudflare Pages `impasto-pizza` con Functions e D1 `impasto` (WEUR).

## 4. File locali non versionati e segreti

- `TG_CLIENT_SECRET` solo tra le variabili cifrate di Pages; token Cloudflare nei
  secret di GitHub. Wrangler autenticato via OAuth su questa macchina:
  `npx wrangler logout` quando non serve più.
- Ignorati: `.wrangler/`, `.dev.vars`, `node_modules/`, `app/stile.css`, .ics di P-016.

## 5. Prossimi passi

1. Utente: le tre liste di `docs/prova-telefono.md` su Android e iPhone, annotando
   la versione. Poi registrare le risposte in C18 e C9 (attività 4.3).
2. **Prima dell'impasto**: proporre C11 `prova-impasto-reale` con OpenSpec, perché
   il criterio va scritto prima della prova.
3. Utente: impasto in teglia senza puntata (C11), con
   `prototipi/019-segno-raddoppio/foglio.md`; poi la tonda con puntata e guida (C23).

## 6. Decisioni prese

- Registro con i perché in `docs/architettura.md` §10 (D1–D30); domande decise
  (fino a U26) in `docs/affinamento/stato-archivio.md`.
- **Non tornare online a una versione prima della 15**: legge la colonna
  `username`, che non c'è più, e l'account si romperebbe.

## 7. Problemi aperti esterni

- Nessuno noto.

## 8. Comandi per riprendere

```sh
cd /lab/impasto-pizza && git switch affinamento
npm test                                    # suite del prodotto (~3 min)
python3 .claude/skills/spirale/modelli/controlla.py --prototipi-da 13 --diario-da 2026-11-30
python3 .claude/skills/spirale/modelli/controlla.py --contesto   # avvio di un'iterazione
gh run list -L3                             # deploy
```
