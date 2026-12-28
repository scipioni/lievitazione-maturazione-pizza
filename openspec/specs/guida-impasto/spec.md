# guida-impasto Specification

## Purpose

Seguire un impasto mentre lo si fa: avviarlo, vedere la fase corrente con che cosa fare, perché e quando comincia il passo dopo, anche offline, e portare i passi nel calendario.

## Requirements

### Requirement: Avvio dell'impasto
La pagina SHALL offrire «Avvia l'impasto adesso» quando il calcolo è valido e nessun impasto è in corso. L'avvio SHALL salvare nel dispositivo un solo impasto in corso, con l'istante dell'avvio e gli ingressi del modulo in quel momento, puntata compresa. Le durate SHALL restare quelle del programma: ogni passo cade all'istante dell'avvio più le sue ore, anche se l'avvio arriva dopo l'ora d'impasto del modulo. Modifiche successive al modulo MUST NOT cambiare l'impasto in corso.

#### Scenario: Avvio in orario
- **WHEN** con l'ora d'impasto alle 18:07, la tonda con 24 h di frigo e 4 h di ambiente e la puntata di 1 h con 3 serie ogni 15 min, l'utente tocca «Avvia l'impasto adesso» alle 18:07 del 15 dicembre 2026 (Europe/Rome)
- **THEN** la guida mostra le pieghe alle 18:22, 18:37 e 18:52, il frigo alle 19:07, l'uscita e lo staglio alle 18:07 del giorno dopo, l'accensione alle 21:22 e il forno alle 22:07

#### Scenario: Avvio in ritardo
- **WHEN** l'utente avvia l'impasto 40 min dopo l'ora d'impasto del modulo
- **THEN** ogni passo, forno compreso, cade 40 min dopo l'orario del programma del modulo

#### Scenario: Modulo cambiato dopo l'avvio
- **WHEN** dopo l'avvio l'utente cambia idratazione, slider o puntata nel modulo
- **THEN** i passi della guida restano quelli dell'avvio

#### Scenario: Calcolo non valido
- **WHEN** il modulo dà un errore (per esempio l'ora del forno prima dell'ora d'impasto)
- **THEN** «Avvia l'impasto adesso» non è disponibile

#### Scenario: Puntata non valida
- **WHEN** la puntata del modulo non è valida per le ore di frigo
- **THEN** «Avvia l'impasto adesso» non è disponibile e la pagina dice perché

### Requirement: Passi della guida
I passi SHALL venire dagli eventi del programma, con in più una serie di pieghe a ogni multiplo dell'intervallo della puntata (la prima dopo un intervallo, l'ultima prima del frigo). Azioni che cadono nello stesso minuto SHALL formare un solo passo, con le loro istruzioni in ordine. Ogni passo SHALL avere un nome di fase, che cosa fare e perché. Gli istanti SHALL essere assoluti: le ore tra due passi sono ore reali anche attraverso il cambio dell'ora.

#### Scenario: Cambio dell'ora
- **WHEN** la tonda con 48 h di frigo e 4 h di ambiente, senza puntata, è avviata il 23 ottobre 2026 alle 18:07 (+02:00)
- **THEN** uscita e staglio cadono il 25 ottobre alle 17:07 (+01:00), l'accensione alle 20:22 e il forno alle 21:07

#### Scenario: Senza frigo
- **WHEN** l'impasto ha 0 h di frigo
- **THEN** non ci sono passi di frigo, uscita o pieghe, e il primo passo comincia con l'impasto a temperatura ambiente (con lo staglio nello stesso passo se cade nello stesso minuto)

#### Scenario: Puntata senza pieghe
- **WHEN** la puntata ha 0 serie
- **THEN** non ci sono passi di pieghe e il frigo cade alla fine della puntata

### Requirement: Fase corrente
Con un impasto in corso la pagina SHALL mostrare al più una fase corrente, evidenziata nell'elenco dei passi, con che cosa fare, perché, il passo dopo con il suo orario e il tempo che manca al minuto. Una fase SHALL valere dal suo passo (compreso) al passo dopo (escluso). Prima del primo passo SHALL dire «Non ancora iniziato»; dall'istante del forno SHALL dire «Finito».

#### Scenario: Confine tra due fasi
- **WHEN** l'orologio arriva all'istante di un passo
- **THEN** la fase corrente è quella che comincia con quel passo

#### Scenario: Dopo il forno
- **WHEN** la pagina si apre dopo l'istante del forno
- **THEN** la guida dice «Finito» e nessun passo è evidenziato come corrente

### Requirement: Orari della guida nel fuso del dispositivo
Gli orari dei passi SHALL essere mostrati nel fuso attuale del dispositivo; quando lo scarto di un passo differisce da quello del passo prima, l'orario SHALL portare il nome del fuso.

#### Scenario: Altro fuso
- **WHEN** la pagina si riapre con il dispositivo in un altro fuso
- **THEN** i passi hanno gli stessi istanti e gli orari mostrati sono quelli del nuovo fuso

#### Scenario: Ora ripetuta
- **WHEN** due passi cadono prima e dopo il ritorno all'ora solare
- **THEN** l'orario del secondo porta il nome del fuso, così i due orari si distinguono

