## ADDED Requirements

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
