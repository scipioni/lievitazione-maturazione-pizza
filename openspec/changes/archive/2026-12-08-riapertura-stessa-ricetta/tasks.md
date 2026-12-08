# Tasks: riapertura-stessa-ricetta

## 1. Interfaccia

- [x] 1.1 `app/ui.js`: all'apertura gli ultimi valori con le loro ore, forno = adesso + ore; predefiniti di C13 senza ultimi valori validi; tolta `impasto:forno`
- [x] 1.2 `app/sw.js` a `impasto-v9`, versione 9 in pagina

## 2. Verifica

- [x] 2.1 Test Playwright: riapertura con le stesse ore, quantità, lievito e W; riapertura 5 h dopo con gli orari spostati; `npm test` verde (60)
- [x] 2.2 `openspec validate riapertura-stessa-ricetta --strict`

## Workflow follow-up

- Riga C14 nel piano di `docs/affinamento/stato.md`; §8 di `docs/architettura.md` (D12 senza l'ora del forno); evento nel diario all'archiviazione; pubblicazione solo su richiesta dell'utente.
