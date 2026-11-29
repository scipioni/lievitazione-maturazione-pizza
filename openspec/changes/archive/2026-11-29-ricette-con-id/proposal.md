# Proposal: ricette-con-id

## Why
L'account facoltativo (incremento I2) sincronizza le ricette tra dispositivi: servono un'identità stabile e cancellazioni che non ricompaiono (D18, P-011). Il modello serve già senza account: un backup reimportato riporta ciò che si era cancellato.

## What Changes
- Ogni ricetta ha un id stabile; nome, contenuto ed esistenza si aggiornano «vince l'ultimo»; cancellare una ricetta o un'osservazione lascia nel browser un segno con la data (D18).
- Le ricette salvate prima (senza id) si leggono con id `nome:<nome>`: nessuna perdita.
- Importare un file: per una ricetta visibile si uniscono le osservazioni e restano gli ingressi più recenti; ricette e osservazioni cancellate presenti nel file tornano visibili.
- Esportazione JSON con l'id e senza i segni di cancellazione; CSV in ordine cronologico.
- Tetto di 30 KB per ricetta (D17), con un messaggio.
- Modulo condiviso `app/unione.js` (sarà usato anche dal server in C9).

## Capabilities
### Modified Capabilities
- `ricette-preferite`: identità, salvataggio per nome che fa rivivere la cancellata, eliminazione con segno.
- `registro-osservazioni`: eliminazione con segno, tetto.
- `scambio-dati`: importazione con ripristino, esportazione con id.

## Impact
`app/unione.js` (nuovo), `app/ricette.js`, `app/ui.js`, `app/sw.js` (cache v4), test. Dati nel browser migrati alla lettura.
