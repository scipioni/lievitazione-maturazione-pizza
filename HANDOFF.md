# HANDOFF — lievitazione-maturazione-pizza

## 1. Stato al 2026-12-28

**Obiettivo**: calcolatore domestico per impasti da pizza (tonda e teglia),
PWA offline su https://impasto-pizza.pages.dev (versione 12; la 15 è solo nel codice). In corso
l'incremento **I5**, simulatore dell'impasto (tonda), con il metodo Spirale
(skill 1.15). Specifica `docs/architettura.md` (bozza 68); traguardi, backlog,
domande e rischi in `docs/affinamento/stato.md`; cronologia in
`docs/affinamento/diario.md`.

**Fatto**
- I5 · LCA raggiunto (R09 confermata): volume come fascia (P-018), «pronto» da
  fine impasto con due letture (P-019), cuore a parte (P-020), prova su una
  copia dell'app (P-021 `parziale`, rischio accettato U22).
- Revisioni di coerenza alle iterazioni 33 (R10) e 36 (R11), confermate; U25 e
  U26 decise: «pronto» della teglia a giudizio, prima la teglia e poi la tonda.
- «Pronto» per la teglia (P-022 `parziale`, D28): almeno 2× dei panetti dallo
  staglio, da annotare e non da usare per correggere la dose (Q49).
- C19 `grammi-lievito-e-testi` archiviata (versione 13): lievito a 0,01 g sotto
  1 g, centesimi nelle osservazioni, testi, nessuna stima dell'errore per la
  teglia (U23).
- C20 `simulatore-impasto` archiviata (versione 14): sezione per la tonda, modulo
  `app/simulatore.js`. Suite 323 su 323; C19 e C20 non provate su un telefono.
- C21 `prova-simulatore` archiviata: CS9 misurata sul prodotto (980 su 999 entro
  un'ora, 19 spiegati), verdetto `parziale` con il limite accettato (U24); U22 chiuso.
- C22 `correzioni-username-e-teglia` archiviata (versione 15): il codice non salva
  più lo username; testi della guida per la teglia; avviso della dose piccola sul
  lievito scelto, con i grammi di soluzione. Suite 364 su 364, solo in locale.
- I4 (puntata e guida) pubblicato; C18 prova la guida sul sito, punti 0–4 sì.

**Non fatto / non verificato**
- **Il server online salva ancora lo username Telegram** (Q50) e la guida online
  sbaglia il preriscaldo della teglia: corretti nel codice (C22), non pubblicati.
  Dopo il push serve anche la migrazione 0002 sul D1 online (C9, attività 4.5).
- IOC di I5: mancano la prova d'uso sul telefono (Q17, versione 15) e la
  conferma dell'utente.
- L'app pubblicata ha ancora i difetti corretti da C19 e C22, fino al push.
- Simulatore mai tarato su impasti reali (Q40, Q43, Q46, Q49).
- Telefono: guida (C18, Q36), uso in generale (Q17), Telegram vero (Q25). CPU
  delle Functions (Q27); C9 non archiviata. Impasti reali (U3, C11 e C23).

## 2. Git

- `affinamento` e `main` allineati: I5, P-018–P-022 e C19–C22 uniti in un solo commit
  dopo 56d6be5. Il push di `main` ripubblica il sito.
- Backup locali: `affinamento-pre-squash`, `affinamento-pre-squash-i4`,
  `affinamento-pre-squash-i5`. **Non cancellare l'ultimo**: contiene i commit citati nei
  documenti (da 8617a6c a d1511ca), e `test/prova-simulatore/run.sh` usa cef87ca e f3369fd.

## 3. In esecuzione

- Nulla in locale. Online: Cloudflare Pages `impasto-pizza` con Functions e
  D1 `impasto` (WEUR).

## 4. File locali non versionati e segreti

- `TG_CLIENT_SECRET` solo tra le variabili cifrate di Pages; token Cloudflare
  nei secret di GitHub. Wrangler autenticato via OAuth su questa macchina:
  `npx wrangler logout` quando non serve più.
- Ignorati: `.wrangler/`, `.dev.vars`, `node_modules/`, `app/stile.css`,
  gli .ics generati da P-016.

## 5. Prossimi passi

1. Utente: `docs/prova-telefono.md`, lista della guida (C18), con la 12 online.
2. Push di C19–C22, solo su richiesta (prima proporre lo squash). Poi, **in
   quest'ordine**: controllare che il sito serva la versione 15; con
   l'autorizzazione dell'utente `npx wrangler d1 migrations apply impasto --remote`
   (prima del deploy romperebbe l'account); controllare l'accesso.
3. Utente: liste «Account» e «Simulatore» di `docs/prova-telefono.md` (Q25, Q17).
4. Utente, con la versione 15: impasti reali con
   `prototipi/019-segno-raddoppio/foglio.md`, prima la teglia (C11), poi la tonda (C23).

## 6. Decisioni prese

Registro completo con i perché in `docs/architettura.md` §10 (D1–D28). Di I5:
D24 volume come fascia, D25 due letture del raddoppio, D26 temperature
nominali e cuore a parte, D27 ora di «pronto» dai grammi pesati.

## 7. Problemi aperti esterni

- Nessuno noto.

## 8. Comandi per riprendere

```sh
cd /lab/impasto-pizza && git switch affinamento
npm test                                    # suite del prodotto (Chromium, wrangler)
python3 .claude/skills/spirale/modelli/controlla.py --prototipi-da 13 --diario-da 2026-11-30
python3 .claude/skills/spirale/modelli/controlla.py --contesto   # avvio di un'iterazione
prototipi/021-prova-simulatore/run.sh       # prova di P-021 (~5 min): solo con l'app al commit 9ca103f
test/prova-simulatore/run.sh                # prova del simulatore sul prodotto (C21, ~12 min): codice di cef87ca
test/prova-guida/run.sh                     # prova della guida (C18): solo finché online c'è la 12
gh run list -L3                             # deploy
```
