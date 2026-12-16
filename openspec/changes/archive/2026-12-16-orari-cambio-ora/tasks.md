# Tasks

## 1. Test prima del codice

- [x] 1.1 In `test/interfaccia.test.mjs` un contesto con `timezoneId: 'Europe/Rome'` e i casi 1–7 del criterio (design.md), con le attese letterali e l'esaminatore indipendente del punto 2; verifica: i test esistono e girano con `node --test --test-timeout=120000 test/interfaccia.test.mjs`
- [x] 1.2 Eseguire i casi 1–7 sul codice com'era: ognuno fallisce da solo; annotare in design.md le differenze di ogni caso (punto 3)

## 2. Correzione

- [x] 2.1 In `app/ui.js` un solo passaggio ore → istante (inizio + ore reali) usato da `orario()` e `fine()`, con i giorni contati sulle date locali; senza ora d'impasto resta «+N h»; verifica: casi 1–7 verdi
- [x] 2.2 Versione `impasto-v10` in `app/sw.js` e in `ui.js`; verifica: il test della versione in fondo alla pagina passa

## 3. Verifica finale

- [x] 3.1 `npm test` per intero, una volta, con il tempo massimo del `package.json`; verifica: tutti verdi (punti 4 e 5)
- [x] 3.2 Riportare in design.md l'esito punto per punto del criterio e le correzioni fatte strada facendo

## Workflow follow-up

- Aggiornare in `docs/affinamento/stato.md` la riga C15 (archiviata) e il contatore delle change archiviate; nessuna nuova D (D21 con gli istanti di D22).
- Togliere dalla specifica (§11) la riga del difetto degli orari al cambio dell'ora.
- Voce «evento» nel diario dell'affinamento con «Tocca: D21, Q37, C15».
- Commit e push solo su richiesta dell'utente (il push di `main` pubblica il sito).
