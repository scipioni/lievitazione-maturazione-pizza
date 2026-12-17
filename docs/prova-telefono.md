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

Annota esito e modello del telefono; un problema diventa una voce in
«Dopo LCA» di `docs/affinamento/stato.md`.


## Guida (C18, Q36)

Lista per la guida passo per passo, su Android (Chrome) e iPhone (Safari e
app sulla schermata home). Rispondi sì o no a ogni riga e annota modello del
telefono e versione del sistema. Serve il telefono con la rete per il punto 0.

| # | Passo | Atteso | Android | iPhone |
|---|---|---|---|---|
| 0 | Apri l'indirizzo e scorri in fondo alla pagina | c'è «versione 12» (se no: chiudi e riapri l'app finché compare) | | |
| 1 | Installa l'app (vedi passo 4 sopra), aprila dall'icona. Ora d'impasto **adesso** (chiamala T), forno **domani** a T + 28 h (per esempio impasto alle 18:00, forno domani alle 22:00), slider a **4 h** di ambiente; apri «Puntata con pieghe», accendila con **1 h**, **3** serie, ogni **15** min. Tocca «Avvia l'impasto adesso» | la guida mostra la fase «Puntata» e il conto alla prossima serie | | |
| 2 | Modalità aereo, chiudi l'app (anche dalle app recenti), riaprila dall'icona | stessa fase «Puntata», il conto è sceso | | |
| 3 | Spegni lo schermo e aspetta che passino più di T + 15 min; riaccendi e torna all'app | è evidenziata la prima serie di pieghe: «Fai una serie di pieghe: …» | | |
| 4 | Togli la modalità aereo. Tocca «Aggiungi al calendario» e apri il file con il calendario del telefono | gli **8 passi** entrano nel calendario agli orari T, T + 15 min, T + 30 min, T + 45 min, T + 1 h, T + 24 h, T + 27 h 15 min, T + 28 h, **ciascuno con l'allarme**; fai uno screenshot di un evento con l'allarme | | |
| 5 | Imposta il blocco automatico dello schermo a 1 min o meno. Spunta «Schermo acceso» e lascia il telefono fermo per 3 min | lo schermo resta acceso | | |
| 6 | Togli la spunta e lascia il telefono fermo | lo schermo si spegne al blocco automatico | | |

Alla fine tocca «Termina l'impasto». Le risposte vanno nell'esito della change
`prova-guida` (`openspec/changes/prova-guida/design.md`): un «no» al passo 4
non è un errore da correggere subito, ma una voce nuova o una domanda.
