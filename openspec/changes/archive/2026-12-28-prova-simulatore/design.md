# Design: prova-simulatore

## Context

Vedi proposal.md, «Why». P-021 (`prototipi/021-prova-simulatore/`) ha banco, esaminatore e varianti; il suo `prepara.mjs` aggiungeva il simulatore a una copia della versione 12 e non si applica più. C20 ha tenuto gli stessi id nella pagina. `test/account.test.mjs` mostra come avviare le Functions vere con il finto Telegram. C18 (`test/prova-guida/`) è il modello di una change di sola prova.

## Goals / Non-Goals

**Goals:** misurare CS9 sul prodotto; togliere i limiti di portata di P-021 che si possono togliere senza un telefono e senza un impasto.

**Non-Goals:** correggere il prodotto (un punto fallito apre una voce per una change successiva); tarare ora, volume o cuore (Q40, Q43, Q46); la teglia (Q49); aspettare le risposte dal telefono per archiviare.

## Decisions

- **Prodotto da `git archive cef87ca`** in una cartella temporanea, con il CSS generato lì: la prova non dipende da file modificati nel frattempo. Le varianti sono sostituzioni di testo su altre copie; un'ancora non trovata una volta sola è un errore. Alternativa scartata: provare il sito pubblicato, che ha la versione 12 finché l'utente non fa il push.
- **Riferimento senza simulatore**: `git archive f3369fd` (C19), la versione subito prima.
- **Esaminatore di P-021 riscritto in `test/prova-simulatore/esaminatore.mjs`** copiando il conto e il confronto senza cambiarne regole, costanti o tolleranze; `termico.mjs` si importa da P-020. Una prova può usare le evidenze: il divieto di importarle vale per il prodotto. Un controllo confronta il conto copiato con quello di P-021 su tutti i 999 casi.
- **Un adattamento nella lettura della pagina**: in C20 i grammi scritti restano se gli ingressi non cambiano, in P-021 tornavano sempre. Prima di ogni caso si passa quindi da un programma neutro (777 g), così il campo riparte dalla proposta.
- **Telefono fuori dal verdetto sul prodotto**: la lista si scrive qui, le risposte vanno in Q17 e servono all'IOC di I5, che senza prova d'uso resta «no». Così la change si può archiviare senza aspettare la pubblicazione.
- Nessuna nuova D.

## Criterio di accettazione

Scritto a prodotto congelato (cef87ca), prima degli script. Supera le 40 righe indicative perché ripete i cinque punti di P-021 e ne aggiunge due.

Regole comuni: Chromium di sistema, 360 × 740, it-IT, Europe/Rome, orologio fermo alle 10:00 del 2026-12-08 salvo dove detto; browser avviato con `--lang=it-IT` e `LANG=it_IT.UTF-8` (con la sola lingua del contesto «18,5» digitato diventa 185). Errori di pagina e di console contati, tranne «Failed to load resource» verso `/api/` sul server statico o senza rete e il 401 di `/api/io` prima dell'accesso. Gli script non importano `app/simulatore.js`. Un caso che non gira conta come fallito. Una variante conta come caduta solo per la chiave d'errore indicata, non per un tempo scaduto.

