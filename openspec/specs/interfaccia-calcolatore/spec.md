# interfaccia-calcolatore Specification

## Purpose

Mostrare sul telefono il modulo degli ingressi e il piano dell'impasto
(ingredienti, lievito, orari, avvisi), aggiornato a ogni modifica.

## Requirements

### Requirement: Piano aggiornato a ogni modifica
La pagina SHALL ricalcolare e mostrare ingredienti, lievito, programma e avvisi a ogni modifica di un ingresso, senza pulsante di invio.

#### Scenario: Cambio delle ore di frigo
- **WHEN** l'utente cambia le ore di frigo da 24 a 48
- **THEN** la dose di lievito mostrata diminuisce senza altre azioni

### Requirement: Valori predefiniti al cambio di tipo
Al cambio tra tonda e teglia la pagina SHALL impostare l'idratazione predefinita del tipo (65% tonda, 80% teglia).

#### Scenario: Passaggio a teglia
- **WHEN** l'utente sceglie teglia
- **THEN** l'idratazione diventa 80% e compare la stesura nel programma

### Requirement: Arrotondamento delle dosi
La pagina SHALL mostrare farina e acqua al grammo, sale e olio al decimo di grammo e il lievito al decimo di grammo, con l'avviso della dose piccola sotto 1 g di fresco.

#### Scenario: Dose sotto il grammo
- **WHEN** l'impasto è di 300 g con 24 h di frigo e 6 h di ambiente
- **THEN** il lievito è mostrato con un decimale e compare l'avviso della dose piccola

### Requirement: Orari assoluti
Con un'ora di inizio la pagina SHALL mostrare gli eventi come orari del giorno, indicando il giorno successivo; senza, come ore dall'impasto.

#### Scenario: Impasto la sera
- **WHEN** l'ora di inizio è 20:00 con 24 h di frigo e 6 h di ambiente (tonda)
- **THEN** il forno è indicato alle 02:00 di due giorni dopo

#### Scenario: Ora d'inizio predefinita
- **WHEN** l'utente apre la pagina, anche dopo averla già usata
- **THEN** l'ora d'inizio è l'ora attuale, al minuto

### Requirement: Ingressi non validi
Con ingressi non validi la pagina SHALL mostrare il messaggio d'errore del calcolo al posto del piano.

#### Scenario: Nessuna ora
- **WHEN** ore di frigo e di ambiente sono 0
- **THEN** compare un messaggio d'errore e nessuna dose

### Requirement: Uso dal telefono
La pagina SHALL essere usabile a 360 px di larghezza senza scorrimento orizzontale, con campi numerici che aprono il tastierino numerico e aree di tocco di almeno 44 px.

#### Scenario: Schermo stretto
- **WHEN** la pagina è aperta a 360 × 740 px
- **THEN** la larghezza del documento non supera quella della finestra

### Requirement: Stima della fine
Sotto l'ora d'inizio la pagina SHALL indicare quando l'impasto va in forno: giorno (oggi, domani, dopodomani o il giorno della settimana con la data) e ora; senza ora d'inizio, le ore dall'impasto.

#### Scenario: Impasto la sera con 24 h di frigo
- **WHEN** l'ora di inizio è 20:00 di oggi, 24 h di frigo e 6 h di ambiente
- **THEN** sotto l'ora d'inizio compare «dopodomani alle 02:00»

### Requirement: Valori predefiniti
Alla prima apertura il modulo SHALL proporre tonda, 1000 g, 65%, 12 h di frigo a 4 °C, 6 h a 20 °C; un pulsante SHALL ripristinare questi valori.

#### Scenario: Prima apertura
- **WHEN** la pagina è aperta in un browser senza valori salvati
- **THEN** le ore di frigo sono 12

#### Scenario: Ripristino
- **WHEN** l'utente ha cambiato i valori e tocca «Valori predefiniti»
- **THEN** il modulo torna ai valori predefiniti e il piano si aggiorna

### Requirement: Temperatura del forno nella pagina
Sotto la stima della fine la pagina SHALL indicare la temperatura del forno; nel programma SHALL mostrare l'accensione del forno e, sotto l'infornata, il modo di cottura.

#### Scenario: Teglia
- **WHEN** l'utente sceglie teglia
- **THEN** sotto la stima della fine compare «Forno a 250 °C» e il programma dice di accendere il forno 30 min prima

### Requirement: W consigliato nel piano
Accanto ai grammi di farina la pagina SHALL mostrare il W consigliato come intervallo, dichiarato indicativo, aggiornato a ogni modifica degli ingressi.

#### Scenario: Caso predefinito con 24 h di frigo
- **WHEN** l'utente imposta tonda, 65%, 24 h di frigo e 6 h di ambiente
- **THEN** il piano mostra «W 300–350» con la dicitura «indicativo»

#### Scenario: Cambio delle ore
- **WHEN** l'utente porta le ore di frigo da 24 a 48
- **THEN** l'intervallo mostrato diventa 333–383 senza altre azioni

### Requirement: Miscela di due farine nella pagina
La pagina SHALL offrire una sezione richiudibile «Ho due farine» con due campi W facoltativi. Con entrambi validi SHALL mostrare sempre i grammi di ciascuna farina, anche quando una è 0 g, e il W ottenuto, aggiornati a ogni modifica; con un obiettivo fuori dai due W SHALL aggiungere quale farina usare da sola e perché. Con un solo campo compilato SHALL chiedere l'altro W. Con i campi vuoti il piano resta invariato.

#### Scenario: Due farine che comprendono l'obiettivo
- **WHEN** con il piano a W 300–350 l'utente inserisce 240 e 400
- **THEN** la sezione mostra i grammi delle due farine, la cui somma è la farina del piano, e un W ottenuto di circa 325

#### Scenario: Farine troppo deboli
- **WHEN** con il piano a W 300–350 l'utente inserisce 200 e 260
- **THEN** la sezione mostra 0 g della W 200 e tutta la farina del piano della W 260, e dice che il W consigliato non si raggiunge

#### Scenario: Farina più vicina già nell'intervallo
- **WHEN** con il piano a W 300–350 l'utente inserisce 330 e 400
- **THEN** la sezione mostra tutta la farina del piano della W 330 e 0 g della W 400, e dice che la W 330 è già nell'intervallo consigliato

#### Scenario: Un solo W inserito
- **WHEN** l'utente compila un solo campo W con un valore valido
- **THEN** la sezione chiede il W dell'altra farina e il resto del piano non cambia

#### Scenario: Valore non valido
- **WHEN** l'utente inserisce 40 in un campo W
- **THEN** la sezione segnala il valore e il resto del piano non cambia

#### Scenario: Schermo stretto
- **WHEN** la pagina è larga 360 px con la sezione aperta
- **THEN** non c'è scorrimento orizzontale e i due campi hanno un'area di tocco di almeno 44 px

### Requirement: Versione visibile
La pagina SHALL mostrare in fondo il numero di versione dell'app, uguale a quello della cache del service worker, e la data di quella versione.

#### Scenario: Versione in fondo alla pagina
- **WHEN** l'utente apre la pagina pubblicata con la cache `impasto-v7`
- **THEN** in fondo legge «versione 7» seguita dalla data
