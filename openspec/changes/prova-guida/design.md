# Design: prova-guida

## Context

Vedi proposal.md, «Why». La guida è nel prodotto da C17 (`app/guida.js`, sezione «Guida passo per passo»), pubblicata come versione 12 (commit 563908f su `main`). I test di C17 (`test/guida.test.mjs`, `test/guida-pagina.test.mjs`) girano su un server locale con lo schermo acceso finto. P-016 (`prototipi/016-fasi-guida/ESITO.md`) ha i punti 1–6 con le loro soglie, il banco e i casi a mano H1–H7. Gli attesi letterali di H1–H7 sono in `test/dati/guida-attesi.mjs`.

## Goals / Non-Goals

**Goals:** ripetere sul prodotto i punti di P-016 con il loro banco e le loro soglie; aggiungere ciò che C17 non ha provato: il sito pubblicato con il suo service worker, lo schermo acceso vero e il telefono.

**Non-Goals:** nessuna correzione al prodotto (una prova che fallisce apre una voce per una change successiva); gli avvisi con l'app chiusa (U19); l'uso durante un impasto vero (Q34, C11); la dose con la puntata (U18).

## Decisions

- **Script in `test/prova-guida/`, fuori da `npm test`.** La suite prende solo `test/*.test.mjs`; la prova usa la rete, il sito vero e una finestra, quindi si lancia a mano con `test/prova-guida/run.sh`, e l'uscita resta in `output.txt`. In alternativa la prova poteva stare in `prototipi/`, ma è una prova del prodotto e non un'evidenza per la specifica.
- **Indirizzo come argomento.** `sito.mjs --base <url>` prova il sito pubblicato (predefinito `https://impasto-pizza.pages.dev`). Lo stesso script, puntato a copie locali di `app/` con le varianti sbagliate di C17 (sostituzioni di testo, mai sul prodotto), deve fallire: così si prova che il criterio può fallire.
- **Schermo acceso via CDP.** Come in P-016 (`prova-wakelock.mjs`), Chromium con finestra pilotato via CDP senza Playwright: Playwright tiene ogni pagina «visibile» e il rilascio non arriva. Uno script d'avvio registra le chiamate a `navigator.wakeLock.request` e gli eventi `release` senza sostituire l'API.
- **`icalendar` fissato** a 6.3.1 con le dipendenze in testa allo script (PEP 723, `uv run`), come in P-016.
- **Telefono.** Una sezione «Guida (C18, Q36)» in `docs/prova-telefono.md`, con le domande del punto 5 a risposta sì o no per Android e iPhone e la lista degli orari attesi; le risposte dell'utente vanno nell'esito.
- Nessuna D nuova.

## Criterio di accettazione

Scritto a prodotto congelato, prima degli script, e rivisto da un sottoagente nuovo (Opus 5.5, 18 difetti, tutti corretti qui; elenco in fondo). Supera le 40 righe indicative perché ripete sei punti di P-016 su un banco nuovo (il sito), e ogni punto ha bisogno della sua variante sbagliata. Banco e soglie sono quelli di P-016.

Regole comuni:
- **Prodotto congelato.** Sono i file di `app/`, `server/`, `functions/` e `migrations/` al commit 563908f; sul sito, gli stessi byte (punto 0). Le copie locali, intatta e con le varianti, nascono da `git archive 563908f app` più la build del CSS con la versione di Tailwind del `package.json`. Le varianti sono sostituzioni di testo sulla copia, mai sul prodotto. L'impronta sha256 di questa sezione sta nel task 1.1, scritta prima degli script.
- **Attesi letterali.** Stanno in `test/prova-guida/attesi.mjs`, scritto prima degli script dagli orari a mano di P-016 e dalle regole di §7 e §8:
  - nome della fase, «che cosa fare» e «perché» di ogni codice;
  - fase, «che cosa fare» e conto a 30 s prima e a 60 s dopo ogni confine di H1 e H2;
  - orari mostrati di H4, H5 e H1 a Londra;
  - indice del passo, fase e conto a metà frigo di H1.

  Gli script del sito non importano nulla da `app/`; `banco.mjs` importa solo `calcola` e `passi`/`stato`, che sono i provati.
