# Tasks: simulatore-impasto

I punti citati sono quelli del criterio in design.md. Tempo massimo per un singolo file di test: 5 minuti; per la suite: 15.

## 1. Test prima del codice

- [x] 1.1 In `test/simulatore.test.mjs` i punti 1–4 sul modulo, con `import()` dentro i test e le costanti del design; verifica: falliscono tutti perché il modulo non c'è
- [x] 1.2 Nello stesso file i punti 1–9 sulla pagina; verifica: falliscono i controlli della sezione per un'asserzione, non per un tempo scaduto, e passano i controlli di non regressione del punto 8
- [x] 1.3 Riportare in design.md l'esito sul codice com'era; se qualcosa passa o fallisce contro le attese, capire perché prima di scrivere il codice

## 2. Modulo

- [x] 2.1 Scrivere `app/simulatore.js`: ora di «pronto» con fascia, scarto e causa, fuori campo, volume; verifica: punti 1, 2 e 4 sul modulo
- [x] 2.2 Aggiungere il cuore; verifica: punto 3 sul modulo

## 3. Pagina

- [x] 3.1 Sezione in `app/index.html` e `app/ui.js` con gli id del design e lo stato dichiarato prima della prima `rendi()`; verifica: punti 1–5 e 7 sulla pagina
- [x] 3.2 Regola di ciò che resta e ciò che torna, per grammi e cursore; verifica: punto 6
- [x] 3.3 `simulatore.js` nella lista di `app/sw.js`, versione 14 in `sw.js` e `ui.js`, e il test «C19 punto 11» portato a 14; verifica: punto 9
- [x] 3.4 `README.md`: che cosa fa il simulatore e che non è tarato; verifica: rilettura

## 4. Verifica finale

- [x] 4.1 Guasti del punto 10 uno alla volta su una copia di `app/`, poi eliminata; verifica: per ognuno cade almeno un test
- [x] 4.2 `npm test` per intero, una volta; verifica: tutti verdi, nessun altro test esistente modificato (punto 8)
- [x] 4.3 Riportare in design.md l'esito punto per punto e le correzioni fatte strada facendo

## Workflow follow-up

- In `docs/affinamento/stato.md`: riga C20 archiviata e contatore delle change archiviate +1. Q40 e Q43 restano rinviate.
- In `docs/architettura.md`: §3 e §8 (il simulatore è nel prodotto), D27 («il simulatore arriva con C20»). Nessuna nuova D, salvo scelte che vincolano C21.
- Voce «evento» nel diario con «Tocca: D24, D26, D27, CS9, Q40, Q43, C20» e le scelte provvisorie implementate.
- Aggiornare `HANDOFF.md`.
- Commit e push solo su richiesta: la versione 14 si pubblica dopo la prova sul telefono di C18.