### Requirement: Aggiornamento con l'orologio
Mentre la pagina è aperta la fase corrente e il conto alla rovescia SHALL aggiornarsi da soli, senza tocchi, entro 60 s da un confine. Al ritorno sulla pagina (anche dopo la sospensione del telefono) SHALL aggiornarsi subito. Dopo una ricarica, anche senza rete, SHALL ritrovare lo stesso impasto in corso.

#### Scenario: Senza tocchi
- **WHEN** l'orologio passa un confine con la pagina aperta e nessun tocco
- **THEN** entro 60 s la pagina mostra la fase nuova

#### Scenario: Ritorno dopo la sospensione
- **WHEN** l'orologio avanza di 3 h senza che i timer della pagina scattino e poi la pagina torna visibile
- **THEN** entro 1 s la pagina mostra la fase e il conto giusti

#### Scenario: Ricarica offline
- **WHEN** a metà del frigo la pagina si ricarica senza rete
- **THEN** mostra lo stesso impasto, la stessa fase e lo stesso conto

### Requirement: Un solo impasto in corso, solo nel dispositivo
L'impasto in corso SHALL essere uno solo e SHALL restare nel browser del dispositivo: MUST NOT entrare negli ultimi valori, nelle ricette preferite, nei file esportati né nella sincronizzazione dell'account. «Termina l'impasto» SHALL toglierlo; dopo, la pagina SHALL offrire di nuovo l'avvio.

#### Scenario: Termina e riavvia
- **WHEN** l'utente termina l'impasto in corso e ne avvia un altro
- **THEN** la guida mostra solo il nuovo, anche dopo una ricarica

#### Scenario: Esportazione e sincronizzazione
- **WHEN** con un impasto in corso l'utente esporta il file JSON o il dispositivo sincronizza le ricette
- **THEN** né i file JSON e CSV né i dati inviati contengono l'impasto in corso

### Requirement: Aggiungi al calendario
Con un impasto in corso la pagina SHALL offrire un file iCalendar (RFC 5545) con un evento per passo all'istante del passo, in UTC, ciascuno con un allarme a quell'istante; il titolo di ogni evento SHALL essere che cosa fare. Per un passo con più azioni il titolo SHALL unire le istruzioni in ordine. Il file SHALL rispettare il formato: righe chiuse da CRLF, non più lunghe di 75 ottetti senza spezzare un carattere, UID e DTSTAMP in ogni evento.

#### Scenario: File del calendario
- **WHEN** con l'impasto dello scenario «Avvio in orario» l'utente tocca «Aggiungi al calendario»
- **THEN** scarica un file .ics con 8 eventi agli istanti dei passi, ciascuno con un allarme

### Requirement: Schermo acceso
Dove il browser lo consente la guida SHALL offrire «Schermo acceso», che chiede di tenere lo schermo acceso finché la pagina è visibile e lo richiede di nuovo quando la pagina torna visibile. Togliendo la scelta lo schermo SHALL tornare libero e non essere più richiesto. Dove il browser non lo consente la scelta non SHALL comparire; se il browser rifiuta, la pagina SHALL dirlo senza errori.

#### Scenario: Ritorno sulla pagina
- **WHEN** con «Schermo acceso» attivo la pagina passa in secondo piano (il browser rilascia lo schermo) e poi torna visibile
- **THEN** la pagina chiede di nuovo lo schermo acceso

#### Scenario: Browser senza Wake Lock
- **WHEN** il browser non ha la funzione
- **THEN** «Schermo acceso» non è offerto e la guida funziona lo stesso

### Requirement: Testi della guida sostenuti
Le spiegazioni dei passi SHALL dire solo ciò che le fonti sostengono (P6): le pieghe danno forza all'impasto; MUST NOT dire che la puntata o le pieghe rendono l'impasto più estensibile o l'alveolatura più regolare.

#### Scenario: Testi delle pieghe e della puntata
- **WHEN** la guida mostra un passo di puntata o di pieghe
- **THEN** la spiegazione non parla di estensibilità né di alveolatura, e quella delle pieghe dice che danno forza all'impasto

### Requirement: Guida dal telefono
La sezione della guida SHALL stare in una larghezza di 360 px senza scorrimento orizzontale, con pulsanti e caselle alti almeno 44 px.

#### Scenario: 360 px
- **WHEN** la pagina è larga 360 px con un impasto in corso
- **THEN** non c'è scorrimento orizzontale e ogni comando della guida è alto almeno 44 px

### Requirement: Testi secondo il tipo di impasto
I testi della guida e del calendario SHALL seguire il tipo dell'impasto in corso: per la teglia lo staglio parla di panetti e l'accensione dice di scaldare il forno vuoto, senza la teglia.

#### Scenario: Accensione con la teglia già stesa
- **WHEN** una teglia con 48 h di frigo e 2 h di ambiente arriva al passo dell'accensione, mezz'ora dopo la stesura
- **THEN** la guida dice di accendere il forno vuoto e che la teglia con l'impasto entra solo quando è caldo, e non parla di pietra

#### Scenario: Staglio della teglia
- **WHEN** la stessa teglia arriva allo staglio
- **THEN** la guida e l'evento del calendario parlano di panetti, non di panielli

#### Scenario: Testi della tonda
- **WHEN** l'impasto è una tonda
- **THEN** lo staglio parla di panielli e l'accensione dice di scaldare la pietra o la teglia nel forno
