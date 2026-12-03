# Spec Delta

## ADDED Requirements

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