0. **Prodotto congelato.** All'inizio e alla fine `git diff cef87ca -- app server functions migrations` è vuoto, senza file non tracciati lì dentro. Il conto dell'esaminatore coincide con quello di P-021 sui 999 casi (ora entro 0,01 min); le funzioni del conto e del confronto si estraggono dal testo di `prova.mjs`, che importato avvierebbe la prova, e ogni riga diversa si elenca nell'output.
1. **CS9 e ora** (punto 1 di P-021). 999 casi (21 righe De Santis e 312 programmi di griglia, per tre lieviti), 36 con grammi modificati, 33 ai bordi, 6 al cambio dell'ora, 30 aggiunti dal revisore e **36 nuovi** (sotto), riportati a parte. In ognuno ora e fascia entro 2 min dall'esaminatore; con i grammi proposti «pronto» entro 1 h dal forno, oppure spiegato con causa e differenza giuste (entro 6 min); spiegazione presente se e solo se lo scarto supera 15 min (tolleranza 2 min); grammi non validi, ritorno alla proposta e teglia come da specifica.
2. **Volume e avvisi** (punto 2). In ogni caso, al 25, 50, 75, 100 e 125% di «pronto», fascia entro 0,02 con la regola del doppio; il cursore accetta ognuna di quelle ore; «non tarato», fuori campo, W e tenuta dove servono e solo lì.
3. **Cuore** (punto 3). 12 casi entro 0,5 °C e 15 aggiunti entro 0,2 °C da `termico.mjs`, allo staglio e al forno.
4. **Niente rotto** (punto 4). Dose, ingredienti, lieviti, programma, avvisi e W uguali al riferimento f3369fd in tutti i casi dei punti 1–3; `npm test` passa sulla copia; con i tre guasti di P-021 nella copia cade almeno un test in ciascuno dei file modello, interfaccia, guida, guida-pagina, ricette, offline e simulatore (`sync` e `account` girano, ma i guasti non li riguardano); ricarica senza rete con gli stessi testi; nessuno scorrimento orizzontale; nessun errore.
5. **Velocità** (punto 5). Ricalcolo completo ≤ 100 ms (mediana di 20, si riporta il massimo) con la CPU 4 volte più lenta, 72 h di frigo, 1 e 10 kg, senza altre prove in corso.
6. **Valori digitati** (nuovo). I 12 programmi nuovi con il lievito fresco (con la puntata: 0 serie, 20 min, digitati) e 3 modifiche dei grammi, tutto come farebbe una persona: campi svuotati e scritti un tasto alla volta, tipo e lievito scelti con il clic, ore di ambiente con le frecce della tastiera sul cursore, grammi con la virgola. Stesse verifiche dei punti 1 e 2. Il cursore del volume trascinato con il mouse a metà e in fondo, e spostato di 10 passi con le frecce: ora e volume dell'esaminatore per il valore raggiunto. Dopo ogni tasto nei grammi il fuoco resta nel campo e il testo è quello digitato; con il cursore spostato, cambiare i grammi non cambia l'ora scelta.
7. **Account e dati** (nuovo). Functions vere in locale, D1 locale e finto Telegram, sul prodotto congelato. La stessa sequenza (accesso, programma, ricetta salvata, osservazione, sincronizzazione, secondo dispositivo, esportazione JSON e CSV) si fa due volte da zero, senza e con il simulatore usato a ogni passo (grammi 7,77 e cursore spostato). Dopo ogni modifica si aspetta la fine della sincronizzazione, in tutte e due. Sono uguali: chiavi e valori del localStorage **dopo ogni passo**, corpi inviati a `/api/`, righe di D1, i due file esportati, ricette sul secondo dispositivo.
   - Prima del confronto si sostituiscono solo questi campi, per nome: id, epoca, `scarto`, `maxVisto`, `ultima`, date di creazione e modifica, cookie; le ricette si ordinano per nome. L'elenco dei campi sostituiti va nell'output.
   - Controllo: due sequenze senza simulatore risultano uguali; se no il punto è `non concluso`.
   - 7,77 (anche con il punto) non compare come numero isolato in nessuno dei dati, dopo la sostituzione.
   - Almeno un corpo inviato, una riga di D1 e ogni esportazione contengono la ricetta con la sua osservazione.

**36 casi nuovi**: 12 programmi per tre lieviti, puntata con 0 serie di pieghe e intervallo di 20 min. Di questi si è controllato solo che `calcola` li accetti; ora, volume e cuore non sono stati guardati.

| # | Frigo+ambiente h | Ambiente / frigo °C | Impasto g, idratazione % | Puntata h | Impasto alle |
|---|---|---|---|---|---|
| 1 | 7+2,5 | 22 / 6 | 460, 59 | – | 05:40 |
| 2 | 10,5+4 | 19 / 4,5 | 1270, 64 | 0,5 | 20:50 |
| 3 | 18+7,5 | 25 / 3 | 830, 69 | 1 | 10:25 |
| 4 | 28+4,5 | 20,5 / 5 | 690, 74 | 1,5 | 08:35 |
| 5 | 34+6 | 23 / 2,5 | 2250, 61 | 2 | 17:15 |
| 6 | 44+9,5 | 18,5 / 7 | 340, 73 | – | 14:05 |
| 7 | 56+3,5 | 24 / 4 | 1620, 67 | 3 | 23:10 |
| 8 | 64+8,5 | 21,5 / 3,5 | 570, 77 | 2,5 | 09:45 |
| 9 | 0+6,5 | 25,5 / – | 910, 63 | – | 16:20 |
| 10 | 0+11 | 19,5 / – | 1540, 56 | – | 06:55 |
| 11 | 0+20 | 22,5 / – | 290, 68 | – | 21:35 |
| 12 | 68+5,5 | 20 / 5,5 | 3450, 60 | 0,5 | 13:30 |

