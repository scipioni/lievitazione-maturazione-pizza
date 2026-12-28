# Tasks: grammi-lievito-e-testi

I punti citati sono quelli del criterio in design.md. Tempo massimo per un singolo file di test: 5 minuti; per la suite: 15.

## 1. Test prima del codice

- [x] 1.1 Salvare l'uscita di `calcola` del commit di partenza per i casi del punto 9 come costanti in `test/modello.test.mjs`, e aggiungere lì il test della regola (punto 1); verifica: il punto 9 passa, il punto 1 fallisce
- [x] 1.2 Aggiungere in `test/ricette.test.mjs` i punti 5, 6 e 7 per la parte senza pagina (stima, errore medio, CSV); verifica: falliscono solo le verifiche (F)
- [x] 1.3 Aggiungere in `test/interfaccia.test.mjs` i punti 2, 3, 4, 8, 10 e 11 e la parte di pagina dei punti 5, 6 e 7; verifica: falliscono solo le verifiche (F)
- [x] 1.4 Riportare in design.md l'esito sul codice com'era, verifica per verifica; se una (F) passa o un'altra fallisce, fermarsi e capire perché prima di scrivere il codice

## 2. Grammi di lievito

- [x] 2.1 Aggiungere `grammiDaPesare` in `app/modello.js` senza toccare `calcola`; verifica: punti 1 e 9
- [x] 2.2 Usarla in `app/ui.js` per piano, elenco, dettaglio, classifica e valore proposto in «Lievito usato», con `step="0.01"`; mostrare i grammi dell'osservazione come registrati; verifica: punti 2–5
- [x] 2.3 Aggiornare i due test esistenti sui decimali («arrotondamento e avviso della dose piccola», «la ricetta ricorda il lievito scelto e le quantità»); verifica: passano

## 3. Teglia ed errore della dose

- [x] 3.1 `erroreStimato` in `app/ricette.js` restituisce `null` per la teglia; frase della teglia nell'osservazione; verifica: punti 6 e 7
- [x] 3.2 Portare alla tonda i tre test esistenti che fissano la percentuale su una teglia; verifica: passano, e nessun altro test esistente è cambiato
- [x] 3.3 `README.md`: la stima dell'errore vale per la tonda; verifica: rilettura della sezione «Stato»

## 4. Testi e versione

- [x] 4.1 Aiuto di «Pronta» secondo il tipo, frase del frigo dal programma calcolato, nota sotto la classifica; verifica: punto 8
- [x] 4.2 Versione 13 in `app/sw.js` e `app/ui.js`, con la data; verifica: punto 11
- [x] 4.3 Correggere lo scopo di `openspec/specs/ricette-preferite/spec.md` («senza inviarli altrove») e il contesto di `openspec/config.yaml` («senza server») con l'account e la sincronizzazione facoltativi; verifica: `openspec validate --specs --strict` non dà errori nuovi e `openspec instructions proposal --change grammi-lievito-e-testi --json` legge ancora la configurazione

## 5. Verifica finale

- [x] 5.1 `npm test` per intero, una volta; verifica: tutti verdi (punto 11)
- [x] 5.2 Riportare in design.md l'esito punto per punto del criterio e le correzioni fatte strada facendo

## Workflow follow-up

- In `docs/affinamento/stato.md`: riga C19 archiviata, Q47 e Q48 chiuse e spostate in `stato-archivio.md`, contatore delle change archiviate +1; registrare la scelta sulla teglia e CS5 come domanda U, con la risposta dell'utente.
- In `docs/architettura.md`: D14 e D27 (grammi nel prodotto), CS5 secondo la risposta, §8 (il testo «il prodotto oggi mostra sempre 0,1 g») e §11 (Q47, Q48). Nessuna nuova D.
- Voce «evento» nel diario con «Tocca: D14, D23, D25, D27, D28, CS1, CS5, Q47, Q48, C19».
- Aggiornare `HANDOFF.md`.
- Commit e push solo su richiesta: il push di `main` pubblica il sito, meglio dopo la prova sul telefono di C18, legata alla versione 12.
