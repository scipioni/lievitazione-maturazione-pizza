# Proposta: registro-impasto

## Why

L'utente vuole una base di analisi per trovare le ricette migliori
(2026-11-29): la ricetta deve ricordare il lievito usato, ogni ricetta può
avere più osservazioni, i dati si esportano per analizzarli e si
reimportano. È la riga **C4** del piano (Q20), allargata dall'incremento I1
(scopo §0 riformulato dall'utente). Tocca: §0, D12, P2 (i dati escono dal
dispositivo solo con un file scaricato dall'utente); nuove D13, D14.

## What Changes

- Ricetta salvata con tipo di lievito e quantità in grammi fissate al
  salvataggio; nel modulo si sceglie il lievito che si usa.
- Più osservazioni per ricetta: data, esito, voto, lievito realmente usato
  (tipo e grammi), anticipo o ritardo, temperatura reale, farina, note.
- Stima dell'errore della dose del calcolo (P-009, con il lievito usato).
- Sezione Analisi: classifica per voto medio ponderato, filtro per tipo,
  esiti e dose stimata per ricetta.
- Esportazione JSON (completa) e CSV (una riga per osservazione);
  importazione JSON con unione.

## Capabilities

### New Capabilities

- `registro-osservazioni`: osservazioni sugli impasti fatti e stima dell'errore della dose.
- `analisi-ricette`: classifica delle ricette dalle osservazioni.
- `scambio-dati`: esportazione e importazione.

### Modified Capabilities

- `ricette-preferite`: la ricetta ricorda lievito e quantità; risalvare conserva le osservazioni.

## Impact

- Nuovo `app/ricette.js`; `app/ui.js`, `app/index.html`, `app/sw.js`;
  test `test/ricette.test.mjs`, `test/interfaccia.test.mjs`.
