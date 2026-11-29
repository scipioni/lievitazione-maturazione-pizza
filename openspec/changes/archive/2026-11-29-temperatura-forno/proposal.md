# Proposal: temperatura-forno

## Why
L'utente chiede la temperatura da impostare sul forno (2026-11-29): il piano diceva quando infornare ma non come.

## What Changes
- Il calcolo restituisce, per tipo, la temperatura del forno di casa, il modo di cottura e il preriscaldo.
- Nuovo evento «Accendi il forno» prima dell'infornata (45 min tonda, 30 min teglia).
- La pagina mostra la temperatura sotto la stima della fine e il modo di cottura nel programma.

## Capabilities
### Modified Capabilities
- `calcolo-impasto`: sequenza oraria con l'accensione; nuova temperatura del forno.
- `interfaccia-calcolatore`: temperatura sotto la stima della fine.

## Impact
`app/modello.js`, `app/ui.js`, `app/index.html`, test. Nessun dato salvato cambia: la temperatura dipende solo dal tipo.
