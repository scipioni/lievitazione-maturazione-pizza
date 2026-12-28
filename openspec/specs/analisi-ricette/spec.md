# analisi-ricette Specification

## Purpose

Trovare le ricette migliori confrontando le osservazioni registrate: voto
medio, esiti e quanto la dose del calcolo si è dimostrata giusta.

## Requirements

### Requirement: Classifica
La pagina SHALL elencare le ricette con almeno un voto in ordine di voto medio ponderato, (somma dei voti + 2 · 3) / (numero di voti + 2), poi per numero di voti, evidenziando la prima.

#### Scenario: Una sola prova da 5 non vince
- **WHEN** la ricetta A ha voti 5, 5, 4 e la ricetta B un solo 5
- **THEN** A precede B

#### Scenario: Ricette senza voti
- **WHEN** una ricetta ha osservazioni senza voto
- **THEN** non compare nella classifica

### Requirement: Dettagli per ricetta
Ogni voce della classifica SHALL mostrare voto medio e numero di voti, tipo, idratazione, ore, lievito (grammi con la regola del piano), conteggio degli esiti e, per la tonda, errore medio stimato della dose, con la correzione suggerita.

#### Scenario: Errore medio
- **WHEN** una ricetta tonda ha osservazioni con errore stimato
- **THEN** la voce indica l'errore medio e la percentuale di lievito da provare

#### Scenario: Teglia
- **WHEN** una ricetta teglia ha voti e osservazioni con anticipo o ritardo
- **THEN** la voce ha voto, esiti e posizione in classifica come prima, senza errore della dose né correzione, e la nota sotto la classifica dice che la dose riguarda solo la tonda

### Requirement: Filtro per tipo
La classifica SHALL poter mostrare tutte le ricette, solo tonde o solo teglie.

#### Scenario: Solo tonde
- **WHEN** l'utente sceglie «Tonda»
- **THEN** la classifica contiene solo ricette tonde
