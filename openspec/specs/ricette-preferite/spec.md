# ricette-preferite Specification

## Purpose

Conservare nel browser, senza inviarli altrove, gli ultimi valori inseriti e
le ricette preferite che l'utente salva con un nome.

## Requirements

### Requirement: Ultimi valori
La pagina SHALL ripristinare all'apertura gli ultimi ingressi usati, salvati nel browser.

#### Scenario: Riapertura
- **WHEN** l'utente imposta 48 h di frigo e ricarica la pagina
- **THEN** il modulo mostra 48 h di frigo

### Requirement: Salvare una preferita
L'utente SHALL poter salvare gli ingressi correnti come ricetta preferita con un nome; la ricetta ricorda il tipo di lievito scelto e le quantità in grammi calcolate al salvataggio; un nome già usato sostituisce ingressi e quantità e conserva le osservazioni.

#### Scenario: Nuova preferita
- **WHEN** l'utente salva la ricetta come «Sabato teglia»
- **THEN** «Sabato teglia» compare nell'elenco delle preferite e resta dopo un ricaricamento

#### Scenario: Lievito ricordato
- **WHEN** l'utente sceglie il lievito secco attivo e salva
- **THEN** la ricetta riporta il secco attivo e i suoi grammi

#### Scenario: Risalvataggio con osservazioni
- **WHEN** una ricetta con due osservazioni viene risalvata con lo stesso nome e ore diverse
- **THEN** la ricetta ha le ore nuove e ancora le due osservazioni

### Requirement: Caricare ed eliminare
L'utente SHALL poter caricare una preferita nel modulo ed eliminarla.

#### Scenario: Caricamento
- **WHEN** l'utente tocca una preferita
- **THEN** il modulo assume i suoi ingressi e il piano si aggiorna

#### Scenario: Eliminazione
- **WHEN** l'utente elimina una preferita
- **THEN** sparisce dall'elenco e dal browser

### Requirement: Solo nel browser
Le ricette e gli ultimi valori MUST restare nel localStorage del dispositivo; se lo storage non è disponibile la pagina SHALL funzionare comunque, senza salvataggio.

#### Scenario: Storage bloccato
- **WHEN** il localStorage solleva un'eccezione
- **THEN** il calcolo funziona e il salvataggio è disattivato con un messaggio
