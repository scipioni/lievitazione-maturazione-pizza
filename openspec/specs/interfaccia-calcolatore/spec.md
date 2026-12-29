# interfaccia-calcolatore Specification

## Purpose

Mostrare sul telefono il modulo degli ingressi e il piano dell'impasto
(ingredienti, lievito, orari, avvisi), aggiornato a ogni modifica.

## Requirements

### Requirement: Piano aggiornato a ogni modifica
La pagina SHALL ricalcolare e mostrare ingredienti, lievito, programma e avvisi a ogni modifica di un ingresso, compresi l'ora del forno e lo slider della maturazione, senza pulsante di invio.

#### Scenario: Cambio delle ore di frigo
- **WHEN** l'utente sposta il forno così che le ore di frigo passino da 24 a 48
- **THEN** la dose di lievito mostrata diminuisce senza altre azioni

### Requirement: Valori predefiniti al cambio di tipo
Al cambio tra tonda e teglia la pagina SHALL impostare l'idratazione predefinita del tipo (65% tonda, 80% teglia).

#### Scenario: Passaggio a teglia
- **WHEN** l'utente sceglie teglia
- **THEN** l'idratazione diventa 80% e compare la stesura nel programma

### Requirement: Arrotondamento delle dosi
La pagina SHALL mostrare farina e acqua al grammo, sale e olio al decimo di grammo e il lievito al decimo di grammo, o al centesimo quando la quantità mostrata è sotto 1 g, valutando ogni tipo di lievito per conto suo, con l'avviso della dose piccola quando la quantità mostrata del lievito scelto è sotto 1 g.

#### Scenario: Dose sotto il grammo
- **WHEN** la tonda è di 300 g, idratazione 65%, 24 h di frigo a 4 °C e 6 h a 20 °C
- **THEN** il lievito è mostrato con due decimali (fresco 0,34 g, secco 0,14 g, istantaneo 0,11 g) e compare l'avviso della dose piccola

#### Scenario: Tipi sopra e sotto il grammo
- **WHEN** la stessa tonda è di 1000 g con il lievito fresco scelto
- **THEN** il fresco è 1,1 g, il secco 0,46 g e l'istantaneo 0,38 g, e l'avviso della dose piccola non compare

#### Scenario: Dose molto piccola
- **WHEN** la tonda è di 250 g con 72 h di frigo a 4 °C e 8 h a 26 °C
- **THEN** il fresco è 0,09 g, il secco 0,04 g e l'istantaneo 0,03 g: nessuno è «0,0 g»

#### Scenario: Cambio di lievito
- **WHEN** sulla stessa tonda da 1000 g l'utente sceglie il lievito secco
- **THEN** compare l'avviso della dose piccola, che nomina il lievito secco attivo

### Requirement: Orari assoluti
La pagina SHALL mostrare gli eventi del programma come orari del giorno a partire dall'ora dell'impasto, indicando i giorni successivi. Ogni orario SHALL essere l'istante dell'impasto più le ore reali dell'evento, scritto nell'ora locale di quell'istante, anche quando fra l'impasto e l'evento c'è il cambio dell'ora; il giorno successivo SHALL contare le date del calendario.

#### Scenario: Impasto la sera
- **WHEN** l'impasto è alle 20:00 con 24 h di frigo e 6 h di ambiente (tonda)
- **THEN** il forno è indicato alle 02:00 di due giorni dopo

#### Scenario: Ora d'inizio predefinita
- **WHEN** l'utente apre la pagina, anche dopo averla già usata
- **THEN** l'ora dell'impasto è l'ora attuale, al minuto

#### Scenario: Passaggio all'ora legale
- **WHEN** nel fuso Europe/Rome l'impasto è venerdì 26 marzo 2027 alle 18:07 e il forno è scelto domenica 28 marzo alle 23:07, con 4 h di ambiente
- **THEN** il programma indica il forno alle 23:07 «+2 g» e l'uscita dal frigo alle 19:07 «+2 g», e le ore di frigo sono 48

#### Scenario: Ritorno all'ora solare
- **WHEN** nel fuso Europe/Rome l'impasto è venerdì 23 ottobre 2026 alle 18:07 e il forno è scelto domenica 25 ottobre alle 23:07, con 4 h di ambiente
- **THEN** il programma indica il forno alle 23:07 «+2 g» e l'uscita dal frigo alle 19:07 «+2 g», e le ore di frigo sono 50

