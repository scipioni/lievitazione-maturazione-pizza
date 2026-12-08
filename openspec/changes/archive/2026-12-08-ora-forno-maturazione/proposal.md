# Proposal: ora-forno-maturazione

## Why

L'utente (2026-12-08) vuole partire da quando la pizza deve essere pronta, non dalle ore di frigo e di ambiente: sceglie quanto impasto, l'idratazione e il resto, poi il giorno (oggi o i giorni dopo) e l'ora del forno; con uno slider divide il tempo totale tra maturazione in frigo e lievitazione a temperatura ambiente, e vede subito, vicino allo slider, a che ora togliere l'impasto dal frigo. Lievito, W consigliato e programma si adeguano.

## What Changes

- Nel modulo, al posto dei campi «Frigo» e «Ambiente» (ore): **giorno** (oggi, domani, dopodomani, poi il giorno della settimana con la data) e **ora del forno**; l'**ora dell'impasto** (predefinita l'ora attuale) resta.
- **Slider della maturazione**: va dall'impasto (a sinistra) al forno (a destra), il cursore è l'uscita dal frigo; passi di 15 min. Accanto: ore di frigo, ore di ambiente e «Togli dal frigo: domani alle 14:00» (o «Niente frigo» se il frigo scende sotto i 15 min).
- Ore di frigo = totale − ore di ambiente; le ore di ambiente scelte restano quando si sposta il forno, e si accorciano solo se il totale non basta.
- Alla prima apertura e con «Valori predefiniti»: forno alle 20:00 del primo giorno che lascia almeno 18 h (le 12 + 6 di prima), 6 h di ambiente. All'apertura successiva il forno scelto resta se è ancora dopo l'impasto.
- Una ricetta caricata riporta le sue ore esatte: il forno diventa impasto + ore della ricetta.
- Forno non dopo l'impasto: messaggio d'errore al posto del piano.
- Il calcolo (`app/modello.js`), il formato delle ricette e la sincronizzazione **non cambiano**: l'interfaccia ricava `oreFrigo` e `oreAmbiente` e li passa a `calcola()` come prima (§4, D2).

È la change C13 del piano (`docs/affinamento/stato.md`), richiesta dell'utente, come C5. Decisioni: D2 (programma fisso impasto → frigo → ambiente → forno, invariato), D12 (ultimi valori: si aggiunge l'ora del forno). Voci Q: nessuna. Domande U aperte lasciate dalla change: nessuna. Condizioni di successo: non ne misura.

Scelte provvisorie: forno predefinito alle 20:00 con almeno 18 h; passo di 15 min; tetto dello slider il tempo totale (oltre 72 h di frigo resta l'avviso «fuori intervallo» del modello).

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `interfaccia-calcolatore`: nuovo requisito «Ora del forno e maturazione»; modificati «Piano aggiornato a ogni modifica», «Orari assoluti», «Ingressi non validi», «Uso dal telefono», «Stima della fine», «Valori predefiniti».

## Impact

`app/index.html`, `app/ui.js`, `app/stile.src.css`, `app/sw.js` (cache `impasto-v8`), `test/interfaccia.test.mjs`, `test/offline.test.mjs`. Nessun cambio a `app/modello.js`, ai dati salvati o al server.
