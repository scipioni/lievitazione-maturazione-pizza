# Spec Delta

## ADDED Requirements

### Requirement: W delle farine nel file JSON
Il file JSON esportato SHALL contenere, negli ingressi di ogni ricetta che li ha, i W delle due farine, e l'importazione SHALL conservarli; un file senza W MUST importarsi come prima.

#### Scenario: Esportazione e reimportazione
- **WHEN** si esporta una ricetta con le farine 240 e 400 e si importa il file in un browser vuoto
- **THEN** la ricetta importata ha le farine 240 e 400

#### Scenario: File precedente
- **WHEN** si importa un file esportato prima di questa funzione
- **THEN** le ricette si importano senza W e nessuna viene scartata per questo

## MODIFIED Requirements

### Requirement: Esportazione per l'analisi
La pagina SHALL scaricare un file CSV con una riga per osservazione: ricetta, ingressi (compresi i W delle due farine, vuoti se assenti), farina e lievito della ricetta, dose del calcolo, data, esito, voto, lievito usato, anticipo o ritardo, temperatura reale, farina usata, errore stimato, note.

#### Scenario: File CSV
- **WHEN** l'utente tocca «Esporta CSV» con 3 osservazioni in tutto
- **THEN** il file ha un'intestazione e 3 righe; campi con virgole, virgolette o a capo sono tra virgolette

#### Scenario: Ricetta con i W delle farine
- **WHEN** si esporta in CSV una ricetta salvata con le farine W 240 e W 400
- **THEN** ogni sua riga riporta 240 e 400 nelle due colonne dei W, e le righe delle ricette senza W le hanno vuote
