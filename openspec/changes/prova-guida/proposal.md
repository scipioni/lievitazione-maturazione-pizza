# Proposal: prova-guida

## Why

L'IOC dell'incremento I4 chiede la prova dall'inizio alla fine ripetuta sul prodotto, con lo stesso banco e la stessa soglia (P-016). P-016 è `parziale` anche perché la guida stava in una copia dell'app, e il rischio accettato U19 vale fino a questa prova e a quella sul telefono. C17 ha portato la guida nel prodotto con i suoi test locali, ma non l'ha provata sul sito pubblicato, con lo schermo acceso vero né sul telefono. È la change C18 del piano (`docs/affinamento/stato.md`, sezione «Implementazione»), l'ultima di I4 prima di C11.

## What Changes

- **Solo la prova**, a prodotto congelato (versione 12, pubblicata il 2026-12-16): nessuna modifica a `app/`, `server/`, `functions/` e `migrations/`.
- I punti di P-016 ripetuti sul prodotto:
  - passi e stato su tutto il banco di P-016 (42 casi × 3 inizi e H1–H7);
  - la pagina del **sito pubblicato** con il suo service worker: confini delle fasi senza tocchi, cambio dell'ora, sospensione, ricarica senza rete, ritardo, altro fuso, nuovo avvio, 360 px;
  - il file .ics scaricato dal sito, letto da Python `icalendar`;
  - lo **schermo acceso vero** (Wake Lock) in Chromium con finestra: rilascio con un'altra scheda e nuova richiesta al ritorno.
- La parte che le fonti non decidono (punto 4 di P-016) si misura **sul telefono dell'utente**, Android e iPhone: guida senza rete dall'icona, «Aggiungi al calendario» con gli allarmi (Q36), schermo acceso. La lista è una sezione nuova di `docs/prova-telefono.md`.
- Script della prova in `test/prova-guida/` con un comando unico, fuori da `npm test` perché usa la rete e una finestra.

Decisioni e principi: D22 (guida), D7 (offline con il service worker), D10 (sito pubblicato); P1 (nessun server per gli avvisi). Voci: Q36 (priorità C) si chiude nel design con le risposte del telefono; un «no» diventa una voce o una domanda U, non una correzione in questa change. Q34 (prova d'uso durante un impasto vero) resta a C11. Domande U aperte lasciate dalla change: nessuna. Scelte provvisorie: nessuna nuova; restano U19 (nessun avviso con l'app chiusa) e U20.

Condizioni di successo: CS8 in parte. La prova dice se la guida mostra fase, che cosa fare e conto alla rovescia sul prodotto, anche sul telefono. La misura completa di CS8, durante un impasto vero, è Q34 in C11.

Riga del piano controllata con lo script della skill spirale (0 errori, 0 avvisi, contatore delle change archiviate a 0 dopo la revisione di coerenza dell'iterazione 28): dipende da C17, archiviata e pubblicata; Q36 è assegnata a questa change; nulla di ciò che usa nasce dopo.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

Nessuna: la change è solo una prova e non cambia il comportamento (specifiche saltate, `skip_specs`).

## Impact

Nuovi file in `test/prova-guida/` (script della prova, controllo del .ics con `icalendar` fissato, `run.sh`, `output.txt`); sezione «Guida» in `docs/prova-telefono.md`; esito nel design. Nessun file del prodotto cambia; nessuna dipendenza nuova del prodotto.
