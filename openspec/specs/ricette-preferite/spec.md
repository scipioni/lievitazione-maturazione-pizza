# ricette-preferite Specification

## Purpose

Conservare nel browser gli ultimi valori inseriti e le ricette preferite che
l'utente salva con un nome. Senza account nulla lascia il browser; con l'account
facoltativo si sincronizzano solo le ricette.

## Requirements

### Requirement: Ultimi valori
La pagina SHALL ripristinare all'apertura gli ultimi ingressi usati, salvati nel browser.

#### Scenario: Riapertura
- **WHEN** l'utente imposta 48 h di frigo e ricarica la pagina
- **THEN** il modulo mostra 48 h di frigo

### Requirement: Salvare una preferita
L'utente SHALL poter salvare gli ingressi correnti come ricetta preferita con un nome; la ricetta ha un id stabile e ricorda il tipo di lievito scelto e le quantità in grammi calcolate al salvataggio; un nome già usato da una ricetta visibile ne sostituisce ingressi e quantità e conserva le osservazioni; il nome di una ricetta cancellata la fa rivivere senza le osservazioni di prima.

#### Scenario: Nuova preferita
- **WHEN** l'utente salva la ricetta come «Sabato teglia»
- **THEN** «Sabato teglia» compare nell'elenco delle preferite e resta dopo un ricaricamento

#### Scenario: Lievito ricordato
- **WHEN** l'utente sceglie il lievito secco attivo e salva
- **THEN** la ricetta riporta il secco attivo e i suoi grammi

#### Scenario: Risalvataggio con osservazioni
- **WHEN** una ricetta con due osservazioni viene risalvata con lo stesso nome e ore diverse
- **THEN** la ricetta ha le ore nuove e ancora le due osservazioni

#### Scenario: Nome di una ricetta cancellata
- **WHEN** l'utente cancella «Sabato» e poi salva una ricetta con lo stesso nome
- **THEN** «Sabato» torna con lo stesso id, gli ingressi nuovi e nessuna osservazione

#### Scenario: Ricette salvate prima degli id
- **WHEN** il browser contiene ricette salvate senza id
- **THEN** l'elenco le mostra con le loro osservazioni, con id «nome:<nome>»

### Requirement: Caricare ed eliminare
L'utente SHALL poter caricare una preferita nel modulo ed eliminarla; l'eliminazione lascia nel browser solo il segno di cancellazione con la data, senza osservazioni.

#### Scenario: Caricamento
- **WHEN** l'utente tocca una preferita
- **THEN** il modulo assume i suoi ingressi e il piano si aggiorna

#### Scenario: Eliminazione
- **WHEN** l'utente elimina una preferita
- **THEN** sparisce dall'elenco e dalle esportazioni; nel browser resta il segno di cancellazione

#### Scenario: Dati vecchi non la fanno tornare
- **WHEN** a una ricetta cancellata si unisce una copia precedente alla cancellazione
- **THEN** la ricetta resta cancellata

### Requirement: Solo nel browser
Le ricette e gli ultimi valori MUST restare nel localStorage del dispositivo, salvo le ricette di chi accede con l'account facoltativo, che si sincronizzano con i suoi altri dispositivi; se lo storage non è disponibile la pagina SHALL funzionare comunque, senza salvataggio.

#### Scenario: Storage bloccato
- **WHEN** il localStorage solleva un'eccezione
- **THEN** il calcolo funziona e il salvataggio è disattivato con un messaggio

#### Scenario: Senza account
- **WHEN** l'utente non ha fatto l'accesso e salva una ricetta
- **THEN** nessuna richiesta di rete contiene la ricetta o gli ultimi valori

### Requirement: W delle farine ricordati
I W delle due farine SHALL far parte degli ingressi: la pagina li ripristina all'apertura con gli ultimi valori e li salva con la ricetta preferita; caricando una preferita il modulo assume i suoi W, o li svuota se la ricetta non ne ha. Le ricette salvate senza W MUST restare valide, e un W non valido in una ricetta letta si scarta senza scartare la ricetta.

#### Scenario: Riapertura
- **WHEN** l'utente inserisce 240 e 400 e ricarica la pagina
- **THEN** la sezione «Ho due farine» mostra 240 e 400

#### Scenario: Ricetta con le farine
- **WHEN** l'utente salva «Sabato» con le farine 240 e 400, svuota i campi e poi carica «Sabato»
- **THEN** i campi tornano a 240 e 400 e la miscela è mostrata

#### Scenario: Ricetta salvata prima di questa funzione
- **WHEN** l'utente carica una ricetta senza W dopo aver inserito due W
- **THEN** i campi W sono vuoti e la ricetta resta nell'elenco con le sue osservazioni

#### Scenario: Sincronizzazione
- **WHEN** una ricetta con le farine 240 e 400 viene sincronizzata e scaricata su un secondo dispositivo
- **THEN** sul secondo dispositivo la ricetta ha le farine 240 e 400

### Requirement: Puntata ricordata
La puntata SHALL far parte degli ingressi: torna all'apertura con gli ultimi valori e si salva con la ricetta preferita; caricando una preferita il modulo assume la sua puntata, o la spegne se la ricetta non ne ha; «Valori predefiniti» la spegne. Le ricette senza puntata MUST restare valide, e una puntata non valida in una ricetta letta si scarta senza scartare la ricetta, con le quantità ricalcolate senza puntata.

#### Scenario: Riapertura
- **WHEN** l'utente accende la puntata con 1 h, 2 serie ogni 20 min e ricarica la pagina
- **THEN** la puntata è accesa con 1 h, 2 serie ogni 20 min

#### Scenario: Ricetta senza puntata
- **WHEN** l'utente carica una ricetta senza puntata con la puntata accesa
- **THEN** la puntata si spegne e la ricetta resta nell'elenco con le sue osservazioni

#### Scenario: Sincronizzazione
- **WHEN** una ricetta con 1 h di puntata viene sincronizzata e scaricata su un secondo dispositivo
- **THEN** sul secondo dispositivo la ricetta ha la stessa puntata

### Requirement: Grammi di lievito nelle ricette
L'elenco e il dettaglio delle ricette SHALL mostrare i grammi di lievito con la regola del piano: al decimo di grammo, al centesimo sotto 1 g. La quantità salvata non cambia.

#### Scenario: Ricetta con poco lievito
- **WHEN** l'utente salva una tonda di 300 g con 24 h di frigo a 4 °C, 6 h a 20 °C e lievito secco
- **THEN** elenco e dettaglio mostrano 0,14 g di secco attivo, come il piano

#### Scenario: Ricetta salvata prima di questa regola
- **WHEN** si apre una ricetta salvata con una versione precedente con 0,14 g di secco
- **THEN** elenco e dettaglio mostrano 0,14 g senza doverla salvare di nuovo
