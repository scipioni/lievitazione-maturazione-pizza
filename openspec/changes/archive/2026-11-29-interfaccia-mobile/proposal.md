# Proposta: interfaccia-mobile

## Why

Il calcolo (C1, archiviata) va reso usabile dal telefono in cucina: una
pagina mobile-first con grafica curata (Tailwind, scelta dell'utente) e le
ricette preferite salvate nel browser (D12). Riga **C2** del piano delle
change in `docs/affinamento/stato.md`.

## What Changes

- `app/index.html` + `app/ui.js`: modulo (tipo, impasto, idratazione,
  temperature, ore, ora di inizio), ingredienti, lievito nei tre tipi,
  programma orario, avvisi; aggiornamento a ogni modifica.
- Stile con Tailwind 4: `app/stile.src.css` → `app/stile.css` generato
  (D11); `package.json` con la CLI di Tailwind a versione fissata.
- Arrotondamento delle dosi (Q9, chiusa) e ultimi valori ripristinati.
- Ricette preferite: salvare con un nome, ricaricare, eliminare; tutto nel
  localStorage (D12, Q12 chiusa).
- Implementa D3, D9 (interfaccia), D11, D12; principi P1, P2, P4, P5, P6.

## Capabilities

### New Capabilities

- `interfaccia-calcolatore`: modulo e piano sullo schermo del telefono.
- `ricette-preferite`: salvataggio locale delle ricette e degli ultimi valori.

### Modified Capabilities

Nessuna.

## Impact

- Nuovi file in `app/` e `test/`; dipendenze di sviluppo: `tailwindcss`,
  `@tailwindcss/cli`, `playwright-core` (test nel browser).
- Il sito pubblicato cambia solo con C3.
