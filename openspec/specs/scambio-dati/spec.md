# scambio-dati Specification

## Purpose

Portare le ricette e le segnalazioni fuori dal browser, per analizzarle o
spostarle su un altro dispositivo, e riportarle dentro, senza server.

## Requirements

### Requirement: Esportazione completa
La pagina SHALL scaricare un file JSON con formato e versione dichiarati, data di esportazione e tutte le ricette visibili con id, quantità e osservazioni, senza i segni di cancellazione.

#### Scenario: File JSON
- **WHEN** l'utente tocca «Esporta JSON»
- **THEN** scarica un file .json che contiene formato «impasto-pizza», versione 1 e le ricette visibili con il loro id

### Requirement: Esportazione per l'analisi
La pagina SHALL scaricare un file CSV con una riga per osservazione: ricetta, ingressi, farina e lievito della ricetta, dose del calcolo, data, esito, voto, lievito usato, anticipo o ritardo, temperatura reale, farina usata, errore stimato, note.

#### Scenario: File CSV
- **WHEN** l'utente tocca «Esporta CSV» con 3 osservazioni in tutto
- **THEN** il file ha un'intestazione e 3 righe; campi con virgole, virgolette o a capo sono tra virgolette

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
