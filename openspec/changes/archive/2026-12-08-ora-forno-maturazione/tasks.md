# Tasks: ora-forno-maturazione

## 1. Interfaccia

- [x] 1.1 `app/index.html`: giorno e ora del forno, ora dell'impasto, slider della maturazione con ore di frigo e di ambiente e ora d'uscita dal frigo; tolti i campi delle ore
- [x] 1.2 `app/ui.js`: ore di frigo e di ambiente ricavate dagli orari e dallo slider (passo 15 min), ambiente scelto conservato, errore con il forno non dopo l'impasto
- [x] 1.3 `app/ui.js`: forno predefinito alle 20:00 con almeno 18 h; forno ripristinato se ancora futuro (`impasto:forno`); ricetta caricata con le ore esatte
- [x] 1.4 `app/stile.src.css`: barra dello slider azzurra (frigo) e ambra (ambiente)
- [x] 1.5 `app/sw.js` a `impasto-v8`, versione 8 in pagina

## 2. Verifica

- [x] 2.1 Test Playwright adeguati (orologio fisso), nuovo test C13; `npm test` verde (59)
- [x] 2.2 `openspec validate ora-forno-maturazione --strict`
- [x] 2.3 Prova dal telefono: slider con il dito, campi ora e giorno nativi → rinviata a Q17 (`docs/prova-telefono.md`), con il resto della prova su telefono vero

## Workflow follow-up

- Riga C13 nel piano di `docs/affinamento/stato.md`; §4 e §8 di `docs/architettura.md` (ora del forno, chiave `impasto:forno`); evento nel diario all'archiviazione; pubblicazione solo su richiesta dell'utente.
