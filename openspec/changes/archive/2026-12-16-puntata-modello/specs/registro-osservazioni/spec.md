## ADDED Requirements

### Requirement: Stima dell'errore con la puntata
La stima dell'errore della dose SHALL contare la puntata della ricetta come fa il calcolo: le ore di puntata alla temperatura ambiente (quella reale, se l'osservazione la riporta), il resto del frigo come frigo.

#### Scenario: Pronta in orario con la puntata
- **WHEN** una ricetta con 1 h di puntata ha un'osservazione pronta in orario, con la dose del calcolo e senza temperatura reale
- **THEN** l'errore stimato della dose è 0%
