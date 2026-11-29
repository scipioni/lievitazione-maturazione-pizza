# Spec Delta

## ADDED Requirements

### Requirement: Temperatura del forno nella pagina
Sotto la stima della fine la pagina SHALL indicare la temperatura del forno; nel programma SHALL mostrare l'accensione del forno e, sotto l'infornata, il modo di cottura.

#### Scenario: Teglia
- **WHEN** l'utente sceglie teglia
- **THEN** sotto la stima della fine compare «Forno a 250 °C» e il programma dice di accendere il forno 30 min prima
