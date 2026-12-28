# calcolo-impasto Specification

## Purpose

Calcolare, per un impasto da pizza tonda o in teglia con programma frigo →
ambiente, le dosi degli ingredienti, il lievito nei tre tipi, gli orari di
staglio e stesura e gli avvisi sui limiti del modello.

## Requirements

### Requirement: Dosi degli ingredienti
Il calcolo SHALL restituire farina, acqua, sale, olio e lievito fresco in grammi, con farina = impasto / (1 + idratazione + sale + olio + lievito) in percentuali sulla farina, e la somma degli ingredienti uguale al peso dell'impasto richiesto.

#### Scenario: Somma uguale all'impasto
- **WHEN** l'utente chiede 1000 g di impasto tonda al 65%, 24 h in frigo a 4 °C e 6 h a 20 °C
- **THEN** farina + acqua + sale + olio + lievito fresco differiscono da 1000 g di meno di 0,01 g

#### Scenario: Valori predefiniti per tipo
- **WHEN** il tipo è tonda
- **THEN** sale 2,8% e olio 0%
- **WHEN** il tipo è teglia
- **THEN** sale 2,2% e olio 3%

### Requirement: Dose di lievito
La dose di lievito fresco SHALL essere C · t_eq^−1,189 in percentuale sulla farina, con t_eq la somma delle ore di frigo e di ambiente pesate dalla velocità relativa a 20 °C della curva Craig/Gänzle, e C tarata sulle righe solo ambiente della tabella De Santis; per la teglia moltiplicata per 3,6.

#### Scenario: Tabella De Santis
- **WHEN** si calcolano le 21 righe De Santis del banco (solo ambiente e frigo 18–64 h)
- **THEN** ogni dose sta entro ±25% dal valore della tabella

#### Scenario: Teglia
- **WHEN** si calcolano le ricette di teglia N1, N2, T4 senza la fase prima del frigo
- **THEN** ogni dose sta tra 0,5% e 1,0% di fresco

### Requirement: Conversioni tra lieviti
Il calcolo SHALL dare anche il lievito secco attivo (0,4 × fresco) e istantaneo (0,33 × fresco).

#### Scenario: Equivalenze
- **WHEN** il lievito fresco è 3,0 g
- **THEN** secco attivo 1,2 g e istantaneo 0,99 g

### Requirement: Sequenza oraria
Il calcolo SHALL restituire in ore dall'impasto: ingresso in frigo (0), uscita dal frigo, staglio, stesura (solo teglia), accensione del forno e forno. Staglio all'uscita dal frigo; senza frigo 30 min dopo l'impasto (tonda) o subito (teglia); stesura 1 h prima del forno; accensione 45 min (tonda) o 30 min (teglia) prima del forno, non prima dell'impasto; forno alla fine delle ore di ambiente.

#### Scenario: Tonda con frigo
- **WHEN** tonda, 24 h di frigo e 6 h di ambiente
- **THEN** staglio a 24 h, accensione a 29,25 h e forno a 30 h, senza stesura

#### Scenario: Teglia
- **WHEN** teglia, 24 h di frigo e 5 h di ambiente
- **THEN** staglio a 24 h, stesura a 28 h, accensione a 28,5 h e forno a 29 h

#### Scenario: Tonda senza frigo
- **WHEN** tonda, 0 h di frigo e 8 h di ambiente
- **THEN** staglio a 0,5 h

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

### Requirement: Ingressi non validi
Il calcolo MUST rifiutare con un errore descrittivo: impasto non positivo, ore negative, ore totali pesate nulle, idratazione fuori 40–120%, tipo sconosciuto.

#### Scenario: Nessuna ora
- **WHEN** ore di frigo e di ambiente sono entrambe 0
- **THEN** il calcolo dà un errore e nessuna dose

### Requirement: Temperatura del forno
Il calcolo SHALL restituire per il forno di casa la temperatura e il modo di cottura del tipo: tonda al massimo (250–300 °C) su pietra o acciaio preriscaldati, 6–8 min; teglia a 250 °C statico, 15–20 min.

#### Scenario: Teglia
- **WHEN** il tipo è teglia
- **THEN** la temperatura indicata è 250 °C e l'evento forno la riporta

#### Scenario: Tonda
- **WHEN** il tipo è tonda
- **THEN** la temperatura indicata è il massimo del forno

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
