## ADDED Requirements

### Requirement: Puntata prima del frigo
Il calcolo SHALL accettare una puntata facoltativa (ore, serie di pieghe, minuti tra le serie) quando ci sono ore di frigo. Le ore di puntata stanno dentro le ore di frigo: dose di lievito e W consigliato le contano come ore a temperatura ambiente e le restanti ore di frigo come frigo. Uscita dal frigo, staglio, stesura, accensione e forno MUST restare alle stesse ore che senza puntata; il programma SHALL avere in più l'ingresso in frigo alla fine della puntata, e il primo evento si chiama «Impasto e puntata» con le pieghe nel dettaglio. Con una puntata valida il calcolo SHALL dare un avviso che la dose è indicativa. Senza puntata il risultato MUST essere quello di prima.

#### Scenario: Tonda con 1 h di puntata
- **WHEN** tonda, 1000 g al 65%, 24 h di frigo a 4 °C e 6 h a 20 °C, puntata di 1 h con 2 serie di pieghe ogni 20 min
- **THEN** il lievito fresco è 1,02 g (1,14 g senza puntata), il W consigliato è 303–353, l'ingresso in frigo è a 1 h, l'uscita a 24 h e il forno a 30 h

#### Scenario: Teglia con 2 h di puntata
- **WHEN** teglia, 1000 g all'80%, 24 h di frigo a 4 °C e 5 h a 22 °C, puntata di 2 h con 4 serie ogni 20 min
- **THEN** il lievito fresco è 2,74 g (3,58 g senza puntata), il W consigliato è 301–351 e la stesura resta a 28 h

#### Scenario: Avviso della dose indicativa
- **WHEN** il calcolo ha una puntata valida
- **THEN** c'è un avviso che con la puntata la dose è indicativa

### Requirement: Puntata non valida
Una puntata MUST essere ignorata, con un avviso che dice perché e senza errore, quando: non ci sono ore di frigo; dopo la puntata resta meno di 1 h di frigo; le ore di puntata non sono fra 0,5 e 3 a mezz'ore; le serie di pieghe non sono un intero da 0 a 6; i minuti tra le serie non sono fra 10 e 45 a passi di 5; le pieghe non finiscono prima dell'ingresso in frigo (la prima serie cade dopo un intervallo dall'impasto); i valori non sono numeri. Una puntata assente non dà avvisi. Dosi, W ed eventi SHALL essere quelli senza puntata.

#### Scenario: Troppo poco frigo
- **WHEN** 2 h di frigo e una puntata di 1,5 h
- **THEN** c'è l'avviso di puntata non valida e le dosi sono quelle senza puntata

#### Scenario: Pieghe oltre la puntata
- **WHEN** una puntata di 1 h con 3 serie ogni 20 min
- **THEN** c'è l'avviso di puntata non valida e le dosi sono quelle senza puntata

#### Scenario: Senza frigo
- **WHEN** 0 h di frigo e una puntata di 1 h
- **THEN** c'è l'avviso di puntata non valida e il calcolo non dà errore

### Requirement: Puntata proposta
Il calcolo SHALL proporre una puntata di partenza dall'idratazione e dalle ore di frigo: sotto 62% 0,5 h con 1 serie ogni 15 min; da 62% a meno di 70% 1 h con 2 serie ogni 20 min; da 70% a meno di 78% 1,5 h con 3 serie ogni 20 min; dal 78% 2 h con 4 serie ogni 20 min. Se resterebbe meno di 1 h di frigo la puntata scende a ore di frigo − 1, arrotondata per difetto alla mezz'ora, e le serie a quelle che finiscono prima del frigo; sotto 0,5 h nessuna proposta. Ogni proposta MUST essere una puntata valida.

#### Scenario: Idratazione al confine
- **WHEN** idratazione 70% e 24 h di frigo
- **THEN** la proposta è 1,5 h con 3 serie ogni 20 min

#### Scenario: Poco frigo
- **WHEN** idratazione 80% e 2 h di frigo
- **THEN** la proposta è 1 h con 2 serie ogni 20 min

#### Scenario: Frigo troppo corto
- **WHEN** idratazione 65% e 1,4 h di frigo
- **THEN** non c'è nessuna proposta