- **Chromium** di sistema, 360 × 740, `timezoneId` Europe/Rome. `page.clock` va in pausa all'istante del clic, e l'orologio avanza solo con `runFor`, senza eventi né azioni sulla pagina, salvo dove detto.
- **Errori.** Contano `pageerror`, `console.error` e gli errori del service worker. L'unica eccezione ammessa sono i messaggi «Failed to load resource» di richieste a `/api/`: 401 di `/api/io` senza accesso sul sito, 404 sul server locale, fallite senza rete in (e). Si riconoscono dall'indirizzo della risorsa nel messaggio. Correzione fatta prima della prima esecuzione: una sonda ha mostrato il 401 di `/api/io`, che il controllo dell'account riceve sempre.
- **Varianti.** Ogni variante fallisce con il messaggio della sotto-verifica che le è assegnata, registrato in `output.txt`; un fallimento con un altro messaggio (tempo scaduto, selettore assente) non conta. La copia locale intatta passa tutti i punti 2–4.
- **Rete.** Si ripete una volta solo dopo un `net::ERR_*` o un HTTP 5xx registrato, tenendo entrambe le uscite. Un secondo fallimento di rete dà il verdetto «non concluso».

0. **Stessi byte.** All'inizio e alla fine si scaricano dal sito tutti i file della lista `FILE` di `sw.js`, e ciascuno è uguale byte per byte a `git show 563908f:app/<file>` (`stile.css` alla build di quel commit). `git status --porcelain -- app server functions migrations` è vuoto. L'esito riporta l'id del deploy di Cloudflare.
1. **Banco di P-016** (punti 1 e 2 di P-016), con `test/prova-guida/banco.mjs`. L'esaminatore ricava gli istanti attesi da `calcola` e dalle regole di P-016, e i testi da `attesi.mjs`. Le esecuzioni sono esattamente 126 (42 casi × 3 inizi) più H1–H7, e ciascuna fa questi controlli:
   - ogni passo a istante, codici, fase, «che cosa fare» e «perché» attesi;
   - passi in ordine stretto;
   - per ogni minuto da 10 min prima a 10 min dopo il forno, stato e conto come l'esaminatore.

   Le varianti in Node devono far fallire proprio questi casi a mano:
   - «ora ingenua»: H4, H5 e H6;
   - «piega mancante»: H1, H4 e H7;
   - «sposta 15 min»: H1–H7;
   - «confine vecchio»: i confini nel controllo per minuto.
2. **Pagina sul sito pubblicato** (punto 3 di P-016).
   - (a) H1 dal modulo, avviato alle 18:07. Dopo l'avvio `impasto:in-corso` ha gli `ingressi` (tipo, ore di frigo e di ambiente, puntata) e l'`inizio` attesi, come in ogni caso sotto. A ogni confine valgono fase, «che cosa fare» e conto letterali, a 30 s prima e a 60 s dopo, con una sola fase evidenziata; dall'istante del forno «Finito».
   - (b) H2 della teglia allo stesso modo.
   - (c) H4 e H5 dal modulo: orari dell'elenco letterali.
   - (d) Sospensione: salto di 3 h con `setSystemTime`, senza timer, poi `visibilitychange` visibile con l'orologio fermo: fase e conto letterali entro 1 s.
   - (e) In un contesto nuovo, prima visita e attesa del controllo del service worker: `guida.js` è nella cache `impasto-v12` subito dopo l'installazione. Poi, senza altri caricamenti online: rete spenta, avvio di H1, orologio a metà frigo, ricarica. Indice del passo, fase e conto sono quelli letterali. Una ricarica dopo il forno dà «Finito».
   - (f) Avviato alle 18:47 con il modulo a 18:07: ogni passo cade 40 min dopo l'orario a mano.
   - (g) Contesto nuovo con lo stesso `storageState` e `timezoneId` Europe/London: stessi `data-ms`, orari letterali nell'ora di Londra.
   - (h) «Termina» accettato (`dialog` accettato), poi un nuovo avvio e una ricarica: c'è un solo impasto in corso, e il suo `inizio` è quello del secondo clic, diverso dal primo.
   - (i) Nessuno scorrimento orizzontale; pulsanti della guida ed etichetta della casella alti ≥ 44 px.
   - Varianti sulle copie locali e sotto-verifica che ciascuna deve far fallire:

     | Variante | Deve fallire | Deve passare |
     |---|---|---|
     | «senza timer» | (a) e (b) | (d) |
     | «senza visibilitychange» | (d) | |
     | «senza salvataggio» | (e) | |
     | «guida.js fuori dalla lista» | il controllo della cache in (e) | |
     | «ora ingenua» | (c) | |
     | «avvio dall'ora del modulo» | (f) | |
     | «orari nel fuso fisso Europe/Rome» | (g) | |
     | «Termina che non cancella» | (h) | |
     | «larghezza fissa 400 px» | (i) | |
