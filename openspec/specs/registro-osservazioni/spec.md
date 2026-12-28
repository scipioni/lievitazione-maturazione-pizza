# registro-osservazioni Specification

## Purpose

Registrare più osservazioni per ogni ricetta salvata, una per impasto fatto,
con quanto lievito si è usato davvero e com'è andata, e stimare da queste
quanto la dose del calcolo era sopra o sotto il necessario.

## Requirements

### Requirement: Registrare un'osservazione
L'utente SHALL poter aggiungere a una ricetta un numero qualsiasi di osservazioni con data ed esito (poco lievitata, giusta, troppo lievitata) e, facoltativi, voto da 1 a 5, lievito usato (tipo e grammi, anche con i centesimi, proposti dalla ricetta), anticipo o ritardo in ore rispetto al forno previsto, temperatura ambiente reale, farina usata e note.

#### Scenario: Due osservazioni
- **WHEN** l'utente registra due osservazioni sulla stessa ricetta
- **THEN** la ricetta mostra entrambe e restano dopo un ricaricamento

#### Scenario: Grammi con i centesimi
- **WHEN** su una ricetta con 0,14 g di secco l'utente scrive 0,17 in «Lievito usato» e registra
- **THEN** il modulo accetta il valore e l'osservazione mostra 0,17 g anche dopo un ricaricamento

#### Scenario: Grammi proposti
- **WHEN** l'utente apre il modulo della stessa ricetta
- **THEN** «Lievito usato» propone 0,14; se non lo cambia, la stima usa la quantità della ricetta

### Requirement: Stima dell'errore della dose
Per una ricetta tonda con anticipo o ritardo indicato, l'osservazione SHALL riportare l'errore della dose del calcolo: dose giusta = dose usata · (t_eq osservato / t_eq previsto)^1,189, errore = dose del calcolo / dose giusta − 1, con t_eq osservato dalle ore di ambiente corrette e dalla temperatura reale se indicata; il lievito usato si converte in fresco equivalente. Per la teglia l'errore non si stima e l'osservazione con «Pronta» indicata lo dice.

#### Scenario: Tonda pronta 2 h prima con la dose del calcolo
- **WHEN** tonda con 24 h di frigo a 4 °C e 6 h a 20 °C è pronta 2 h prima
- **THEN** l'errore stimato è circa +37% (il calcolo dava troppo lievito)

#### Scenario: Doppio lievito, pronta in orario
- **WHEN** l'utente ha usato il doppio del lievito di una ricetta tonda ed è pronta in orario
- **THEN** l'errore stimato è −50%

#### Scenario: Teglia pronta 2 h prima con la dose del calcolo
- **WHEN** una ricetta teglia ha un'osservazione pronta 2 h prima, anche registrata con una versione precedente
- **THEN** l'osservazione mostra «pronta 2 h prima» e che per la teglia la dose non si corregge da quest'ora, senza percentuali

#### Scenario: Teglia pronta in orario
- **WHEN** una ricetta teglia ha un'osservazione pronta in orario
- **THEN** l'osservazione mostra «pronta in orario» e la stessa frase, senza dire che la dose del calcolo è giusta

### Requirement: Eliminare un'osservazione
L'utente SHALL poter eliminare una singola osservazione; resta il segno di cancellazione con la data, così una copia precedente non la fa ricomparire.

#### Scenario: Eliminazione
- **WHEN** l'utente elimina un'osservazione
- **THEN** sparisce dalla ricetta e non torna unendo una copia precedente

### Requirement: Tetto della ricetta
Una ricetta SHALL restare entro 30 KB con le sue osservazioni; oltre, la registrazione è rifiutata con un messaggio che suggerisce di salvare la ricetta con un altro nome.

#### Scenario: Ricetta piena
- **WHEN** un'osservazione porterebbe la ricetta oltre 30 KB
- **THEN** l'osservazione non si registra e compare «Ricetta piena»

### Requirement: Stima dell'errore con la puntata
Per una ricetta tonda la stima dell'errore della dose SHALL contare la puntata della ricetta come fa il calcolo: le ore di puntata alla temperatura ambiente (quella reale, se l'osservazione la riporta), il resto del frigo come frigo.

#### Scenario: Pronta in orario con la puntata
- **WHEN** una ricetta tonda con 1 h di puntata ha un'osservazione pronta in orario, con la dose del calcolo e senza temperatura reale
- **THEN** l'errore stimato della dose è 0%

### Requirement: Come si misura «Pronta»
Accanto a «Pronta» il modulo dell'osservazione SHALL dire, secondo il tipo della ricetta, che cosa si intende: per la tonda l'impasto al doppio del volume di fine impasto o, se la ricetta ha serie di pieghe, del volume dopo l'ultima serie, frigo compreso; per la teglia i panetti pronti da stendere a giudizio di chi impasta, con il raddoppio da scrivere nelle note.

#### Scenario: Ricetta tonda
- **WHEN** l'utente apre il modulo di una ricetta tonda senza pieghe
- **THEN** il testo parla del doppio del volume di fine impasto

#### Scenario: Ricetta teglia
- **WHEN** l'utente apre il modulo di una ricetta teglia
- **THEN** il testo parla dei panetti pronti da stendere e non chiede il doppio da fine impasto

#### Scenario: Ricetta tonda con le pieghe
- **WHEN** l'utente apre il modulo di una ricetta tonda con la puntata e 3 serie di pieghe
- **THEN** il testo parla del doppio del volume che l'impasto aveva dopo l'ultima serie di pieghe