### Requirement: Ingressi non validi
Con ingressi non validi, compreso un forno non successivo all'impasto, la pagina SHALL mostrare un messaggio d'errore al posto del piano.

#### Scenario: Nessuna ora
- **WHEN** l'ora del forno coincide con l'ora dell'impasto, quindi ore di frigo e di ambiente sono 0
- **THEN** compare un messaggio d'errore che chiede di spostare il forno e nessuna dose

### Requirement: Uso dal telefono
La pagina SHALL essere usabile a 360 px di larghezza senza scorrimento orizzontale, con campi numerici che aprono il tastierino numerico e aree di tocco di almeno 44 px, slider e campi del giorno e delle ore compresi.

#### Scenario: Schermo stretto
- **WHEN** la pagina è aperta a 360 × 740 px
- **THEN** la larghezza del documento non supera quella della finestra e giorno, ore e slider sono alti almeno 44 px

### Requirement: Stima della fine
Sotto lo slider la pagina SHALL ripetere quando l'impasto va in forno: giorno (oggi, domani, dopodomani o il giorno della settimana con la data) e ora, uguali al forno scelto anche attraverso il cambio dell'ora.

#### Scenario: Impasto la sera con 24 h di frigo
- **WHEN** l'impasto è alle 20:00 di oggi, con 24 h di frigo e 6 h di ambiente
- **THEN** compare «dopodomani alle 02:00»

#### Scenario: Forno dopo il cambio dell'ora
- **WHEN** nel fuso Europe/Rome l'impasto è venerdì 26 marzo 2027 alle 18:07 e il forno è scelto domenica 28 marzo alle 23:07
- **THEN** sotto lo slider compare «dopodomani alle 23:07»

### Requirement: Valori predefiniti
Alla prima apertura il modulo SHALL proporre tonda, 1000 g, 65%, 4 °C in frigo, 20 °C di ambiente, 6 h di ambiente e il forno alle 20:00 del primo giorno che lascia almeno 18 h dall'impasto; un pulsante SHALL ripristinare questi valori. Alle aperture successive SHALL tornare gli ultimi valori, ore di frigo e di ambiente comprese, con l'impasto all'ora attuale e il forno spostato delle stesse ore.

#### Scenario: Prima apertura
- **WHEN** la pagina è aperta martedì alle 10:00 in un browser senza valori salvati
- **THEN** il forno è mercoledì alle 20:00, con 28 h di frigo e 6 h di ambiente

#### Scenario: Ripristino
- **WHEN** l'utente ha cambiato i valori e tocca «Valori predefiniti»
- **THEN** il modulo torna ai valori predefiniti e il piano si aggiorna

#### Scenario: Riapertura
- **WHEN** l'ultima volta l'utente ha lasciato 30 h di frigo e 7 h di ambiente e riapre la pagina martedì alle 15:20
- **THEN** le ore sono ancora 30 e 7, lievito e W sono gli stessi, il forno è giovedì alle 04:20 e l'uscita dal frigo domani alle 21:20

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

### Requirement: Ora del forno e maturazione
La pagina SHALL chiedere il giorno (oggi o uno dei successivi) e l'ora del forno e l'ora dell'impasto, e SHALL offrire uno slider che divide il tempo tra impasto e forno in ore di frigo e ore di ambiente, a passi di 15 minuti; lievito, W consigliato e programma SHALL seguirlo.

#### Scenario: Più ambiente
- **WHEN** l'utente sposta lo slider a 12 h di ambiente
- **THEN** l'uscita dal frigo diventa «domani alle 08:00», e lievito e W consigliato cambiano senza altre azioni

### Requirement: Uscita dal frigo accanto allo slider
Accanto allo slider la pagina SHALL mostrare le ore di frigo, le ore di ambiente e quando togliere l'impasto dal frigo, oppure che non c'è frigo; l'ora d'uscita SHALL essere l'istante reale anche attraverso il cambio dell'ora. Spostando forno o impasto le ore di ambiente scelte SHALL restare, accorciate solo se il tempo totale non basta.

