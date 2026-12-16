# Proposal: orari-cambio-ora

## Why

Quando fra l'impasto e il forno c'è il cambio dell'ora, il programma mostra gli orari spostati di 1 h: con il forno scelto alle 23:07 dopo il passaggio all'ora legale, il programma scrive 22:07 (P-016, `prototipi/016-fasi-guida/ESITO.md`). Le ore di frigo e di ambiente sono già giuste, perché si ricavano dagli istanti; sbagliati sono gli orari scritti, perché si sommano le ore all'ora di casa. Va corretto prima della guida (C17), che userà gli stessi orari.

## What Changes

- Gli orari del programma (impasto, uscita dal frigo, staglio, stesura, accensione, forno), la stima della fine sotto lo slider e «Togli dal frigo» si ricavano dall'istante dell'impasto più le ore reali, scritti nell'ora locale di quell'istante; il giorno («+1 g», «domani») è la differenza di data del calendario.
- Senza cambio dell'ora nulla cambia; con il cambio, il forno mostrato è quello scelto e gli altri orari sono gli istanti reali.
- Il calcolo, le ricette, i dati salvati e la sincronizzazione non cambiano (restano in ore, D21).

È la change C15 del piano (`docs/affinamento/stato.md`), correzione di un difetto del prodotto pubblicato. Decisioni: D21 (orari solo nell'interfaccia), applicata con gli istanti assoluti di D22. Voci Q: Q37 (chiusa con l'evidenza di P-016, implementata qui). Domande U aperte lasciate dalla change: nessuna; scelte provvisorie: nessuna. Condizioni di successo: non ne misura (CS3 riguarda le ore, che non cambiano).

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `interfaccia-calcolatore`: requisiti «Orari assoluti», «Stima della fine» e «Uscita dal frigo accanto allo slider» (scenari del cambio dell'ora).

## Impact

`app/ui.js` (formattazione degli orari), `app/sw.js` e la versione in `ui.js` (cache `impasto-v10`), `test/interfaccia.test.mjs`. Nessun cambio a `app/modello.js`, ai dati salvati o al server.
