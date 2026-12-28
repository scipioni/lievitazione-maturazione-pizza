# account-sincronizzazione Specification

## Purpose

Salvare online ricette e osservazioni di chi sceglie di accedere con Telegram,
per ritrovarle sugli altri dispositivi, conservando sul server solo i dati che
servono.

## Requirements

### Requirement: Dati salvati dall'account
Con l'accesso il server SHALL salvare dell'utente solo l'identificativo Telegram, il nome, le ricette e le osservazioni, oltre ai dati tecnici di sessione e sincronizzazione. Lo username Telegram MUST NOT essere salvato né restituito alla pagina, anche quando Telegram lo invia; quello salvato da versioni precedenti SHALL essere cancellato senza perdere account, sessioni e ricette. L'informativa della pagina SHALL elencare gli stessi dati personali e dire perché si salvano.

#### Scenario: Accesso di chi ha uno username
- **WHEN** accede un utente per cui Telegram invia nome e username
- **THEN** nel database c'è il nome e in nessuna tabella c'è lo username, e la pagina riceve solo il nome

#### Scenario: Account creato prima
- **WHEN** si aggiorna un database con un utente, la sua sessione, una ricetta e lo username salvato
- **THEN** lo username non c'è più, la sessione vale ancora e la ricetta è la stessa

#### Scenario: Utente senza nome
- **WHEN** accede un utente per cui Telegram invia lo username ma non il nome
- **THEN** la pagina dice «Collegato come utente Telegram»

#### Scenario: Informativa
- **WHEN** la sezione Account è visibile, con o senza accesso
- **THEN** l'informativa nomina identificativo Telegram, nome, ricette e osservazioni e dice che servono a sincronizzare i dispositivi
