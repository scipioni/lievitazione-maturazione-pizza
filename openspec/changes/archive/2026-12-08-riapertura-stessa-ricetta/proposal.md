# Proposal: riapertura-stessa-ricetta

## Why

Con C13, riaprendo l'app il forno scelto restava fermo e l'impasto ripartiva dall'ora attuale: le ore di frigo si accorciavano e con loro cambiavano lievito e W. L'utente (2026-12-08) vuole invece ritrovare l'ultima ricetta com'era, con aggiornati solo gli orari.

## What Changes

- All'apertura tornano tutti gli ultimi valori, **ore di frigo e di ambiente comprese**: dosi, lievito e W sono quelli dell'ultima volta.
- Cambiano solo gli orari: impasto all'ora attuale (come C5), forno = impasto + le stesse ore, uscita dal frigo di conseguenza.
- Senza ultimi valori validi (prima apertura, o tempo totale 0) resta la regola di C13: forno alle 20:00 del primo giorno con almeno 18 h, 6 h di ambiente.
- Non si salva più l'ora del forno (chiave `impasto:forno` di C13, cancellata all'apertura).
- Il calcolo, le ricette e la sincronizzazione non cambiano.

È la change C14 del piano (`docs/affinamento/stato.md`), richiesta dell'utente. Decisioni: D12 (ultimi valori: torna a contenere solo gli ingressi). Voci Q: nessuna. Domande U aperte lasciate dalla change: nessuna. Condizioni di successo: non ne misura.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `interfaccia-calcolatore`: requisito «Valori predefiniti» (scenario della riapertura).

## Impact

`app/ui.js`, `app/sw.js` (cache `impasto-v9`), `test/interfaccia.test.mjs`, `test/offline.test.mjs`. Nessun cambio a `app/modello.js`, ai dati salvati o al server.
