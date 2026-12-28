# Spec Delta

## MODIFIED Requirements

### Requirement: Avvisi
Il calcolo SHALL restituire avvisi testuali quando: la fase ambiente è sotto 3 h (tonda) o 2 h (teglia); i valori escono dall'intervallo verificato (frigo oltre 72 h, ambiente oltre 24 h, temperatura ambiente fuori 18–26 °C, frigo fuori 2–8 °C); il tipo è teglia (dose provvisoria); il W consigliato esce dalla scala delle farine (curva oltre W 390); i grammi da pesare del lievito scelto (fresco, se non è indicato) sono sotto 1 g.

#### Scenario: Ambiente troppo corto
- **WHEN** tonda con 2 h di ambiente
- **THEN** c'è un avviso sulla fase ambiente più corta delle ricette di riferimento

#### Scenario: Nessun avviso nel caso tipico
- **WHEN** tonda, 1000 g, 24 h a 4 °C e 6 h a 20 °C
- **THEN** non c'è nessun avviso

#### Scenario: Programma oltre la scala delle farine
- **WHEN** tonda al 65% con 72 h di frigo e 12 h di ambiente
- **THEN** c'è un avviso che invita ad accorciare il programma o a usare la farina più forte disponibile

#### Scenario: Programma lungo dentro la scala
- **WHEN** tonda al 65% con 48 h di frigo e 6 h di ambiente
- **THEN** non c'è nessun avviso sulla farina

## ADDED Requirements

### Requirement: Avviso della dose piccola
L'avviso della dose piccola SHALL nominare il lievito scelto e consigliare una bilancia da 0,01 g. Quando la soluzione di 1 g di lievito in 99 g d'acqua che serve è almeno 1 g e non supera l'acqua della ricetta, SHALL anche dire quanti grammi usarne, e che altrettanti si tolgono dall'acqua della ricetta.

#### Scenario: Dose piccola con la soluzione
- **WHEN** tonda al 65%, 300 g, 24 h a 4 °C e 6 h a 20 °C con il lievito fresco (0,34 g)
- **THEN** l'avviso dice di usare 34 g di soluzione e di togliere 34 g dall'acqua della ricetta

#### Scenario: Dose piccola del lievito scelto
- **WHEN** tonda al 65%, 1000 g, 24 h a 4 °C e 6 h a 20 °C con il lievito secco attivo (0,46 g; il fresco sarebbe 1,1 g)
- **THEN** c'è l'avviso, nomina il lievito secco attivo e dice 46 g di soluzione

#### Scenario: Soluzione più grande dell'acqua della ricetta
- **WHEN** tonda al 55%, 100 g, senza frigo e 1 h a 26 °C con il lievito fresco (0,75 g, con 34,6 g d'acqua)
- **THEN** l'avviso consiglia solo la bilancia e non parla di soluzione
