# Spec Delta

## ADDED Requirements

### Requirement: Accesso facoltativo con Telegram
La pagina SHALL offrire «Accedi con Telegram» solo quando il server risponde; l'accesso usa OpenID Connect con codice e PKCE, verifica il token RS256 con le chiavi di Telegram e crea una sessione con un cookie `HttpOnly; Secure; SameSite=Lax`. Senza accesso l'app funziona come prima e nessun dato lascia il browser.

#### Scenario: Accesso
- **WHEN** l'utente tocca «Accedi con Telegram» e conferma su Telegram
- **THEN** torna alla pagina e vede «Collegato come» con il suo nome

#### Scenario: Senza server
- **WHEN** la pagina è servita senza le Functions
- **THEN** la sezione Account non compare

#### Scenario: Senza sessione
- **WHEN** una richiesta di sincronizzazione arriva senza sessione valida
- **THEN** il server risponde 401

### Requirement: Sincronizzazione delle ricette
Da collegato, la pagina SHALL inviare le ricette cambiate e ricevere quelle degli altri dispositivi con le regole di D17 e D18, dopo ogni modifica, al ritorno della rete, quando la pagina torna visibile e con «Sincronizza ora»; al primo accesso invia anche le ricette salvate prima.

#### Scenario: Due telefoni
- **WHEN** l'utente salva una ricetta su un telefono collegato e accede da un secondo
- **THEN** il secondo telefono mostra la ricetta, anche quella salvata prima dell'accesso

#### Scenario: Cancellazione propagata
- **WHEN** l'utente elimina una ricetta su un telefono e l'altro sincronizza
- **THEN** la ricetta sparisce anche dall'altro

#### Scenario: Ricetta troppo grande
- **WHEN** una ricetta supera il limite del server dopo l'unione
- **THEN** la pagina avvisa che resta solo in questo browser e le altre ricette si sincronizzano

### Requirement: Uscita e cancellazione dell'account
La pagina SHALL permettere di uscire e di cancellare account, ricette e osservazioni dal server, con una conferma; in entrambi i casi le ricette restano nel browser. Un'informativa breve SHALL dire quali dati si salvano e perché.

#### Scenario: Uscita
- **WHEN** l'utente tocca «Esci»
- **THEN** la sessione termina, le ricette restano nel browser e il server non lo riconosce più

#### Scenario: Cancellazione dell'account
- **WHEN** l'utente conferma «Cancella account e dati» e poi accede di nuovo da un telefono nuovo
- **THEN** il telefono nuovo non riceve nessuna ricetta
