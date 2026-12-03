# Spec Delta

## ADDED Requirements

### Requirement: W consigliato
Il calcolo SHALL restituire la forza della farina consigliata come intervallo: centro 132 + 73·ln(ore di ambiente + ore di frigo / 3), non sotto 250 al 70% di idratazione e 300 dall'80% (lineare tra i due), semiampiezza 25, con l'intervallo limitato a 180–400. L'intervallo MUST NOT calare al crescere delle ore o dell'idratazione.

#### Scenario: Frigo e ambiente
- **WHEN** tonda al 65% con 24 h di frigo e 6 h di ambiente
- **THEN** il W consigliato è 300–350

#### Scenario: Solo ambiente
- **WHEN** tonda al 65% con 0 h di frigo e 8 h di ambiente
- **THEN** il W consigliato è 259–309

#### Scenario: Idratazione alta
- **WHEN** teglia all'80% con 0 h di frigo e 6 h di ambiente
- **THEN** il W consigliato è 275–325

#### Scenario: Limite della scala
- **WHEN** tonda al 65% con 72 h di frigo e 24 h di ambiente
- **THEN** il W consigliato è 350–400

#### Scenario: Fasce delle schede dei mulini
- **WHEN** si calcolano le fasce con condizione dichiarata del banco di P-013 (`fonti.csv`)
- **THEN** ogni intervallo dista dalla fascia della fonte al più 31 W

### Requirement: Miscela di due farine
Dati i W di due farine, il calcolo SHALL restituire i grammi di ciascuna, arrotondati al grammo e con somma pari alla farina del piano, tali che la media dei W pesata sui grammi sia il centro del W consigliato. Se il centro sta fuori dai due W il calcolo MUST NOT estrapolare: tutta la farina più vicina, con l'indicazione che l'obiettivo non è raggiunto e del W ottenuto. I W fuori da 90–450 MUST essere rifiutati senza cambiare dosi e orari.

#### Scenario: Obiettivo tra le due farine
- **WHEN** la farina del piano è 600 g, le farine sono W 240 e W 400 e il centro consigliato è 330
- **THEN** 263 g della W 240 e 337 g della W 400

#### Scenario: Obiettivo sopra entrambe
- **WHEN** le farine sono W 220 e W 260 e il centro consigliato è 325
- **THEN** tutta la farina è la W 260 e l'obiettivo risulta non raggiunto, con W ottenuto 260

#### Scenario: Farine uguali
- **WHEN** le due farine hanno lo stesso W
- **THEN** tutta la farina è della prima e il W ottenuto è quello

#### Scenario: Senza i W
- **WHEN** gli ingressi non hanno i W delle farine
- **THEN** dosi, orari e W consigliato sono calcolati e la miscela è assente

## MODIFIED Requirements

### Requirement: Avvisi
Il calcolo SHALL restituire avvisi testuali quando: la fase ambiente è sotto 3 h (tonda) o 2 h (teglia); i valori escono dall'intervallo verificato (frigo oltre 72 h, ambiente oltre 24 h, temperatura ambiente fuori 18–26 °C, frigo fuori 2–8 °C); il tipo è teglia (dose provvisoria); il W consigliato esce dalla scala delle farine (curva oltre W 390); il lievito fresco è sotto 1 g.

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
