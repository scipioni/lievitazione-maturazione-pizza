# HANDOFF — lievitazione-maturazione-pizza

## 1. Stato al 2026-12-16

**Obiettivo**: calcolatore domestico per impasti da pizza (tonda e teglia),
PWA offline su https://impasto-pizza.pages.dev, con quaderno di esperienze
(I1), account facoltativo con Telegram (I2), W consigliato e miscela (I3).
In affinamento con il metodo Spirale (skill 1.14) l'incremento **I4**:
puntata con pieghe prima del frigo, fasi e guida in tempo reale. Specifica
`docs/architettura.md` (bozza 52); traguardi, backlog, domande e rischi in
`docs/affinamento/stato.md`; cronologia in `docs/affinamento/diario.md`.

**Fatto e verificato (I4)**
- U17–U20 decise: guida con l'app aperta (senza avvisi ad app chiusa,
  rischio accettato U19); dose con la puntata come rischio
  accettato fino al primo impasto reale, fatto con la puntata (C11).
- P-014, P-015 `non concluso` (ricette con la puntata senza temperature).
- P-016 `parziale` (`prototipi/016-fasi-guida/run.sh`): fasi dagli eventi
  del modello, guida offline, ricarica, cambio dell'ora; nessun avviso con
  l'app chiusa senza server (solo calendario .ics e schermo acceso). D22.
- P-017 `non concluso` (`prototipi/017-regola-pieghe/run.sh`): scuole e
  manuali non pubblicano i numeri di puntata e pieghe; la guida propone una
  regola provvisoria modificabile, tenuta dall'utente (U20); Q32 rinviata. I criteri 1–4
  del LCA di I4 sono soddisfatti.
- C15 `orari-cambio-ora` (Q37) pubblicata il 2026-12-16 (versione 10, provata sul
  sito con il fuso Europe/Rome).
- C16 `puntata-modello` (D23, Q35) archiviata e pubblicata (versione 11): puntata facoltativa
  nel calcolo (contata a temperatura ambiente dentro le ore di frigo, anche
  nel W: Q35 chiusa), sezione «Puntata con pieghe», evento «In frigo», dati
  (preferite, JSON, CSV, sync, errore stimato); cache `impasto-v11`;
  `npm test` 78/78. Punto 6 del criterio reinterpretato (arrotondamento del
  lievito), scritto nel design.

**Non fatto / non verificato**
- C17 `guida-tempo-reale` archiviata (2026-12-16), **non committata né
  pubblicata**: sezione «Guida passo per passo» (`app/guida.js`), Q38
  chiusa, cache `impasto-v12`, `npm test` 94/94 su Chromium desktop.
- C18 `prova-guida` da fare.
- Q34 (prova d'uso della guida), Q36 (.ics sul
  telefono).
- Da prima: telefono vero (Q17), Telegram vero (Q25), CPU delle Functions
  (Q27), C9 non archiviata, impasto reale (U3, C11).

## 2. Git

- `affinamento` e `main` allineati e pushati fino a ce8337c (C16 e la sua
  pubblicazione). **C17 non committata**: tutto nell'albero di lavoro di
  `affinamento`. **Versione 11 pubblicata il 2026-12-16** e provata sul
  sito con la puntata accesa (fuso Europe/Rome).
- Backup locali della storia per iterazione: `affinamento-pre-squash`,
  `affinamento-pre-squash-i4`.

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

1. Commit di C17 (su richiesta), poi revisione di coerenza con `/spirale`:
   il contatore delle change archiviate è a 3.
2. Pubblicare la versione 12 (su richiesta) e proporre C18 `prova-guida`.
3. Utente: prove dal telefono (Q17 con `docs/prova-telefono.md`, Q25) e
   impasto reale con la puntata (C11).
4. Push solo su richiesta.

## 6. Decisioni prese

Registro completo in `docs/architettura.md` §10 (D1–D23). Ultime: D22,
guida dagli eventi del modello con istanti assoluti, senza server per gli
avvisi (P1, U17); D23, puntata come ingresso facoltativo contata alla
temperatura ambiente dentro le ore di frigo (P-016, U18).

## 7. Problemi aperti esterni

- Nessuno noto.

## 8. Comandi per riprendere

```sh
cd /lab/impasto-pizza && git switch affinamento
npm test                                    # suite del prodotto (Chromium, wrangler)
python3 .claude/skills/spirale/modelli/controlla.py --prototipi-da 13 --diario-da 2026-11-30
python3 .claude/skills/spirale/modelli/controlla.py --contesto   # avvio di un'iterazione
prototipi/016-fasi-guida/run.sh             # fasi e guida (P-016)
prototipi/017-regola-pieghe/run.sh          # regola delle pieghe (P-017)
gh run list -L3                             # deploy
```
