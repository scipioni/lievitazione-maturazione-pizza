# Spec Delta

## MODIFIED Requirements

### Requirement: Eliminare un'osservazione
L'utente SHALL poter eliminare una singola osservazione; resta il segno di cancellazione con la data, così una copia precedente non la fa ricomparire.

#### Scenario: Eliminazione
- **WHEN** l'utente elimina un'osservazione
- **THEN** sparisce dalla ricetta e non torna unendo una copia precedente

## ADDED Requirements

### Requirement: Tetto della ricetta
Una ricetta SHALL restare entro 30 KB con le sue osservazioni; oltre, la registrazione è rifiutata con un messaggio che suggerisce di salvare la ricetta con un altro nome.

#### Scenario: Ricetta piena
- **WHEN** un'osservazione porterebbe la ricetta oltre 30 KB
- **THEN** l'osservazione non si registra e compare «Ricetta piena»
