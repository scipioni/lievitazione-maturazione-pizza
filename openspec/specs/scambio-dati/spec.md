# scambio-dati Specification

## Purpose

Portare le ricette e le osservazioni fuori dal browser, per analizzarle o
spostarle su un altro dispositivo, e riportarle dentro, senza server.

## Requirements

### Requirement: Esportazione completa
La pagina SHALL scaricare un file JSON con formato e versione dichiarati, data di esportazione e tutte le ricette visibili con id, quantità e osservazioni, senza i segni di cancellazione.

#### Scenario: File JSON
- **WHEN** l'utente tocca «↓ JSON»
- **THEN** scarica un file .json che contiene formato «impasto-pizza», versione 1 e le ricette visibili con il loro id

### Requirement: Esportazione per l'analisi
La pagina SHALL scaricare un file CSV con una riga per osservazione: ricetta, ingressi (compresi i W delle due farine, vuoti se assenti), farina e lievito della ricetta, dose del calcolo, data, esito, voto, lievito usato, anticipo o ritardo, temperatura reale, farina usata, errore stimato (vuoto per la teglia), note.

#### Scenario: File CSV
- **WHEN** l'utente tocca «↓ CSV» con 3 osservazioni in tutto
- **THEN** il file ha un'intestazione e 3 righe; campi con virgole, virgolette o a capo sono tra virgolette

#### Scenario: Ricetta con i W delle farine
- **WHEN** si esporta in CSV una ricetta salvata con le farine W 240 e W 400
- **THEN** ogni sua riga riporta 240 e 400 nelle due colonne dei W, e le righe delle ricette senza W le hanno vuote

#### Scenario: Osservazione su una teglia
- **WHEN** si esporta un'osservazione pronta 2 h prima su una ricetta teglia
- **THEN** la riga ha −2 nell'anticipo o ritardo e l'errore stimato vuoto, con le stesse colonne di prima

### Requirement: Importazione
La pagina SHALL importare un file JSON esportato: la ricetta si cerca per id, poi per nome tra le visibili; una ricetta nuova si aggiunge; per una ricetta visibile si uniscono le osservazioni senza duplicati e restano gli ingressi più recenti; ricette e osservazioni cancellate presenti nel file tornano visibili; le voci non valide o oltre il tetto si scartano. Un messaggio SHALL dire quante ricette sono nuove, aggiornate e scartate.

#### Scenario: Reimportazione dello stesso file
- **WHEN** l'utente importa il file appena esportato
- **THEN** nessuna ricetta né osservazione si duplica e il messaggio dice 0 nuove, 0 aggiornate

#### Scenario: Backup di una ricetta cancellata
- **WHEN** l'utente cancella una ricetta e poi importa un backup che la contiene
- **THEN** la ricetta torna con le sue osservazioni e il messaggio dice 1 nuova

#### Scenario: File non valido
- **WHEN** il file non è JSON o non ha il formato «impasto-pizza»
- **THEN** compare un errore e le ricette esistenti non cambiano

### Requirement: W delle farine nel file JSON
Il file JSON esportato SHALL contenere, negli ingressi di ogni ricetta che li ha, i W delle due farine, e l'importazione SHALL conservarli; un file senza W MUST importarsi come prima.

#### Scenario: Esportazione e reimportazione
- **WHEN** si esporta una ricetta con le farine 240 e 400 e si importa il file in un browser vuoto
- **THEN** la ricetta importata ha le farine 240 e 400

#### Scenario: File precedente
- **WHEN** si importa un file esportato prima di questa funzione
- **THEN** le ricette si importano senza W e nessuna viene scartata per questo

### Requirement: Puntata nelle esportazioni
Il file JSON SHALL contenere, negli ingressi di ogni ricetta che la ha, la puntata (ore, serie, minuti), e l'importazione SHALL conservarla; il CSV SHALL avere tre colonne per la puntata, vuote se assente. Un file senza puntata MUST importarsi come prima.

#### Scenario: Esportazione e reimportazione
- **WHEN** si esporta una ricetta con 1 h di puntata e 2 serie ogni 20 min e si importa il file in un browser vuoto
- **THEN** la ricetta importata ha la stessa puntata

#### Scenario: CSV
- **WHEN** si esporta in CSV una ricetta con la puntata e una senza
- **THEN** le righe della prima riportano 1, 2 e 20 nelle colonne della puntata, quelle della seconda le hanno vuote

#### Scenario: File precedente
- **WHEN** si importa un file esportato prima di questa funzione
- **THEN** le ricette si importano senza puntata e nessuna viene scartata per questo
