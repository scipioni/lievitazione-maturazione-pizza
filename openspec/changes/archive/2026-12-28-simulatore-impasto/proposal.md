# Proposal: simulatore-impasto

## Why

Il calcolatore dice quanto lievito pesare perché l'impasto sia pronto all'ora del forno, ma non che cosa succede con i grammi che si pesano davvero: la bilancia arrotonda, o si decide di metterne di più o di meno. Chi impasta vuole anche sapere a che punto sarà il volume a una certa ora. Le regole sono decise e provate su una copia dell'app (P-021, `prototipi/021-prova-simulatore/ESITO.md`, `parziale`); con C19 il piano mostra già i grammi da cui il simulatore parte.

## What Changes

- Nuova sezione «Simulatore dell'impasto» nella pagina, sotto il piano e la guida, per la **tonda**; per la teglia dice che non è disponibile.
- Dai grammi di lievito pesati (proposti uguali a quelli del piano, modificabili) mostra l'ora in cui l'impasto è raddoppiato, con la sua fascia.
- Se quell'ora dista più di 15 min dal forno dice di quanto e perché: arrotondamento o grammi cambiati.
- Volume a un'ora scelta con un cursore, come fascia tra 1× e 2×, poi «più del doppio».
- Temperatura stimata al cuore, allo staglio e al forno, a parte: non cambia l'ora.
- Avviso a parole sulla tenuta della farina, avviso fuori dal campo del modello e, sempre, la nota che la simulazione non è tarata su impasti reali.
- Scrivere il W di una farina non cancella i grammi scritti; cambiare i grammi non sposta l'ora scelta con il cursore (due difetti trovati in P-021).
- Il calcolo del piano non cambia e nulla di nuovo si salva, si esporta o si invia.

È la change C20 del piano (`docs/affinamento/stato.md`), incremento I5, dopo il suo LCA (R09). Dipende da C19, archiviata. Decisioni: D24, D26, D27; vincoli D7, D11, D19. Voci Q: Q40 e Q43, rinviate alla taratura con il rischio accettato dall'utente. Domande U aperte: nessuna. Scelte provvisorie: la fascia del volume (D24) e il cuore (D26) vengono da letteratura e non da impasti reali, e la pagina lo dice. Condizioni di successo: costruisce CS9; la misura sul prodotto è la change C21, `prova-simulatore` (rischio accettato U22 fino ad allora).

## Capabilities

### New Capabilities

- `simulatore-impasto`: simulazione della lievitazione della tonda dai grammi di lievito pesati (ora di «pronto», volume, cuore), con i suoi limiti dichiarati.

### Modified Capabilities

Nessuna: piano, ricette, osservazioni, file esportati e uso offline restano come sono.

## Impact

Nuovo `app/simulatore.js` (modulo puro); `app/index.html` e `app/ui.js` (sezione); `app/sw.js` (file nuovo, versione 14); nuovo `test/simulatore.test.mjs` e il numero di versione in `test/interfaccia.test.mjs`; `README.md`. Nessun cambio a `app/modello.js`, `app/ricette.js`, server o dipendenze.
