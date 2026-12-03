## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Versione visibile
La pagina SHALL mostrare in fondo il numero di versione dell'app, uguale a quello della cache del service worker, e la data di quella versione.

#### Scenario: Versione in fondo alla pagina
- **WHEN** l'utente apre la pagina pubblicata con la cache `impasto-v7`
- **THEN** in fondo legge «versione 7» seguita dalla data
