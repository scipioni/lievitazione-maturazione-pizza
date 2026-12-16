## MODIFIED Requirements

### Requirement: Orari assoluti
La pagina SHALL mostrare gli eventi del programma come orari del giorno a partire dall'ora dell'impasto, indicando i giorni successivi. Ogni orario SHALL essere l'istante dell'impasto più le ore reali dell'evento, scritto nell'ora locale di quell'istante, anche quando fra l'impasto e l'evento c'è il cambio dell'ora; il giorno successivo SHALL contare le date del calendario.

#### Scenario: Impasto la sera
- **WHEN** l'impasto è alle 20:00 con 24 h di frigo e 6 h di ambiente (tonda)
- **THEN** il forno è indicato alle 02:00 di due giorni dopo

#### Scenario: Ora d'inizio predefinita
- **WHEN** l'utente apre la pagina, anche dopo averla già usata
- **THEN** l'ora dell'impasto è l'ora attuale, al minuto

#### Scenario: Passaggio all'ora legale
- **WHEN** nel fuso Europe/Rome l'impasto è venerdì 26 marzo 2027 alle 18:07 e il forno è scelto domenica 28 marzo alle 23:07, con 4 h di ambiente
- **THEN** il programma indica il forno alle 23:07 «+2 g» e l'uscita dal frigo alle 19:07 «+2 g», e le ore di frigo sono 48

#### Scenario: Ritorno all'ora solare
- **WHEN** nel fuso Europe/Rome l'impasto è venerdì 23 ottobre 2026 alle 18:07 e il forno è scelto domenica 25 ottobre alle 23:07, con 4 h di ambiente
- **THEN** il programma indica il forno alle 23:07 «+2 g» e l'uscita dal frigo alle 19:07 «+2 g», e le ore di frigo sono 50

### Requirement: Stima della fine
Sotto lo slider la pagina SHALL ripetere quando l'impasto va in forno: giorno (oggi, domani, dopodomani o il giorno della settimana con la data) e ora, uguali al forno scelto anche attraverso il cambio dell'ora.

#### Scenario: Impasto la sera con 24 h di frigo
- **WHEN** l'impasto è alle 20:00 di oggi, con 24 h di frigo e 6 h di ambiente
- **THEN** compare «dopodomani alle 02:00»

#### Scenario: Forno dopo il cambio dell'ora
- **WHEN** nel fuso Europe/Rome l'impasto è venerdì 26 marzo 2027 alle 18:07 e il forno è scelto domenica 28 marzo alle 23:07
- **THEN** sotto lo slider compare «dopodomani alle 23:07»

### Requirement: Uscita dal frigo accanto allo slider
Accanto allo slider la pagina SHALL mostrare le ore di frigo, le ore di ambiente e quando togliere l'impasto dal frigo, oppure che non c'è frigo; l'ora d'uscita SHALL essere l'istante reale anche attraverso il cambio dell'ora. Spostando forno o impasto le ore di ambiente scelte SHALL restare, accorciate solo se il tempo totale non basta.

#### Scenario: Uscita dal frigo
- **WHEN** l'impasto è martedì alle 10:00, il forno mercoledì alle 20:00 e lo slider lascia 6 h di ambiente
- **THEN** accanto allo slider compaiono 28 h di frigo, 6 h di ambiente e «domani alle 14:00»

#### Scenario: Forno spostato
- **WHEN** con 12 h di ambiente l'utente sposta il forno di un giorno
- **THEN** le ore di ambiente restano 12 e le ore di frigo aumentano di 24

#### Scenario: Forno troppo vicino
- **WHEN** il tempo totale è di 5 h e lo slider chiedeva 12 h di ambiente
- **THEN** le ore di frigo sono 0, la pagina dice che non c'è frigo e il programma non ha l'uscita dal frigo

#### Scenario: Uscita dopo il ritorno all'ora solare
- **WHEN** nel fuso Europe/Rome l'impasto è venerdì 23 ottobre 2026 alle 18:07, il forno domenica 25 ottobre alle 23:07 e lo slider lascia 4 h di ambiente
- **THEN** accanto allo slider compaiono 50 h di frigo, 4 h di ambiente e «dopodomani alle 19:07»
