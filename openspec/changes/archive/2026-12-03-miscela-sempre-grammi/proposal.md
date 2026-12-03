# Proposal: miscela-sempre-grammi

## Why

L'utente ha segnalato (2026-12-03) che la miscela «non funziona»: inseriti i W delle due farine si aspetta i grammi dell'una e dell'altra. Oggi la pagina li mostra solo quando il W obiettivo sta tra le due farine; negli altri casi scrive una frase («Usa solo la farina…») senza grammi, e con un solo campo compilato non scrive nulla. Il guasto non è stato riprodotto sul sito pubblicato; l'utente ha chiesto di mostrare comunque sempre i grammi di entrambe.

## What Changes

- Con i due W validi la sezione «Ho due farine» mostra **sempre** i grammi di ciascuna farina e il W ottenuto, anche quando una delle due è 0 g.
- Quando l'obiettivo sta fuori dai due W, sotto i grammi resta la spiegazione (la farina da usare da sola è già nell'intervallo, oppure il W consigliato non si raggiunge).
- Con un solo campo W compilato la sezione chiede il W dell'altra farina, invece di restare vuota.
- In fondo alla pagina compare la **versione** dell'app (numero della cache e data), per sapere dal telefono quale copia si sta guardando (richiesta dell'utente, 2026-12-03).
- Il calcolo non cambia: D20 (media pesata, obiettivo il centro, nessuna estrapolazione) resta com'è.

È la change C12 del piano (`docs/affinamento/stato.md`), incremento I3. Decisioni: D20 (invariata). Voci Q: nessuna. Domande U aperte lasciate dalla change: nessuna. Condizioni di successo: non ne misura.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `interfaccia-calcolatore`: requisito «Miscela di due farine nella pagina»; nuovo requisito «Versione visibile».

## Impact

`app/ui.js`, `app/index.html`, `app/sw.js` (versione della cache), `test/interfaccia.test.mjs`, `test/offline.test.mjs`. Nessun cambio a `app/modello.js`, ai dati salvati o al server.
