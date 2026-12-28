# Proposal: grammi-lievito-e-testi

## Why

Con dosi piccole la pagina mostra grammi di lievito che non si possono usare: li scrive sempre a 0,1 g, anche sotto 1 g. Con 250 g di impasto, 72 h di frigo e 8 h a 26 °C il secco e l'istantaneo risultano «0,0 g». In P-021 (`prototipi/021-prova-simulatore/ESITO.md`) 372 programmi su 999, con i grammi mostrati oggi, sono pronti oltre un'ora prima o dopo il forno. «Lievito usato» rifiuta i centesimi, quindi anche la stima dell'errore parte da grammi sbagliati. Alcuni testi inoltre dicono cose non più vere (la puntata, la sincronizzazione) o tacciono come si misura «Pronta». Va corretto prima del simulatore (C20), che proporrà gli stessi grammi del piano.

## What Changes

- I grammi di lievito si mostrano con una sola regola in tutta la pagina (piano, ricette, osservazioni, classifica): a 0,1 g, e a 0,01 g sotto 1 g, per ciascun tipo di lievito.
- «Lievito usato» propone i grammi con la stessa regola e accetta i centesimi; l'osservazione mostra i grammi registrati, senza arrotondarli al decimo.
- «Pronta» dice come si misura: per la tonda il doppio del volume di fine impasto, frigo compreso; per la teglia quando i panetti erano pronti da stendere, a giudizio di chi impasta.
- Per la teglia l'errore stimato della dose non si mostra più, né nell'osservazione né nella classifica né nel CSV: una frase dice perché. Le osservazioni registrate restano.
- La frase sul frigo sotto gli ingressi segue il programma: subito, dopo la puntata, oppure senza frigo.
- `ricette-preferite` e `openspec/config.yaml` tengono conto della sincronizzazione facoltativa.
- Dose, orari, ricette salvate e formato dei file non cambiano.

È la change C19 del piano (`docs/affinamento/stato.md`), correzioni che precedono il simulatore di I5. Dipende da C4 e C16, archiviate. Decisioni: D27 (solo la parte sui grammi), D14, D23, D25, D28. Voci Q: Q47 e Q48, di priorità C, che si chiudono con i test di questa change. Condizioni di successo: tocca CS1 (dosi mostrate) e CS5 (errore della dose).

**Da confermare prima dell'implementazione**: CS5 promette di vedere «di quanto il calcolo sbaglia la dose». Con D28, per la teglia questo non vale finché non c'è un impasto reale (Q49, C11). Scelta provvisoria: togliere la percentuale per la teglia. Resta provvisorio anche D25, le cui due letture sono da provare su un impasto vero (Q46).

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `interfaccia-calcolatore`: «Arrotondamento delle dosi» (lievito a 0,01 g sotto 1 g); nuovo requisito sulla frase del frigo.
- `registro-osservazioni`: «Registrare un'osservazione» (centesimi) «Stima dell'errore della dose» e «Stima dell'errore con la puntata» (solo tonda); nuovo requisito su come si misura «Pronta».
- `analisi-ricette`: «Dettagli per ricetta» (errore medio solo per la tonda, grammi con la stessa regola).
- `scambio-dati`: «Esportazione per l'analisi» (errore stimato vuoto per la teglia).
- `ricette-preferite`: «Solo nel browser» (sincronizzazione facoltativa delle ricette); nuovo requisito sui grammi mostrati nelle ricette.

## Impact

`app/modello.js` (regola dei grammi, `calcola` invariata), `app/ricette.js` (stima dell'errore), `app/ui.js`, `app/index.html`, `app/sw.js` (versione 13); `test/modello.test.mjs`, `test/ricette.test.mjs`, `test/interfaccia.test.mjs`; `README.md`, `openspec/config.yaml` e lo scopo di `openspec/specs/ricette-preferite/spec.md`. Nessun cambio al server, ai dati salvati o alle dipendenze.
