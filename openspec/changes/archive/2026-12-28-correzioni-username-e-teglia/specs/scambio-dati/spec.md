# Spec Delta

## MODIFIED Requirements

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
