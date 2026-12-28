# Spec Delta

## MODIFIED Requirements

### Requirement: Come si misura «Pronta»
Accanto a «Pronta» il modulo dell'osservazione SHALL dire, secondo il tipo della ricetta, che cosa si intende: per la tonda l'impasto al doppio del volume di fine impasto o, se la ricetta ha serie di pieghe, del volume dopo l'ultima serie, frigo compreso; per la teglia i panetti pronti da stendere a giudizio di chi impasta, con il raddoppio da scrivere nelle note.

#### Scenario: Ricetta tonda
- **WHEN** l'utente apre il modulo di una ricetta tonda senza pieghe
- **THEN** il testo parla del doppio del volume di fine impasto

#### Scenario: Ricetta teglia
- **WHEN** l'utente apre il modulo di una ricetta teglia
- **THEN** il testo parla dei panetti pronti da stendere e non chiede il doppio da fine impasto

#### Scenario: Ricetta tonda con le pieghe
- **WHEN** l'utente apre il modulo di una ricetta tonda con la puntata e 3 serie di pieghe
- **THEN** il testo parla del doppio del volume che l'impasto aveva dopo l'ultima serie di pieghe