**Varianti sbagliate**, ciascuna su una copia, sugli stessi campioni di P-021:

| Chiave che deve cadere | Varianti |
|---|---|
| ora | frigo a temperatura ambiente; puntata ignorata; puntata troncata all'ora; idratazione fissa al 65%; ore contate da mezzanotte; tempo equivalente sul cuore |
| causa | causa sempre «arrotondamento» |
| presenza | spiegazione solo oltre 1 h |
| volume | un solo esponente; una sola fascia del tempo; volume contato dall'uscita; senza limite a 2 |
| cuore | media al posto del centro; coefficienti di frigo e aria scambiati; nessuno staglio; cuore senza puntata; panielli dalla temperatura del centro; frigo fisso a 4 °C nel cuore |
| testo (punto 6) | campo dei grammi riscritto a ogni tasto |
| cursore (punto 6) | cursore riportato al forno quando cambiano i grammi |
| ultimi (punto 7) | grammi del simulatore scritti negli ultimi valori da dentro `rendiGrammi` |
| ricetta (punto 7) | grammi del simulatore messi nella ricetta salvata |

**Verdetto**, la prima riga che vale. Un errore di ora, fascia, causa, presenza o volume nel punto 6 conta come punto 1 o 2.

| Esito | Quando | Conseguenze |
|---|---|---|
| `non concluso` | cade il punto 0, una variante non cade, o un difetto degli script o dell'ambiente resta | si corregge lo script, dichiarandolo, e si ripete tutto; U22 resta |
| `smentita` | 1 o 2 falliti per il prodotto | CS9 non misurata; voce di priorità A e change di correzione, poi la prova si ripete con programmi nuovi |
| `parziale` | 1 e 2 sì, almeno uno tra 3–7 fallito per il prodotto | CS9 misurata; U22 resta per la parte fallita; una voce Q per ciascuna |
| `confermata` | 0–7 sì e tutte le varianti cadono | CS9 misurata sul prodotto; U22 si chiude, e la sua parte «Chromium desktop» passa a Q17; l'IOC di I5 aspetta la prova d'uso (Q17) e la conferma dell'utente |

