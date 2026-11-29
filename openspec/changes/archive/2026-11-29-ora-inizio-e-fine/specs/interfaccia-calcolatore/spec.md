# Spec Delta

## MODIFIED Requirements

### Requirement: Orari assoluti
Con un'ora di inizio la pagina SHALL mostrare gli eventi come orari del giorno, indicando il giorno successivo; senza, come ore dall'impasto.

#### Scenario: Impasto la sera
- **WHEN** l'ora di inizio è 20:00 con 24 h di frigo e 6 h di ambiente (tonda)
- **THEN** il forno è indicato alle 02:00 di due giorni dopo

#### Scenario: Ora d'inizio predefinita
- **WHEN** l'utente apre la pagina, anche dopo averla già usata
- **THEN** l'ora d'inizio è l'ora attuale, al minuto

## ADDED Requirements

### Requirement: Stima della fine
Sotto l'ora d'inizio la pagina SHALL indicare quando l'impasto va in forno: giorno (oggi, domani, dopodomani o il giorno della settimana con la data) e ora; senza ora d'inizio, le ore dall'impasto.

#### Scenario: Impasto la sera con 24 h di frigo
- **WHEN** l'ora di inizio è 20:00 di oggi, 24 h di frigo e 6 h di ambiente
- **THEN** sotto l'ora d'inizio compare «dopodomani alle 02:00»

### Requirement: Valori predefiniti
Alla prima apertura il modulo SHALL proporre tonda, 1000 g, 65%, 12 h di frigo a 4 °C, 6 h a 20 °C; un pulsante SHALL ripristinare questi valori.

#### Scenario: Prima apertura
- **WHEN** la pagina è aperta in un browser senza valori salvati
- **THEN** le ore di frigo sono 12

#### Scenario: Ripristino
- **WHEN** l'utente ha cambiato i valori e tocca «Valori predefiniti»
- **THEN** il modulo torna ai valori predefiniti e il piano si aggiorna
