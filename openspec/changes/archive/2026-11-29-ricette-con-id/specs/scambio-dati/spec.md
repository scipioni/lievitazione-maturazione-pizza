# Spec Delta

## MODIFIED Requirements

### Requirement: Esportazione completa
La pagina SHALL scaricare un file JSON con formato e versione dichiarati, data di esportazione e tutte le ricette visibili con id, quantità e osservazioni, senza i segni di cancellazione.

#### Scenario: File JSON
- **WHEN** l'utente tocca «Esporta JSON»
- **THEN** scarica un file .json che contiene formato «impasto-pizza», versione 1 e le ricette visibili con il loro id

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