**Non dimostra**: che ora, volume o cuore siano giusti su un impasto vero (l'esaminatore usa le stesse formule e costanti); altri browser e il telefono; il sito pubblicato; il Telegram vero (Q25).

## Prova d'uso sul telefono (Q17)

Fuori dal verdetto. Sezione di `docs/prova-telefono.md`, risposte sì o no per Android e iPhone, con la versione 14 pubblicata: versione in fondo alla pagina; i grammi si scrivono con il tastierino e la virgola senza zoom; il cursore del volume si muove con il pollice senza far scorrere la pagina; i valori di un programma fisso, scritti nella lista, sono quelli; tutto uguale in modalità aereo; e una domanda aperta: si capisce quando l'impasto è pronto, perché l'ora cambia con i grammi e che la stima non è tarata?

## Risks / Trade-offs

- [Lo stesso esaminatore di P-021: un errore comune alle due parti non si vede] → scritto in «Non dimostra»; i 36 casi nuovi provano programmi nuovi, non formule nuove.
- [La prova dura diversi minuti e la velocità dipende dal carico] → comando a parte, punto 5 eseguito da solo.
- [Le varianti sono legate al testo del codice di cef87ca] → la prova è di un commit; una versione futura rifà le ancore.
- [La lista del telefono di C18 chiede la versione 12, questa la 14] → prima C18, poi il push; oppure C18 sulla 14 annotando la versione.

## Differenze da P-021

Soglie, casi e varianti di P-021 sono gli stessi. Cambiano: i casi e le varianti aggiunti allora dal revisore, prima fuori dal criterio, ora pesano sul verdetto; al punto 4 ci sono anche il file `simulatore` e tutta `npm test`; il riferimento è f3369fd; i punti 6, 7 e i 36 casi nuovi sono in più.

## Revisione del criterio

Un sottoagente nuovo ha provato il criterio sul prodotto prima di fissarne l'impronta: 16 difetti, tutti corretti qui sopra. I più gravi:

- il punto 7 falliva anche su due sequenze identiche (`scarto` dell'orologio, ordine per id casuale, invii divisi diversamente);
- due varianti non cadevano;
- con la puntata le pieghe non erano indicate e la pagina rifiutava il programma 2;
- la virgola digitata dipendeva dalla lingua di avvio del browser;
- il verdetto aveva buchi e sovrapposizioni.

**Già visto prima della prova**: i punti 1–5 con i casi e le varianti di P-021 sono passati sul prodotto nelle esecuzioni del revisore (980 casi entro 1 h, 19 spiegati), quindi lì la prova completa è una conferma. Anche i primi 36 casi nuovi erano stati eseguiti, senza errori: sono stati sostituiti con quelli della tabella. Soglie non toccate.

## Esito (2026-12-28)

Comando unico `test/prova-simulatore/run.sh`, uscita in `test/prova-simulatore/output.txt`. Node 24.22.3, playwright-core 1.65.1, Chromium 159.0.8154.112. Criterio non toccato (impronta nel task 1.1).

- **Punto 0 sì.** `git diff cef87ca` vuoto all'inizio e alla fine; il conto coincide con P-021 su 999 casi su 999.
- **Punto 1 sì.** 1068 casi, 6 al cambio dell'ora, 30 aggiunti e 36 nuovi, tutti eseguiti, 0 errori, scarto dell'ora 0 min. **CS9**: con i casi di P-021 980 su 999 entro un'ora e 19 spiegati (massimo 113 min); con i 36 nuovi 35 entro un'ora e 1 spiegato (156 min, 0,03 g di secco).
- **Punto 2 sì.** 0 errori; scarto massimo del volume 0,005.
- **Punto 3 sì.** 12 casi, scarto massimo 0,05 °C; 15 aggiunti, 0,15 °C.
- **Punto 4 sì.** 0 differenze da f3369fd; `npm test` 323 su 323; con i guasti cadono tutti e sette i file; senza rete stessi testi; 360 px; 0 errori di console.
- **Punto 5 sì.** Mediana 59,8 ms (1 kg, massimo 65,8) e 69,6 ms (10 kg, massimo 72,7).
- **Punto 6 sì.** 15 programmi digitati e 45 posizioni del cursore, 0 errori.
- **Punto 7 sì solo con «cookie» letto in modo più largo** (sotto); alla lettera `non concluso`.
- **Varianti.** Cadono 20 su 20 e 2 su 2, ognuna per la sua chiave.

**Verdetto: `parziale`.** Nessun difetto del prodotto. CS9 è misurata sul prodotto. L'utente ha poi accettato la lettura del punto 7 (U24, 2026-12-28): U22 è chiuso, e la sua parte sul telefono passa a Q17.

**La lettura del punto 7.** Il primo giro (`output-1-non-concluso.txt`) dava `non concluso`: su D1 `sessioni.hash` e `sessioni.scade` cambiano a ogni accesso, anche tra due sequenze senza simulatore. Sono l'impronta del token messo nel cookie e la sua scadenza (`server/auth.js`, `callback.js`). Il criterio elenca «cookie», ma nessun campo ha quel nome. Come prevede la tabella, lo script è stato corretto (`--sessione-come-cookie`) e la prova ripetuta per intero. La lettura è però nata dopo aver visto i dati, e per le regole del metodo il verdetto non supera `parziale`.

**Verifica indipendente.** Un sottoagente nuovo, senza il verdetto, è arrivato a `non concluso` sul primo giro e `parziale` come massimo dopo la ripetizione. Ha provato 10 guasti suoi. Alcuni passavano la prova; dopo la sua lettura si sono aggiunti due controlli, e con quei guasti ora cadono:
- il cuore anche sui 12 programmi nuovi (12 su 12, scarto massimo 0,05 °C; con il guasto 1,55 °C);
- 7,77 cercato anche negli indirizzi di tutte le richieste e in `sessionStorage`.

Il verificatore non ha rivisto il secondo giro. Tra i due giri uno si è interrotto per un errore in una di queste modifiche; corretto, si è ripetuto tutto.

**Scelte degli script** dove il criterio tace: punto 5 con l'orologio vero (quello fermo blocca la misura) e partenza da 21 °C; punto 6 con «a metà» entro il 5% e volumi al 25–125% letti spostando il cursore da script; punto 7 con i valori del simulatore inseriti in una volta.

**Non dimostra, oltre a quanto scritto nel criterio:** al punto 7, simulatore usato con la guida avviata, dopo una ricarica, caricando o eliminando ricette, o uscendo dall'account; intestazioni delle richieste. L'etichetta del lievito nel simulatore («lievito fresco») non è controllata da nessun test né da questa prova: un guasto lì passerebbe.