3. **Calendario dal sito** (punto 5 di P-016). In (a), «Aggiungi al calendario» scarica `impasto.ics`. Letto da `icalendar` 6.3.1, il file ha 8 VEVENT con:
   - DTSTART in UTC uguale agli istanti di H1;
   - SUMMARY uguale ai «che cosa fare» letterali;
   - UID e DTSTAMP;
   - un VALARM con ACTION:DISPLAY, TRIGGER di 0 e DESCRIPTION.

   Le righe sono chiuse da CRLF e lunghe al più 75 ottetti. Il controllo fallisce su `prototipi/016-fasi-guida/h1-guasto.ics` e sul file scaricato dal pulsante di una copia locale con la variante «senza ACTION:DISPLAY».
4. **Schermo acceso vero** (punto 6 di P-016). Chromium con finestra (Wayland) pilotato via CDP sul sito. Uno script d'avvio avvolge `navigator.wakeLock.request`: conta le chiamate, restituisce l'oggetto vero e registra i suoi eventi `release`. «Attivo» vuol dire che l'ultimo oggetto restituito ha `released === false`. La sequenza, con H1 avviato:
   - spunta: 1 richiesta, attivo;
   - un'altra scheda in primo piano: la pagina è `hidden` e arriva `release`;
   - ritorno: 2 richieste, attivo;
   - spunta tolta: rilasciato;
   - dopo un ciclo nascosta e poi visibile: sempre 2 richieste.

   Fallisce sulla copia locale con «senza visibilitychange», che al ritorno non fa la nuova richiesta, e con «richiede anche senza spunta», che dopo il ciclo arriva a 3 richieste. L'esito riporta la versione di Chromium.
5. **Telefono dell'utente** (Q36; il punto 4 (b) di P-016 misurato invece che cercato). Su Android (Chrome) e su iPhone (Safari e app sulla schermata home), con modello e versione del sistema, prima si controlla che in fondo alla pagina ci sia «versione 12».
   - (a) Si avvia un impasto con la puntata di 1 h e 3 serie ogni 15 min, si passa in modalità aereo, si chiude l'app e la si riapre dall'icona: c'è la fase «Puntata». Poi si spegne lo schermo per più di 15 min, oltre un confine, e lo si riaccende: c'è la fase nuova, «Pieghe».
   - (b) «Aggiungi al calendario»: gli 8 passi compaiono nel calendario agli orari della lista scritta nella sezione del documento (inizio + 0, 15, 30, 45 e 60 min, ecc.), ciascuno con l'allarme. Con uno screenshot di un evento.
   - (c) «Schermo acceso» spuntato con il blocco automatico a 1 min o meno: lo schermo resta acceso 3 min; senza spunta si spegne.

   Ogni risposta è sì o no, data dall'utente.

**Verdetto per l'IOC di I4:**