#### Scenario: Uscita dal frigo
- **WHEN** l'impasto è martedì alle 10:00, il forno mercoledì alle 20:00 e lo slider lascia 6 h di ambiente
- **THEN** accanto allo slider compaiono 28 h di frigo, 6 h di ambiente e «domani alle 14:00»

#### Scenario: Forno spostato
- **WHEN** con 12 h di ambiente l'utente sposta il forno di un giorno
- **THEN** le ore di ambiente restano 12 e le ore di frigo aumentano di 24

#### Scenario: Forno troppo vicino
- **WHEN** il tempo totale è di 5 h e lo slider chiedeva 12 h di ambiente
- **THEN** le ore di frigo sono 0, la pagina dice che non c'è frigo e il programma non ha l'uscita dal frigo

#### Scenario: Uscita dopo il ritorno all'ora solare
- **WHEN** nel fuso Europe/Rome l'impasto è venerdì 23 ottobre 2026 alle 18:07, il forno domenica 25 ottobre alle 23:07 e lo slider lascia 4 h di ambiente
- **THEN** accanto allo slider compaiono 50 h di frigo, 4 h di ambiente e «dopodomani alle 19:07»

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

### Requirement: Disposizione su schermo largo
Da 1024 px di larghezza la pagina SHALL disporsi in due colonne, con gli ingressi a sinistra; da 1280 px in tre: ingressi, simulatore, piano. Sotto 1024 px SHALL restare una colonna sola, come sul telefono. Nessun contenuto SHALL uscire dalla sua scheda né far scorrere la pagina in orizzontale.

#### Scenario: Schermo da 1440 px
- **WHEN** la pagina è aperta a 1440 px
- **THEN** ingressi, simulatore e piano sono affiancati e cominciano alla stessa altezza

#### Scenario: Finestra ristretta
- **WHEN** la finestra passa da 1440 a 800 px
- **THEN** la pagina torna a una colonna e resta solo il grafico del programma

### Requirement: Grafici su schermo largo
Da 1024 px la pagina SHALL mostrare la crescita dell'impasto e la temperatura al cuore nel tempo, sullo stesso asse, con le fasi e gli eventi del programma, e la composizione dell'impasto. I grafici SHALL dire gli stessi valori dei testi, seguire ogni modifica e non dare numeri di volume sopra 2×; i valori SHALL essere leggibili anche in tabella.

#### Scenario: Clic nel grafico
- **WHEN** l'utente tocca un punto del grafico della crescita
- **THEN** il cursore dell'ora va in quel punto e il volume scritto è quello del grafico

#### Scenario: Grammi illeggibili
- **WHEN** il campo dei grammi non è un numero
- **THEN** i grafici nel tempo spariscono; tornano con un valore valido

#### Scenario: Senza rete
- **WHEN** l'utente ricarica la pagina senza rete dopo la prima visita
- **THEN** i grafici ci sono ancora

### Requirement: Programma in scala
A ogni larghezza la pagina SHALL mostrare il programma come grafico verticale in scala: i passi con i loro orari accanto a una fascia alta quanto le ore e larga quanto lavora il lievito, con le serie di pieghe, le ore di frigo e di ambiente e il lavoro di ciascuna. Lo stesso programma SHALL restare come elenco per i lettori di schermo.

#### Scenario: Telefono
- **WHEN** la pagina è aperta a 360 px
- **THEN** il grafico si legge per intero, senza scorrimento orizzontale

#### Scenario: Passi vicini
- **WHEN** due passi del programma hanno la stessa ora o quasi
- **THEN** le loro etichette non si sovrappongono e una linea le collega al loro orario

### Requirement: Ore a 24 ore
La pagina SHALL mostrare e accettare le ore sempre nel formato a 24 ore, qualunque sia la lingua del browser. I campi orari SHALL accettare l'ora con o senza i due punti; mentre si scrive, e con un'ora che non esiste, SHALL valere l'ultima ora valida.

#### Scenario: Browser in inglese
- **WHEN** la pagina è aperta con il browser in inglese
- **THEN** l'ora del forno è «20:00», senza AM o PM

#### Scenario: Senza due punti
- **WHEN** l'utente scrive 2135 nell'ora del forno
- **THEN** il campo mostra «21:35» e il piano si aggiorna

#### Scenario: Ora sbagliata
- **WHEN** l'utente scrive 12:75 ed esce dal campo
- **THEN** torna l'ultima ora valida
