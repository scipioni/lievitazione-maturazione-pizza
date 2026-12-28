# Tasks: correzioni-username-e-teglia

I punti citati sono quelli del criterio in design.md. Tempo massimo per un singolo file di test: 5 minuti; per la suite: 15.

## 1. Test prima del codice

- [x] 1.1 `test/finto-telegram.mjs`: un utente può arrivare senza nome; aggiungere in `test/account.test.mjs` i punti 1–4, con il D1 alla sola migrazione 0001 per il punto 2; verifica: falliscono solo le verifiche (F)
- [x] 1.2 Testi attesi della teglia in `test/dati/guida-attesi.mjs` e punti 5 e 6 in `test/guida.test.mjs` e `test/guida-pagina.test.mjs`; verifica: falliscono solo le verifiche (F)
- [x] 1.3 Punto 7 e controllo permanente del punto 8 in `test/modello.test.mjs` e `test/interfaccia.test.mjs`, punto 9 in `test/interfaccia.test.mjs`, punto 10 in `test/simulatore.test.mjs` e `test/interfaccia.test.mjs`, punto 11; verifica: falliscono solo le verifiche (F)
- [x] 1.4 Riportare in design.md l'esito sul codice com'era, verifica per verifica; se una (F) passa o un'altra fallisce, fermarsi e capire perché prima di scrivere il codice

## 2. Username

- [x] 2.1 Togliere lo username da `callback.js`, `io.js`, `server/auth.js` e `app/ui.js`; verifica: `grep -rn username functions server app` non trova nulla e la parte del punto 2 prima della migrazione passa
- [x] 2.2 Aggiungere `migrations/0002_senza_username.sql`, con un commento che dice di applicarla dopo la pubblicazione del codice; verifica: punti 1–4

## 3. Testi

- [x] 3.1 Testi della teglia in `app/guida.js`; verifica: punti 5 e 6
- [x] 3.2 Avviso della dose piccola in `app/modello.js`; aggiornare i test esistenti del punto 11 che lo fissano; verifica: punti 7 e 8 (il confronto con `ed77486` si esegue una volta, con l'esito in design.md)
- [x] 3.3 Aiuto di «Pronta» in `app/ui.js`; verifica: punto 9
- [x] 3.4 Versione 15 in `app/sw.js` e `app/ui.js`, con la data; verifica: punto 11
- [x] 3.5 «segnalazioni» → «osservazioni» nello scopo di `openspec/specs/scambio-dati/spec.md`; verifica: `openspec validate --specs --strict` non dà errori nuovi

## 4. Verifica finale

- [x] 4.1 `npm test` per intero, una volta; verifica: tutti verdi, e nessun test esistente cambiato oltre a quelli del punto 11
- [x] 4.2 Riportare in design.md l'esito punto per punto del criterio e le correzioni fatte strada facendo

## Workflow follow-up

- In `openspec/changes/account-telegram/tasks.md` aggiungere l'attività «migrazione 0002 sul D1 online, dopo la pubblicazione della versione 15 e con l'autorizzazione dell'utente (Q50)».
- In `docs/affinamento/stato.md`: riga C22 archiviata; Q51 e Q52 chiuse e spostate in `stato-archivio.md`; Q50 resta, ridotta alla cancellazione online e assegnata a C9; contatore delle change archiviate +1.
- In `docs/architettura.md`: P2 (codice corretto, cancellazione online in attesa), §7 forno (la guida non dice più il contrario), §11 (Q50–Q52). Nessuna nuova D.
- `docs/prova-telefono.md`: la nota sullo username vale fino alla migrazione online, non fino alla pubblicazione.
- Nuova voce Q (C): con la teglia e fino a 1 h di ambiente, un solo passo dice di far lievitare e subito dopo di stendere.
- Voce «evento» nel diario con «Tocca: P2, D15, D16, D22, D25, D27, Q50, Q51, Q52, C22, C9».
- Aggiornare `HANDOFF.md`, con l'ordine: push, versione 15 online, migrazione.
- Commit e push solo su richiesta.
