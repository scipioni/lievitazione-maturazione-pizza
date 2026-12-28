# Spec Delta

## ADDED Requirements

### Requirement: Grammi di lievito nelle ricette
L'elenco e il dettaglio delle ricette SHALL mostrare i grammi di lievito con la regola del piano: al decimo di grammo, al centesimo sotto 1 g. La quantità salvata non cambia.

#### Scenario: Ricetta con poco lievito
- **WHEN** l'utente salva una tonda di 300 g con 24 h di frigo a 4 °C, 6 h a 20 °C e lievito secco
- **THEN** elenco e dettaglio mostrano 0,14 g di secco attivo, come il piano

#### Scenario: Ricetta salvata prima di questa regola
- **WHEN** si apre una ricetta salvata con una versione precedente con 0,14 g di secco
- **THEN** elenco e dettaglio mostrano 0,14 g senza doverla salvare di nuovo

## MODIFIED Requirements

### Requirement: Solo nel browser
Le ricette e gli ultimi valori MUST restare nel localStorage del dispositivo, salvo le ricette di chi accede con l'account facoltativo, che si sincronizzano con i suoi altri dispositivi; se lo storage non è disponibile la pagina SHALL funzionare comunque, senza salvataggio.

#### Scenario: Storage bloccato
- **WHEN** il localStorage solleva un'eccezione
- **THEN** il calcolo funziona e il salvataggio è disattivato con un messaggio

#### Scenario: Senza account
- **WHEN** l'utente non ha fatto l'accesso e salva una ricetta
- **THEN** nessuna richiesta di rete contiene la ricetta o gli ultimi valori
