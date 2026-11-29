# Proposta: modello-calcolo

## Why

L'architettura (LCA, R03) fissa un modello di calcolo provato sui prototipi
P-002, P-003, P-006, P-008: serve come modulo del prodotto, isolato e
provato senza browser, su cui costruire interfaccia e PWA. Riga **C1** del
piano delle change in `docs/affinamento/stato.md`.

## What Changes

- Nuovo modulo ES `app/modello.js`, senza dipendenze: dagli ingressi di §4
  calcola farina, acqua, sale, olio, lievito fresco, secco attivo e
  istantaneo, la sequenza oraria (frigo, uscita, staglio, stesura, forno) e
  gli avvisi.
- Test con `node:test` sul banco di P-008 (21 righe De Santis, 3 ricette di
  teglia, orari) e sui casi limite.
- Implementa D2, D3, D4, D5, D6, D8, D11; principi P3, P4, P6.
- Voci Q: Q4 e Q5 rinviate (U3), Q10 e Q16 chiuse con un avviso.

## Capabilities

### New Capabilities

- `calcolo-impasto`: dosi degli ingredienti, conversioni tra lieviti,
  orari di staglio e stesura e avvisi a partire dagli ingressi dell'utente.

### Modified Capabilities

Nessuna.

## Impact

- Nuovi file: `app/modello.js`, `test/modello.test.mjs`, `package.json`
  (script di test, nessuna dipendenza per questa change).
- Nessun effetto sul sito pubblicato finché C3 non pubblica `app/`.
