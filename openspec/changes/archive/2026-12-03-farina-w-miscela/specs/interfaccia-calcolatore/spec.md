# Spec Delta

## ADDED Requirements

### Requirement: W consigliato nel piano
Accanto ai grammi di farina la pagina SHALL mostrare il W consigliato come intervallo, dichiarato indicativo, aggiornato a ogni modifica degli ingressi.

#### Scenario: Caso predefinito con 24 h di frigo
- **WHEN** l'utente imposta tonda, 65%, 24 h di frigo e 6 h di ambiente
- **THEN** il piano mostra «W 300–350» con la dicitura «indicativo»

#### Scenario: Cambio delle ore
- **WHEN** l'utente porta le ore di frigo da 24 a 48
- **THEN** l'intervallo mostrato diventa 333–383 senza altre azioni

### Requirement: Miscela di due farine nella pagina
La pagina SHALL offrire una sezione richiudibile «Ho due farine» con due campi W facoltativi; con entrambi validi SHALL mostrare i grammi di ciascuna farina e il W ottenuto, aggiornati a ogni modifica; con un obiettivo fuori dai due W SHALL dire quale farina usare da sola e se questa sta già nell'intervallo consigliato o se il W consigliato non si raggiunge. Con i campi vuoti il piano resta invariato.

#### Scenario: Due farine che comprendono l'obiettivo
- **WHEN** con il piano a W 300–350 l'utente inserisce 240 e 400
- **THEN** la sezione mostra i grammi delle due farine, la cui somma è la farina del piano, e un W ottenuto di circa 325

#### Scenario: Farine troppo deboli
- **WHEN** con il piano a W 300–350 l'utente inserisce 200 e 260
- **THEN** la sezione dice di usare solo la W 260 e che il W consigliato non si raggiunge

#### Scenario: Farina più vicina già nell'intervallo
- **WHEN** con il piano a W 300–350 l'utente inserisce 330 e 400
- **THEN** la sezione dice di usare solo la W 330 e che è già nell'intervallo consigliato

#### Scenario: Valore non valido
- **WHEN** l'utente inserisce 40 in un campo W
- **THEN** la sezione segnala il valore e il resto del piano non cambia

#### Scenario: Schermo stretto
- **WHEN** la pagina è larga 360 px con la sezione aperta
- **THEN** non c'è scorrimento orizzontale e i due campi hanno un'area di tocco di almeno 44 px
