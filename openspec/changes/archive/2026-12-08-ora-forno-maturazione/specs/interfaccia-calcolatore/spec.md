## ADDED Requirements

### Requirement: Ora del forno e maturazione
La pagina SHALL chiedere il giorno (oggi o uno dei successivi) e l'ora del forno e l'ora dell'impasto, e SHALL offrire uno slider che divide il tempo tra impasto e forno in ore di frigo e ore di ambiente, a passi di 15 minuti; lievito, W consigliato e programma SHALL seguirlo.

#### Scenario: Più ambiente
- **WHEN** l'utente sposta lo slider a 12 h di ambiente
- **THEN** l'uscita dal frigo diventa «domani alle 08:00», e lievito e W consigliato cambiano senza altre azioni

### Requirement: Uscita dal frigo accanto allo slider
Accanto allo slider la pagina SHALL mostrare le ore di frigo, le ore di ambiente e quando togliere l'impasto dal frigo, oppure che non c'è frigo. Spostando forno o impasto le ore di ambiente scelte SHALL restare, accorciate solo se il tempo totale non basta.

#### Scenario: Uscita dal frigo
- **WHEN** l'impasto è martedì alle 10:00, il forno mercoledì alle 20:00 e lo slider lascia 6 h di ambiente
- **THEN** accanto allo slider compaiono 28 h di frigo, 6 h di ambiente e «domani alle 14:00»

#### Scenario: Forno spostato
- **WHEN** con 12 h di ambiente l'utente sposta il forno di un giorno
- **THEN** le ore di ambiente restano 12 e le ore di frigo aumentano di 24

#### Scenario: Forno troppo vicino
- **WHEN** il tempo totale è di 5 h e lo slider chiedeva 12 h di ambiente
- **THEN** le ore di frigo sono 0, la pagina dice che non c'è frigo e il programma non ha l'uscita dal frigo

## MODIFIED Requirements

### Requirement: Piano aggiornato a ogni modifica
La pagina SHALL ricalcolare e mostrare ingredienti, lievito, programma e avvisi a ogni modifica di un ingresso, compresi l'ora del forno e lo slider della maturazione, senza pulsante di invio.

#### Scenario: Cambio delle ore di frigo
- **WHEN** l'utente sposta il forno così che le ore di frigo passino da 24 a 48
- **THEN** la dose di lievito mostrata diminuisce senza altre azioni

### Requirement: Orari assoluti
La pagina SHALL mostrare gli eventi del programma come orari del giorno a partire dall'ora dell'impasto, indicando i giorni successivi.

#### Scenario: Impasto la sera
- **WHEN** l'impasto è alle 20:00 con 24 h di frigo e 6 h di ambiente (tonda)
- **THEN** il forno è indicato alle 02:00 di due giorni dopo

#### Scenario: Ora d'inizio predefinita
- **WHEN** l'utente apre la pagina, anche dopo averla già usata
- **THEN** l'ora dell'impasto è l'ora attuale, al minuto

### Requirement: Ingressi non validi
Con ingressi non validi, compreso un forno non successivo all'impasto, la pagina SHALL mostrare un messaggio d'errore al posto del piano.

#### Scenario: Nessuna ora
- **WHEN** l'ora del forno coincide con l'ora dell'impasto, quindi ore di frigo e di ambiente sono 0
- **THEN** compare un messaggio d'errore che chiede di spostare il forno e nessuna dose

### Requirement: Uso dal telefono
La pagina SHALL essere usabile a 360 px di larghezza senza scorrimento orizzontale, con campi numerici che aprono il tastierino numerico e aree di tocco di almeno 44 px, slider e campi del giorno e delle ore compresi.

#### Scenario: Schermo stretto
- **WHEN** la pagina è aperta a 360 × 740 px
- **THEN** la larghezza del documento non supera quella della finestra e giorno, ore e slider sono alti almeno 44 px

### Requirement: Stima della fine
Sotto lo slider la pagina SHALL ripetere quando l'impasto va in forno: giorno (oggi, domani, dopodomani o il giorno della settimana con la data) e ora.

#### Scenario: Impasto la sera con 24 h di frigo
- **WHEN** l'impasto è alle 20:00 di oggi, con 24 h di frigo e 6 h di ambiente
- **THEN** compare «dopodomani alle 02:00»

### Requirement: Valori predefiniti
Alla prima apertura il modulo SHALL proporre tonda, 1000 g, 65%, 4 °C in frigo, 20 °C di ambiente, 6 h di ambiente e il forno alle 20:00 del primo giorno che lascia almeno 18 h dall'impasto; un pulsante SHALL ripristinare questi valori. Alle aperture successive il forno scelto SHALL restare, se è ancora dopo l'impasto.

#### Scenario: Prima apertura
- **WHEN** la pagina è aperta martedì alle 10:00 in un browser senza valori salvati
- **THEN** il forno è mercoledì alle 20:00, con 28 h di frigo e 6 h di ambiente

#### Scenario: Ripristino
- **WHEN** l'utente ha cambiato i valori e tocca «Valori predefiniti»
- **THEN** il modulo torna ai valori predefiniti e il piano si aggiorna

#### Scenario: Riapertura
- **WHEN** l'utente ha scelto il forno giovedì alle 08:07 e riapre la pagina martedì alle 10:00
- **THEN** il forno è ancora giovedì alle 08:07 e le ore di ambiente sono quelle scelte