| Esito | Quando | Conseguenze |
|---|---|---|
| «ripetuta» | punti 0–4 sì, tutte le risposte del punto 5 presenti, e 5 (a) e 5 (c) sì su almeno una piattaforma | U19 si chiude per la parte provata |
| «parziale» | non vale «ripetuta», ma nessun punto 0–4 è fallito | U19 resta aperta |
| «non ripetuta» | fallisce un punto 0–4 | il punto fallito apre una voce per una change di correzione |
| «non concluso» | il secondo tentativo fallisce per la rete | — |

5 (b) chiude Q36 con qualunque risposta; un «no» diventa una voce in «Dopo LCA» o una domanda U.

**Portata.** L'esaminatore del punto 1 riscrive quello di P-016 per i testi di Q38 e per `passi`, che nel prodotto prende il risultato di `calcola` con la puntata; i casi e le soglie sono gli stessi.

**Non dimostra:**
- la sospensione vera su desktop (orologio finto, evento sintetico);
- timer rallentati dal browser in ore reali lunghe;
- l'aggiornamento di una PWA installata dalla v11 alla v12, salvo ciò che vede il telefono in 5;
- browser diversi da Chromium, Chrome Android e Safari iOS;
- gli avvisi con l'app chiusa (U19);
- l'importazione nel calendario oltre la parola e lo screenshot dell'utente;
- la correttezza di `calcola`;
- l'uso durante un impasto vero (Q34, CS8).

**Difetti trovati dalla revisione e corretti:**
1. sito non legato al commit;
2. punto 1 che ripeteva un test già verde, con i testi presi dalla tabella del codice e senza contare le esecuzioni;
3. varianti in Node che fallivano per qualunque motivo;
4. attesi della pagina non letterali (nomi delle fasi, conti, orari nei fusi);
5. ingressi del modulo non controllati attraverso il cambio dell'ora;
6. avanzamento dell'orologio non fissato;
7. varianti mancanti per (b), (f), (g), (h), (i), con il `confirm` di «Termina» che si annulla da solo;
8. variante della lista del service worker che dipendeva dall'ordine dei caricamenti;
9. «stessa fase» dopo la ricarica confrontata con sé stessa;
10. nessun controllo positivo sulla copia locale intatta;
11. «nessun errore» non definito;
12. ripetizione per la rete soggettiva, senza «non concluso»;
13. calendario non provato dal pulsante e SUMMARY non confrontato;
14. sotto-controlli dello schermo senza variante e «attivo» non definito;
15. telefono che non pesava sul verdetto, in contraddizione con i rischi;
16. domande del telefono che non distinguevano una versione vecchia o uno stato fermo;
17. «fallisce» che accettava qualunque eccezione;
18. «prodotto congelato» ambiguo e criterio senza impronta.

## Esito del criterio (2026-12-16)

Comando unico `test/prova-guida/run.sh`, uscita in `test/prova-guida/output.txt`. Ambiente: Node 24.22.3, playwright-core 1.65.1, Chromium 159.0.8154.58 di sistema (Wayland per il punto 4), `icalendar` 6.3.1 via `uv`, deploy Cloudflare `c9289231-4c62-4c44-9029-8a759b03e6ed` di `main` a 563908f.

- **Punto 0 sì.** All'inizio e alla fine i 15 file della lista del service worker e `sw.js` scaricati dal sito sono uguali, byte per byte, a quelli del commit 563908f (`stile.css` alla build di quel commit). Lo stato di git di `app/`, `server/`, `functions/` e `migrations/` è vuoto.
- **Punto 1 sì.** 42 casi × 3 inizi = 126 esecuzioni e H1–H7: 0 errori (passi, testi letterali, stato per minuto). Varianti in Node:
  - «ora ingenua» fa cadere H4, H5 e H6;
  - «piega mancante» fa cadere H1, H4 e H7;
  - «sposta 15 min» fa cadere H1–H7;
  - «confine vecchio» dà 133 errori, tutti nel controllo per minuto.
