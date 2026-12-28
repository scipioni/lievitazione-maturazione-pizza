# Prova su telefono vero (Q17)

I test automatici girano su Chromium desktop. Questa lista si fa a mano,
una volta su Android (Chrome) e una su iPhone (Safari), dopo ogni modifica
importante. Indirizzo: https://impasto-pizza.pages.dev

| # | Passo | Atteso | Android | iPhone |
|---|---|---|---|---|
| 1 | Apri l'indirizzo con la rete | pagina con intestazione rossa e piano | | |
| 2 | Tocca un campo numerico | si apre il tastierino numerico, la pagina non fa zoom | | |
| 3 | Usa il modulo con il pollice, a una mano | tutti i campi e i pulsanti si raggiungono | | |
| 4 | Installa: Chrome ⋮ → «Aggiungi a schermata Home»; Safari Condividi → «Aggiungi alla schermata Home» | icona con la pizza | | |
| 5 | Chiudi tutto, modalità aereo, apri dall'icona | si apre a tutto schermo e calcola | | |
| 6 | Salva una ricetta preferita, chiudi e riapri | la ricetta c'è ancora | | |
| 7 | Imposta l'ora d'inizio | orari del giorno con «+1 g» dove serve | | |
| 8 | Scegli giorno e ora del forno, poi trascina con il pollice lo slider fra frigo e ambiente | lo slider si muove senza far scorrere la pagina; ora d'uscita e ore cambiano | | |
| 9 | Chiudi e riapri l'app | stessa ricetta con le stesse ore; impasto adesso, forno spostato | | |

Annota esito e modello del telefono; un problema diventa una voce in
«Dopo LCA» di `docs/affinamento/stato.md`.


## Guida (C18, Q36)

Lista per la guida passo per passo, su Android (Chrome) e iPhone (Safari e
app sulla schermata home). Rispondi sì o no a ogni riga e annota modello del
telefono e versione del sistema. Serve il telefono con la rete per il punto 0.

| # | Passo | Atteso | Android | iPhone |
|---|---|---|---|---|
| 0 | Apri l'indirizzo e scorri in fondo alla pagina | c'è «versione 12» o successiva: annotala | | |
| 1 | Installa l'app (vedi passo 4 sopra), aprila dall'icona. Scegli **Tonda** (con la teglia i passi sono 9) e fallo prima delle 20:00, così T + 28 h cade domani. Ora d'impasto **adesso** (chiamala T), forno **domani** a T + 28 h (per esempio impasto alle 18:00, forno domani alle 22:00), slider a **4 h** di ambiente; apri «Puntata con pieghe», accendila con **1 h**, **3** serie, ogni **15** min. Tocca «Avvia l'impasto adesso» | la guida mostra la fase «Puntata» e il conto alla prossima serie | | |
| 2 | Modalità aereo, chiudi l'app (anche dalle app recenti), riaprila dall'icona | stessa fase «Puntata», il conto è sceso | | |
| 3 | Spegni lo schermo e aspetta che passino più di T + 15 min; riaccendi e torna all'app | è evidenziata la prima serie di pieghe: «Fai una serie di pieghe: …» | | |
| 4 | Togli la modalità aereo. Tocca «Aggiungi al calendario» e apri il file con il calendario del telefono | gli **8 passi** entrano nel calendario agli orari T, T + 15 min, T + 30 min, T + 45 min, T + 1 h, T + 24 h, T + 27 h 15 min, T + 28 h, **ciascuno con l'allarme**; fai uno screenshot di un evento con l'allarme | | |
| 5 | Imposta il blocco automatico dello schermo a 1 min o meno. Spunta «Schermo acceso» e lascia il telefono fermo per 3 min | lo schermo resta acceso | | |
| 6 | Togli la spunta e lascia il telefono fermo | lo schermo si spegne al blocco automatico | | |

Alla fine tocca «Termina l'impasto». Le risposte vanno nell'esito della change
`prova-guida` (`openspec/changes/prova-guida/design.md`): un «no» al passo 4
non è un errore da correggere subito, ma una voce nuova o una domanda.

## Account (C9, Q25)

Accesso con il Telegram vero, su un telefono e poi su un secondo dispositivo.
Usa una ricetta di prova: il passo 5 cancella i dati sul server. Finché sul
database online non si applica la migrazione 0002, dopo la pubblicazione della
versione 15, il tuo username Telegram già salvato resta lì (Q50).

| # | Passo | Atteso | Android | iPhone |
|---|---|---|---|---|
| 1 | Salva una ricetta con un'osservazione, poi «Accedi con Telegram» e conferma | torni nell'app, «Collegato come» con il tuo nome | | |
| 2 | Aspetta qualche secondo | «Sincronizzato» | | |
| 3 | Accedi dal secondo dispositivo | la ricetta e l'osservazione compaiono, una volta sola | | |
| 4 | Sul secondo dispositivo tocca «Esci» | torna «Accedi con Telegram», la ricetta resta | | |
| 5 | Sul primo tocca «Cancella account e dati» e conferma | torna «Accedi con Telegram», la ricetta resta nel browser | | |

Le risposte vanno nell'attività 4.3 della change `account-telegram` (Q25).

## Simulatore (C21, Q17)

Lista per il simulatore della tonda, su Android (Chrome) e iPhone (Safari e
app sulla schermata home). Rispondi sì o no a ogni riga e annota modello del
telefono e versione del sistema. Si fa dopo la pubblicazione della versione 14,
quindi dopo la lista della guida qui sopra. I valori attesi vengono
dall'esaminatore di `test/prova-simulatore/`; non usare un forno a cavallo del
cambio dell'ora.

| # | Passo | Atteso | Android | iPhone |
|---|---|---|---|---|
| 0 | Apri l'indirizzo e scorri in fondo alla pagina | c'è «versione 14» o successiva (se no: chiudi e riapri l'app finché compare) | | |
| 1 | Tonda, 1000 g, idratazione 65%, ambiente 20 °C, frigo 4 °C, lievito fresco, senza puntata. Impasto alle **18:00** di oggi, forno **domani** alle **22:00**, cursore su **24 h** di frigo e **4 h** di ambiente. Scorri al «Simulatore dell'impasto» | grammi **1,6**; pronto alle **21:51 +1 g**, tra 20:28 e 23:13; volume alle 22:00 da 1,77× a più del doppio; cuore allo staglio 4,0–4,0 °C, al forno 18,1–19,6 °C | | |
| 2 | Tocca il campo dei grammi, cancella e scrivi **3,2** | si apre il tastierino con la virgola, la pagina non fa zoom, il testo non cambia mentre scrivi | | |
| 3 | Guarda l'ora di «pronto» | **18:56 +1 g**, tra 18:10 e 19:43; «3 h 4 min prima dell'ora del forno: hai cambiato i grammi di lievito» | | |
| 4 | Trascina con il pollice il cursore del volume, avanti e indietro | si muove senza far scorrere la pagina; ora e volume cambiano | | |
| 5 | Modalità aereo, chiudi l'app (anche dalle app recenti), riaprila dall'icona e ripeti il passo 1 | stessi valori | | |
| 6 | Senza aiuto, leggi la sezione e rispondi: quando è pronto l'impasto? perché l'ora è cambiata con i grammi? quanto ci si può fidare? | si capiscono tutte e tre le cose; se no, scrivi quale e perché | | |

Le risposte vanno nella voce Q17 di `docs/affinamento/stato.md` e servono
all'IOC di I5; un «no» diventa una voce nuova.
