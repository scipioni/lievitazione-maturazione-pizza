# Proposal: prova-simulatore

## Why

L'IOC dell'incremento I5 chiede la prova dall'inizio alla fine ripetuta sul prodotto, con lo stesso banco e la stessa soglia. P-021 è `parziale` perché il simulatore stava in una copia dell'app, con i valori messi da script e senza account; il rischio accettato U22 vale fino a questa prova. C20 ha portato il simulatore nel prodotto con 12 casi a mano: CS9 non è ancora misurata sul prodotto. È la change C21 del piano (`docs/affinamento/stato.md`), l'ultima di I5.

## What Changes

- **Solo la prova**, a prodotto congelato (commit cef87ca, versione 14): nessuna modifica a `app/`, `server/`, `functions/` e `migrations/`.
- I cinque punti di P-021 sul prodotto, con gli stessi 999 casi, soglie, casi modificati, bordi, casi aggiunti dal revisore e varianti sbagliate.
- Tre parti nuove:
  - 12 programmi mai usati prima (36 casi);
  - valori **digitati** con la tastiera e cursori mossi con mouse e tasti;
  - accesso con il finto Telegram: niente del simulatore nei dati salvati o inviati.
- Sezione «Simulatore (C21, Q17)» in `docs/prova-telefono.md`: la prova d'uso dell'utente sul telefono.
- Script in `test/prova-simulatore/` con un comando unico, fuori da `npm test` perché dura minuti.

Decisioni: D24, D26, D27 (regole provate), D7 (offline), D17 (sincronizzazione). Voci Q: Q17 (rinviata, all'utente), la parte sul simulatore. Resta così dopo la change, perché le risposte dal telefono richiedono la versione 14 pubblicata, e la pubblicazione aspetta la prova di C18. Domande U aperte: nessuna; il rischio accettato con U22 si chiude solo con esito `confermata`. Scelte provvisorie: nessuna nuova; restano quelle di D24 e D26, non tarate (Q40, Q43).

Condizioni di successo: misura **CS9** sul prodotto. È coerenza tra due calcoli, non una verifica su un impasto reale.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

Nessuna: la change è solo una prova e non cambia il comportamento (specifiche saltate, `skip_specs`).

## Impact

Nuovi file in `test/prova-simulatore/`; una sezione in `docs/prova-telefono.md`; esito nel design. Nessun file del prodotto cambia, nessuna dipendenza nuova.
