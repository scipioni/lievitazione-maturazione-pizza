# Proposal: puntata-modello

## Why

Con I4 l'utente vuole fare la puntata con le pieghe prima del frigo: un'ora o due a temperatura ambiente con qualche serie di pieghe, poi il frigo. Oggi il calcolatore non la conosce: l'impasto va in frigo subito e la dose di lievito conta tutte le ore di frigo come frigo. È la change C16 del piano (`docs/affinamento/stato.md`, sezione «Implementazione»), la seconda di I4 dopo C15; il LCA di I4 è confermato (R07, 2026-12-16).

## What Changes

- **Puntata come ingresso facoltativo** del calcolo (D23): ore, serie di pieghe e minuti tra le serie, solo con il frigo. Le ore di puntata stanno dentro le ore di frigo scelte con lo slider: il calcolo le conta alla temperatura ambiente (D5) e il frigo per il resto; uscita dal frigo, staglio, accensione e forno non si spostano (P-016).
- Il programma ha un evento in più, l'ingresso in frigo alla fine della puntata; il primo evento diventa «Impasto e puntata», con le pieghe nel dettaglio.
- **Dose indicativa con la puntata** (P6, U18): un avviso lo dice ogni volta che la puntata è attiva.
- **Puntata non valida** (meno di 1 h di frigo dopo la puntata, pieghe che non finiscono prima del frigo, valori fuori dai limiti): un avviso, e il calcolo procede senza puntata invece di fermarsi (come i W di D20).
- **Proposta di partenza** dalla regola di §7 (P-017, tenuta dall'utente con U20): ore e pieghe secondo l'idratazione, ridotte con poco frigo; l'utente le può cambiare.
- **W consigliato con la puntata**: le ore di puntata contano come ore a temperatura ambiente (Q35, chiusa nel design).
- **Stima dell'errore della dose** nelle osservazioni (C4): conta la puntata come fa il calcolo.
- Pagina: sezione richiudibile «Puntata con pieghe» sotto lo slider, spenta per chi non la usa (P4).
- La puntata **si salva con la ricetta**: ultimi valori, preferite, file JSON, CSV e sincronizzazione (campo facoltativo di D13, come i W di D20); le ricette senza puntata restano valide.

Decisioni e principi: D23, D5, D13, D19, D12; P4 (ingressi del piano invariati per chi non usa la puntata), P6 (dose dichiarata indicativa). Voci: Q35 (priorità C) si chiude nel design con l'annotazione; Q31 e Q32 restano rinviate (rischio accettato U18, regola tenuta U20) e si verificano con l'impasto reale (C11). Domande U aperte lasciate dalla change: nessuna. Scelte provvisorie implementate: la dose con la puntata come ore ambiente (U18, rischio accettato) e la regola delle pieghe di §7 (U20).

Condizioni di successo: la change non ne misura nessuna sul prodotto; CS1 con la puntata si misura con l'impasto reale (C11), CS8 nella guida (C17, C11).

Riga del piano controllata con lo script della skill spirale (0 errori, nessun avviso di revisione scaduta): dipende da C10 e C14, archiviate; nulla di ciò che usa nasce in C17 o dopo.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `calcolo-impasto`: puntata come ingresso facoltativo, evento di ingresso in frigo, avvisi, proposta di partenza, W con la puntata.
- `registro-osservazioni`: stima dell'errore della dose con la puntata.
- `interfaccia-calcolatore`: sezione «Puntata con pieghe» e programma con la puntata.
- `ricette-preferite`: puntata negli ultimi valori e nella ricetta salvata.
- `scambio-dati`: puntata nel file JSON e nelle colonne del CSV.

## Impact

`app/modello.js`, `app/ricette.js`, `app/ui.js`, `app/index.html`, CSS generato, `app/sw.js` (versione della cache), test in `test/`. Il server non cambia codice (`ingressi` passa intero), da confermare con un test di sincronizzazione. Dati salvati: campo facoltativo in più negli ingressi, nessuna migrazione, versione del formato di scambio invariata. Nessuna dipendenza nuova.
