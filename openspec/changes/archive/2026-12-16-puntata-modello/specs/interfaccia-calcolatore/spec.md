## ADDED Requirements

### Requirement: Puntata con pieghe nella pagina
La pagina SHALL avere una sezione richiudibile «Puntata con pieghe», spenta all'inizio: chi non la usa vede il piano di prima. Accendendola, i campi (ore di puntata, serie di pieghe, minuti tra le serie) prendono la proposta per l'idratazione e le ore di frigo correnti, e l'utente li può cambiare. Senza frigo la puntata non si può accendere, non entra nel calcolo e la pagina dice che serve il frigo; tornando al frigo la puntata torna com'era. I valori scelti dall'utente restano anche se cambiano idratazione o ore. Con la puntata il programma mostra «Impasto e puntata» con le pieghe e l'ingresso in frigo, con gli stessi orari di uscita e forno che senza puntata, e l'avviso della dose indicativa. Una puntata non valida mostra il suo avviso.

#### Scenario: Puntata accesa
- **WHEN** tonda al 65%, impasto alle 18:00, forno dopodomani alle 00:00 con 6 h di ambiente, e l'utente accende la puntata
- **THEN** i campi mostrano 1 h, 2 serie, 20 min; il programma ha l'ingresso in frigo alle 19:00, l'uscita dal frigo e il forno agli stessi orari di prima, e l'avviso della dose indicativa

#### Scenario: Senza frigo
- **WHEN** tutta la lievitazione è a temperatura ambiente
- **THEN** la puntata non si può accendere, non c'è nessun avviso della puntata e la pagina dice che serve il frigo

#### Scenario: Schermo stretto
- **WHEN** la sezione è aperta su uno schermo largo 360 px
- **THEN** la pagina non scorre in orizzontale e i campi sono alti almeno 44 px
