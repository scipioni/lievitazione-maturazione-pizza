# registro-osservazioni Specification

## Purpose

Registrare più osservazioni per ogni ricetta salvata, una per impasto fatto,
con quanto lievito si è usato davvero e com'è andata, e stimare da queste
quanto la dose del calcolo era sopra o sotto il necessario.

## Requirements

### Requirement: Registrare un'osservazione
L'utente SHALL poter aggiungere a una ricetta un numero qualsiasi di osservazioni con data ed esito (poco lievitata, giusta, troppo lievitata) e, facoltativi, voto da 1 a 5, lievito usato (tipo e grammi, proposti dalla ricetta), anticipo o ritardo in ore rispetto al forno previsto, temperatura ambiente reale, farina usata e note.

#### Scenario: Due osservazioni
- **WHEN** l'utente registra due osservazioni sulla stessa ricetta
- **THEN** la ricetta mostra entrambe e restano dopo un ricaricamento

### Requirement: Stima dell'errore della dose
Con anticipo o ritardo indicato, l'osservazione SHALL riportare l'errore della dose del calcolo: dose giusta = dose usata · (t_eq osservato / t_eq previsto)^1,189, errore = dose del calcolo / dose giusta − 1, con t_eq osservato dalle ore di ambiente corrette e dalla temperatura reale se indicata; il lievito usato si converte in fresco equivalente.

#### Scenario: Teglia pronta 2 h prima con la dose del calcolo
- **WHEN** teglia con 24 h di frigo a 4 °C e 5 h a 20 °C è pronta 2 h prima
- **THEN** l'errore stimato è circa +43% (il calcolo dava troppo lievito)

#### Scenario: Doppio lievito, pronta in orario
- **WHEN** l'utente ha usato il doppio del lievito della ricetta ed è pronta in orario
- **THEN** l'errore stimato è −50%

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
La stima dell'errore della dose SHALL contare la puntata della ricetta come fa il calcolo: le ore di puntata alla temperatura ambiente (quella reale, se l'osservazione la riporta), il resto del frigo come frigo.

#### Scenario: Pronta in orario con la puntata
- **WHEN** una ricetta con 1 h di puntata ha un'osservazione pronta in orario, con la dose del calcolo e senza temperatura reale
- **THEN** l'errore stimato della dose è 0%
