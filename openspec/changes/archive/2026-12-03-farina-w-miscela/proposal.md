# Proposal: farina-w-miscela

## Why

Il piano dice quanta farina usare ma non quale: oggi c'è solo un avviso oltre le 48 h. L'utente ha chiesto (2026-12-03) il W consigliato per il programma e, di conseguenza, un calcolatore della miscela per chi ha due farine di forza diversa. È la change C10 del piano (`docs/affinamento/stato.md`), incremento I3, il cui traguardo LCA è raggiunto il 2026-12-03 con il rischio accettato U13.

## What Changes

- Il calcolo restituisce il **W consigliato** come intervallo indicativo (D19, P-013), dalle ore di frigo e di ambiente e dall'idratazione.
- L'avviso «oltre 48 h: farina forte» è sostituito da un avviso quando il W consigliato esce dalla scala delle farine (D19; rivede l'esito di Q10, che la regola contiene).
- Nuovo calcolo della **miscela di due farine**: dati i due W, i grammi di ciascuna per avvicinarsi al centro dell'intervallo, senza estrapolare (D20).
- La pagina mostra il W consigliato accanto alla farina e una sezione richiudibile «Ho due farine» con due campi W facoltativi (P4: gli ingressi del piano non cambiano; U12).
- I due W restano tra gli ultimi valori e si **salvano con la ricetta** (U12): entrano come ingressi facoltativi nel formato di scambio (D13), nell'esportazione CSV e nella sincronizzazione; le ricette senza W restano valide.

Decisioni e principi: D19, D20, D13, D12; P3 (regola con la fonte), P4, P6 (intervallo dichiarato indicativo). Voci: Q28 chiusa da P-013; Q29 rinviata a U3 (taratura sugli impasti reali), non si chiude qui. Domande U aperte lasciate dalla change: nessuna (U12 e U13 decise il 2026-12-03); nessuna scelta provvisoria.

Condizioni di successo: I3 non ne aggiunge e la change non ne misura; la numerazione CS-n è rimandata alla prossima revisione di coerenza (diario, evento del 2026-12-03). La prova nell'app citata da U13 sono i test di questa change; se per l'IOC di I3 servirà una change di sola prova lo decide la revisione di coerenza.

Riga del piano controllata con lo script della skill spirale (0 errori, nessun avviso di revisione scaduta): dipende da C1, C2, C8, tutte archiviate.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `calcolo-impasto`: nuovo W consigliato; nuova miscela di due farine; avvisi (via «oltre 48 h», nuovo «oltre la scala»).
- `interfaccia-calcolatore`: W consigliato nel piano; sezione «Ho due farine».
- `ricette-preferite`: i due W negli ultimi valori e nella ricetta salvata.
- `scambio-dati`: i due W nel file JSON e nelle colonne del CSV.

## Impact

`app/modello.js`, `app/ricette.js`, `app/ui.js`, `app/index.html`, CSS generato, `app/sw.js` (versione della cache), test in `test/`. Il server non cambia codice: `ingressi` passa già intero (`server/sync.js`), da confermare con un test. Dati salvati: campo facoltativo in più negli ingressi, nessuna migrazione. Nessuna dipendenza nuova.
