# Spec Delta

## MODIFIED Requirements

### Requirement: Dettagli per ricetta
Ogni voce della classifica SHALL mostrare voto medio e numero di voti, tipo, idratazione, ore, lievito (grammi con la regola del piano), conteggio degli esiti e, per la tonda, errore medio stimato della dose, con la correzione suggerita.

#### Scenario: Errore medio
- **WHEN** una ricetta tonda ha osservazioni con errore stimato
- **THEN** la voce indica l'errore medio e la percentuale di lievito da provare

#### Scenario: Teglia
- **WHEN** una ricetta teglia ha voti e osservazioni con anticipo o ritardo
- **THEN** la voce ha voto, esiti e posizione in classifica come prima, senza errore della dose né correzione, e la nota sotto la classifica dice che la dose riguarda solo la tonda
