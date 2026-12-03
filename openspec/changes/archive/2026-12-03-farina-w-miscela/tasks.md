# Tasks: farina-w-miscela

## 1. Modello di calcolo

- [x] 1.1 In `app/modello.js`: costanti di D19 e `farinaW` nel risultato di `calcola()`; test in `test/modello.test.mjs` con gli esempi della spec (24+6 → 300–350, 0+8 → 259–309, teglia 80% 0+6 → 275–325, 72+24 → 350–400) e monotonia sulla griglia frigo 0–72, ambiente 2–24, idratazione 55–90
- [x] 1.2 Test delle fasce: il test legge `prototipi/013-w-consigliato-miscela/fonti.csv` e verifica distanza ≤ 31 W per ogni riga con condizione dichiarata
- [x] 1.3 Miscela: ingressi facoltativi `w1`, `w2` (90–450), `miscela` nel risultato, avviso `w-non-valido`; test: 600 g con 240/400 e centro 330 → 263/337, obiettivo esterno, farine uguali, un solo W, W fuori intervallo senza cambiare dosi e orari
- [x] 1.4 Avvisi: tolto `farina-forte`, aggiunto `farina-oltre`; aggiornato il test esistente (48 h di frigo + 6 h: nessun avviso sulla farina; 72 + 12: avviso)

## 2. Ricette e scambio

- [x] 2.1 `ingressiValidi()` in `app/ricette.js` conserva `w1`, `w2` validi e scarta quelli non validi senza scartare la ricetta; test in `test/ricette.test.mjs` (salva, rilegge, ricetta vecchia senza W, W non validi)
- [x] 2.2 Esportazione e importazione JSON conservano i W; CSV con le colonne `farina_w1`, `farina_w2`; test di andata e ritorno e di un file senza W
- [x] 2.3 Sincronizzazione: test che una ricetta con i W passa dal server e torna uguale su un secondo dispositivo (`test/` della sincronizzazione, D1 locale)

## 3. Interfaccia

- [x] 3.1 `app/index.html` e `app/ui.js`: riga «W min–max · indicativo» sotto la farina; verificata dal test Playwright sul caso 24 + 6 e sul cambio a 48 h
- [x] 3.2 Sezione «Ho due farine» con i due campi e il risultato, compresi obiettivo non raggiunto e valore non valido; test Playwright dei tre scenari e dello schermo a 360 px
- [x] 3.3 I W negli ultimi valori, nel salvataggio e nel caricamento delle preferite (svuotati se la ricetta non li ha) e in «Ripristina»; test Playwright di riapertura e di salva → svuota → carica
- [x] 3.4 Versione della cache in `app/sw.js` aumentata; `npm test` verde per intero (build del CSS compresa)

## 4. Verifica

- [x] 4.1 `openspec validate farina-w-miscela --strict` senza errori e script di controllo della skill spirale a 0 errori

## Workflow follow-up

- Aggiornare in `docs/affinamento/stato.md` la riga C10 del piano e lo stato di Q29; correggere `docs/architettura.md` §6, §8, D19, D20 dove il codice se n'è discostato (per esempio i limiti 90–450 dei W, che oggi stanno solo nel design).
- Prima di archiviare: confrontare D19, D20 e D13 con il codice; evento nel diario con «Tocca: …»; contatore delle change archiviate.
- Pubblicazione (merge su `main` e push) solo su richiesta dell'utente.
