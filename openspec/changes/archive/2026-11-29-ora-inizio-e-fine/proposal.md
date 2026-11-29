# Proposta: ora-inizio-e-fine

## Why

Richiesta dell'utente (2026-11-29): 12 h di frigo come valore predefinito,
ora d'inizio già impostata all'ora attuale e una stima della fine visibile
subito nel pannello iniziale, sotto l'ora d'inizio. Modifica di C2
(interfaccia-mobile), nessuna D o P contraddetta (Tocca: §8, D12).

## What Changes

- Valori predefiniti del modulo: 12 h di frigo; pulsante per ripristinarli.
- All'apertura l'ora d'inizio è l'ora attuale (non si ripristina quella
  salvata); caricare una preferita non la cambia.
- Sotto l'ora d'inizio: quando la pizza va in forno (giorno e ora).

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `interfaccia-calcolatore`: ora d'inizio predefinita, stima della fine, valori predefiniti.

## Impact

- `app/index.html`, `app/ui.js`, `test/interfaccia.test.mjs`.
