# Tasks

## 1. Criterio e test prima del codice

- [x] 1.1 Revisione del criterio di accettazione da un sottoagente nuovo (Opus 5.5, 20 difetti), correzioni nel design prima del codice
- [x] 1.2 Test dei punti 2, 3, 6 e 8 in `test/guida.test.mjs`; dei punti 4–8 nella pagina in un nuovo `test/guida-pagina.test.mjs` (sincronizzazione con `page.route`); casi a mano del punto 2 (b) scritti prima del codice; eseguiti sul codice com'era: ciascuno fallisce (annotare in design.md)
- [x] 1.3 Varianti sbagliate come sostituzioni di testo su una copia di `app/` (mai il prodotto), con il punto che ciascuna deve far fallire

## 2. Guida

- [x] 2.1 `app/guida.js`: tabella dei testi (Q38), `passi`, `stato`, `conto`, `ics`; verifica: punti 2, 3, 6 e 8 verdi
- [x] 2.2 `app/index.html` e `app/ui.js`: sezione «Guida passo per passo», avvio, impasto in corso, aggiornamento con timer e `visibilitychange`, calendario, schermo acceso, termina; verifica: punti 4, 5 e 7 verdi
- [x] 2.3 `app/sw.js` con `guida.js` e cache `impasto-v12`, `VERSIONE.n` 12 in `ui.js`; CSS rigenerato
- [x] 2.4 Il .ics di H1 letto una volta da Python `icalendar` 6.3.1 (punto 6), esito nel design
- [x] 2.5 Varianti eseguite a codice scritto (punto 9); `npm test` per intero una volta (punti 1 e 9); esito del criterio punto per punto e correzioni fatte strada facendo in design.md

## Workflow follow-up

- `docs/affinamento/stato.md`: riga C17 archiviata, Q38 chiusa (in archivio) con il rimando al design, contatore delle change archiviate (a 3: la prossima azione è la revisione di coerenza); nessuna D nuova.
- `docs/architettura.md`: §8 senza «testi da correggere: Q38» e con la guida nel prodotto (la prova sul prodotto resta a C18); D22 dove il codice se n'è discostato.
- Voce «evento» nel diario con «Tocca: D22, D23, Q38, C17» e le scelte provvisorie implementate (U19 come rischio, U20); riga per Q38 chiusa per annotazione.
- `HANDOFF.md`: correggere il titolo «nulla nell'app» della sezione su I4.
- Commit e push solo su richiesta dell'utente.
