# scambio-dati Specification

## Purpose

Portare le ricette e le segnalazioni fuori dal browser, per analizzarle o
spostarle su un altro dispositivo, e riportarle dentro, senza server.

## Requirements

### Requirement: Esportazione completa
La pagina SHALL scaricare un file JSON con formato e versione dichiarati, data di esportazione e tutte le ricette con quantità e osservazioni.

#### Scenario: File JSON
- **WHEN** l'utente tocca «Esporta JSON»
- **THEN** scarica un file .json che contiene formato «impasto-pizza», versione 1 e le ricette

### Requirement: Esportazione per l'analisi
La pagina SHALL scaricare un file CSV con una riga per osservazione: ricetta, ingressi, farina e lievito della ricetta, dose del calcolo, data, esito, voto, lievito usato, anticipo o ritardo, temperatura reale, farina usata, errore stimato, note.

#### Scenario: File CSV
- **WHEN** l'utente tocca «Esporta CSV» con 3 osservazioni in tutto
- **THEN** il file ha un'intestazione e 3 righe; campi con virgole, virgolette o a capo sono tra virgolette

### Requirement: Importazione
La pagina SHALL importare un file JSON esportato: le ricette nuove si aggiungono; per un nome già presente si uniscono le osservazioni senza duplicati e restano gli ingressi più recenti; le voci non valide si scartano. Un messaggio SHALL dire quante ricette sono nuove, aggiornate e scartate.

#### Scenario: Reimportazione dello stesso file
- **WHEN** l'utente importa il file appena esportato
- **THEN** nessuna ricetta né osservazione si duplica

#### Scenario: File non valido
- **WHEN** il file non è JSON o non ha il formato «impasto-pizza»
- **THEN** compare un errore e le ricette esistenti non cambiano
