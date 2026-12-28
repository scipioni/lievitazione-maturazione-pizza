# Spec Delta

## ADDED Requirements

### Requirement: Frase sul frigo coerente con il programma
La frase sotto gli ingressi SHALL dire quando l'impasto va in frigo secondo il programma mostrato: subito dopo l'impastamento, dopo la puntata, oppure mai se tutta la lievitazione è a temperatura ambiente.

#### Scenario: Con il frigo, senza puntata
- **WHEN** il programma ha ore di frigo e la puntata è spenta
- **THEN** la frase dice che l'impasto va in frigo subito dopo l'impastamento

#### Scenario: Con la puntata
- **WHEN** l'utente accende la puntata e questa è valida
- **THEN** la frase dice che l'impasto va in frigo dopo la puntata e non contiene «subito»

#### Scenario: Senza frigo
- **WHEN** tutta la lievitazione è a temperatura ambiente
- **THEN** la frase dice che l'impasto resta a temperatura ambiente fino al forno e non nomina il frigo

#### Scenario: Puntata non valida
- **WHEN** la puntata accesa non è valida e il programma la ignora
- **THEN** la frase è quella senza puntata

## MODIFIED Requirements

### Requirement: Arrotondamento delle dosi
La pagina SHALL mostrare farina e acqua al grammo, sale e olio al decimo di grammo e il lievito al decimo di grammo, o al centesimo quando la quantità mostrata è sotto 1 g, valutando ogni tipo di lievito per conto suo, con l'avviso della dose piccola sotto 1 g di fresco.

#### Scenario: Dose sotto il grammo
- **WHEN** la tonda è di 300 g, idratazione 65%, 24 h di frigo a 4 °C e 6 h a 20 °C
- **THEN** il lievito è mostrato con due decimali (fresco 0,34 g, secco 0,14 g, istantaneo 0,11 g) e compare l'avviso della dose piccola

#### Scenario: Tipi sopra e sotto il grammo
- **WHEN** la stessa tonda è di 1000 g
- **THEN** il fresco è 1,1 g, il secco 0,46 g e l'istantaneo 0,38 g, e l'avviso della dose piccola non compare

#### Scenario: Dose molto piccola
- **WHEN** la tonda è di 250 g con 72 h di frigo a 4 °C e 8 h a 26 °C
- **THEN** il fresco è 0,09 g, il secco 0,04 g e l'istantaneo 0,03 g: nessuno è «0,0 g»
