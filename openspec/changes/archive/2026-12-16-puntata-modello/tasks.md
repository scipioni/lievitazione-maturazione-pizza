# Tasks

## 1. Criterio e test prima del codice

- [x] 1.1 File di test con i risultati di `calcola()` del codice com'era sulla griglia del punto 1 (generato una volta da un worktree a f77aa08, con il comando scritto nel test, e committato prima del codice)
- [x] 1.2 Test dei punti 2–7 in `test/modello.test.mjs`, `test/ricette.test.mjs`, `test/sync.test.mjs`, e del punto 8 in `test/interfaccia.test.mjs`; eseguiti sul codice com'era: ciascuno fallisce su almeno un'asserzione nuova (annotare in design.md)

## 2. Modello

- [x] 2.1 `app/modello.js`: validazione della puntata, conto di D23 in `teq` e nel W, evento `frigo`, nome e dettaglio di `impasto`, avvisi `puntata-indicativa` e `puntata-non-valida`, `puntata` nel risultato; verifica: punti 1–4 verdi
- [x] 2.2 `puntataProposta()`; verifica: punto 5 verde

## 3. Ricette e dati

- [x] 3.1 `app/ricette.js`: `ingressiValidi()` con la puntata, `erroreStimato()` con la puntata, colonne del CSV; verifica: punti 6 e 7 verdi (sincronizzazione compresa)

## 4. Pagina

- [x] 4.1 `app/index.html` e `app/ui.js`: sezione «Puntata con pieghe», proposta all'accensione, ingressi, `imposta()`, «Ripristina», icona del frigo, riepilogo della ricetta; verifica: punto 8 verde
- [x] 4.2 Versione `impasto-v11` in `app/sw.js` e in `ui.js`; `npm test` per intero una volta (punto 9)
- [x] 4.3 Esito del criterio punto per punto e correzioni fatte strada facendo in design.md

## Workflow follow-up

- `docs/affinamento/stato.md`: riga C16 archiviata, Q35 chiusa (in archivio) con il rimando al design, contatore delle change archiviate; nessuna D nuova, D23 estesa con l'evento `frigo` che usa C17.
- `docs/architettura.md`: §6 senza il [da verificare] di Q35, D23 con l'evento `frigo` e i limiti della puntata (0,5–3 h, 0–6 serie, 10–45 min), dove il codice se n'è discostato.
- Voce «evento» nel diario con «Tocca: D23, D5, D13, D19, Q35, C16» e le scelte provvisorie implementate (U18, U20); riga per Q35 chiusa per annotazione.
- Commit e push solo su richiesta dell'utente.
