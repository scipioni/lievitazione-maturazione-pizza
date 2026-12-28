# Spec Delta

## MODIFIED Requirements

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