- **Punto 2 sì.** Sul sito (a)–(i) valgono tutte, al primo tentativo e senza ripetizioni per la rete; la copia locale intatta passa (a)–(i). Ogni variante fallisce con il messaggio della sua sotto-verifica:
  - «senza timer» fa fallire (a) e (b), 30 s prima del primo confine il conto è ancora «15 min» e «48 h 00 min»; (d) passa;
  - «senza visibilitychange» fa fallire (d);
  - «senza salvataggio» fa fallire (e), dove l'impasto non è salvato;
  - «guida.js fuori dalla lista» fa fallire il controllo della cache in (e);
  - «ora ingenua» fa fallire (c), con gli istanti di H4 sbagliati di 1 h;
  - «avvio dall'ora del modulo» fa fallire (f);
  - «orari nel fuso fisso» fa fallire (g), dove a Londra mostra l'ora di Roma;
  - «Termina che non cancella» fa fallire (h);
  - «larghezza fissa 400 px» fa fallire (i) con lo scorrimento orizzontale.
- **Punto 3 sì.** `impasto.ics` scaricato dal sito: 8 VEVENT agli istanti di H1, ciascuno con il SUMMARY letterale e un allarme DISPLAY a 0, righe con CRLF entro 75 ottetti. Il controllo fallisce sul file guasto di P-016 (riga senza CRLF, ACTION mancante) e sul file della variante «senza ACTION:DISPLAY» scaricato dal pulsante. La copia intatta passa.
- **Punto 4 sì.** Sul sito:
  - con la spunta, 1 richiesta e lo schermo tenuto acceso;
  - con un'altra scheda, pagina `hidden` e rilascio;
  - al ritorno, 2 richieste e di nuovo acceso;
  - tolta la spunta, rilasciato;
  - dopo un ciclo nascosta e poi visibile, sempre 2 richieste.

  La copia intatta passa. «senza visibilitychange» fallisce al ritorno (1 richiesta); «richiede anche senza spunta» fallisce dopo il ciclo (3 richieste).
- **Punto 5:** in attesa delle risposte dell'utente (`docs/prova-telefono.md`, sezione «Guida (C18, Q36)»).

**Verdetto per l'IOC di I4:** «parziale» finché mancano le risposte del punto 5; i punti 0–4 valgono.

**Correzioni strada facendo.**
- *Prima della prima esecuzione.* La regola «Errori» ammette i messaggi «Failed to load resource» di `/api/`: una sonda ha mostrato il 401 di `/api/io` senza accesso (404 sul server locale). L'impronta nel task 1.1 è aggiornata.
- *Dopo la prima esecuzione, solo negli script; nessuna al criterio né al prodotto.*
  - La build di Tailwind nella cartella temporanea non trovava i moduli. Ora la cartella ha un collegamento a `node_modules`.
  - Il `stile.css` di riferimento era costruito da `app/` soltanto. La pubblicazione lo costruisce dalla radice del repository, dove Tailwind cerca le classi in tutto il progetto: il file del sito era più grande (26 859 contro 26 048 byte). Ora la copia congelata è `git archive` dell'intero commit.
  - La condizione di «confine vecchio» nello script chiedeva che i casi a mano restassero verdi, mentre il criterio chiede solo che fallisca il controllo per minuto, e i casi a mano lo comprendono. Ora lo script chiede che tutti gli errori siano di quel controllo.

  La seconda esecuzione, completa, è quella riportata qui sopra.
- *Lettura del punto 5 (a), prima delle risposte.* «la fase nuova, "Pieghe"» si legge come il passo evidenziato della prima serie di pieghe, con il suo «che cosa fare». Nella tabella dei testi di C17 la fase delle pieghe si chiama «Puntata». La lista del telefono è scritta così.

Nessun atteso riletto dopo i risultati: gli attesi sono quelli di `attesi.mjs`, scritto prima degli altri script.

## Risks / Trade-offs

- Il sito cambia sotto la prova → punto 0 all'inizio e alla fine, byte per byte.
- Il telefono dipende dall'utente → la change non si archivia senza le risposte; se mancano a lungo, Q36 si rinvia con il motivo e il verdetto resta «parziale», con l'IOC di I4 «no».
- La prova sul sito usa la rete → regola della ripetizione nel criterio.
