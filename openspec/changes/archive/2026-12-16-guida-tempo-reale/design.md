# Design: guida-tempo-reale

## Context

Vedi proposal.md, «Why». Le scelte sono D22 (guida dagli eventi del modello, istanti assoluti, un impasto in corso nel dispositivo, timer e `visibilitychange`, calendario e Wake Lock) e D23 (puntata dentro le ore di frigo, evento `frigo` di `calcola`), provate da P-016 (`prototipi/016-fasi-guida/ESITO.md`, `parziale`: punti 1–3, 5, 6 sì su una copia di `app/`; punto 4 no, rischio accettato U19) e i testi da P-017 (Q38). Il codice di P-016 è un'evidenza e non si importa: `guida.js`, `guida-pagina.js` e `testi.mjs` si riscrivono nel prodotto. Rispetto a P-016 il prodotto ha già, con C16, la puntata negli ingressi e l'evento `frigo` in `calcola`, e con C15 gli orari del programma dall'istante dell'impasto più le ore reali.

## Goals / Non-Goals

**Goals:** la sezione «Guida» del prodotto come in §8 e D22, offline, con i testi corretti (Q38); nessun cambiamento al calcolo, al programma del modulo e ai dati salvati.

**Non-Goals:** avvisi con l'app chiusa (impossibili senza server, U19); la prova di P-016 ripetuta sul prodotto e il calendario del telefono vero (C18, Q36); la prova d'uso durante un impasto vero (Q34, C11); più impasti in corso; sincronizzare l'impasto in corso; cambiare la dose o la regola delle pieghe (U18, U20).

## Decisions

- **Modulo puro `app/guida.js`.** `passi(r, inizio)` prende il risultato di `calcola` (eventi, `puntata`, `ingressi`) e l'istante d'inizio in ms UTC; ogni azione cade a `inizio + round(ore · 60) min` (istanti assoluti, come C15). L'evento `impasto` diventa l'azione `impasto-frigo`, `impasto-puntata` o `impasto-ambiente` (senza frigo); con la puntata le serie di pieghe a `k · intervallo` min, k = 1…pieghe (come C16 e P-016); `frigo`, `uscita`, `staglio`, `stesura`, `accensione` e `forno` vengono dagli eventi così come sono. Azioni allo stesso minuto: un passo, con le istruzioni in ordine unite da uno spazio e fase e perché dell'ultima (teglia senza frigo: impasto e staglio a 0 formano il passo «Appretto»). Dall'istante del forno la guida è «Finito»: «Condisci e inforna» compare come passo dopo durante il preriscaldo e come ultimo passo dell'elenco. `stato(passi, t)`: `prima`, `fase` (indice) o `finito`, con il passo dopo e i ms che mancano; intervalli [inizio, fine). `conto(ms)`: «meno di 1 min», «N min», «H h MM min». `ics(passi, {adesso, id})`: RFC 5545 come P-016 (un VEVENT di 10 min per passo con SUMMARY il «che cosa fare» e DESCRIPTION il «perché», VALARM DISPLAY a PT0S, righe piegate a 75 ottetti senza spezzare un carattere). Nessun DOM, così i punti 2, 3 e 6 si provano in Node.
- **Testi (Q38, chiusa qui).** Tabella per codice d'azione in `app/guida.js`, ripresa da `testi.mjs` di P-016 con le correzioni di P-017: puntata «Il lievito comincia a lavorare e l'impasto riposa prima del frigo.»; pieghe «Le pieghe danno forza all'impasto senza impastarlo di nuovo.»; tolti «più liscio ed estensibile», «trattiene meglio il gas» e «alveolatura più regolare» (C1, C4, C5 di P-017: non sostenute da misure o sfumate). Gli altri testi restano quelli di P-016. **Q38 chiusa per annotazione** (priorità C): riga nel diario all'archiviazione.
- **Impasto in corso.** Chiave `impasto:in-corso` del localStorage, `{inizio, ingressi}` (gli ingressi del modulo all'avvio, puntata compresa: D22), letta e scritta con le funzioni di `ui.js` che ripiegano in memoria se il localStorage non c'è (D12; in quel caso l'impasto non sopravvive a una ricarica). I passi si ricalcolano a ogni lettura con `calcola(ingressi)`: gli ingressi sono già validati dal modulo; se una versione futura non li accettasse più, la guida mostra l'errore e «Termina». Non sta in `impasto:ultimi`, nelle preferite né in `Sincronia`, che leggono solo le loro chiavi.
- **Avvio.** Pulsante «Avvia l'impasto adesso» nella sezione della guida, visibile solo senza impasto in corso e disattivato, con il motivo accanto, quando il modulo dà errore o la puntata non è valida (avviso `puntata-non-valida` di C16: avviare un impasto con le pieghe ignorate in silenzio farebbe seguire all'utente un programma diverso da quello che ha chiesto). `inizio = Date.now()`: avviato più tardi dell'ora d'impasto del modulo, i passi si spostano del ritardo e il programma del modulo resta com'è (D21: gli orari del modulo sono dell'interfaccia). Nessuna domanda di conferma: c'è un solo pulsante d'avvio e compare solo senza impasto in corso. «Termina l'impasto» chiede conferma (`confirm`) e toglie la chiave.
- **Pagina.** Sezione `#guida` «Guida passo per passo» dopo il programma: con un impasto in corso, riquadro con la fase, che cosa fare, perché, «Prossimo: … · orario · tra …», poi l'elenco dei passi con gli orari (giorno della settimana abbreviato e ora, nel fuso attuale, `Intl`; quando lo scarto di un passo differisce da quello del passo prima, come all'ora ripetuta di ottobre, l'orario porta il nome breve del fuso) e la fase corrente evidenziata (`aria-current="step"`); sotto, «Aggiungi al calendario» (scarica `impasto.ics`), «Schermo acceso» (casella, solo se `navigator.wakeLock` esiste) e «Termina l'impasto». Aggiornamento: `setInterval` di 15 s finché c'è un impasto in corso e `visibilitychange` (che richiede di nuovo il Wake Lock se la casella è attiva e il blocco è stato rilasciato). Icone dei passi riprese da `ICONE`, più una per le pieghe.
- **Offline e versione.** `guida.js` nella lista `FILE` di `sw.js`; cache `impasto-v12`, `VERSIONE.n` 12 (D7, test di `offline.test.mjs`).
- **Nessuna D nuova.** Le scelte stanno dentro D22 e D23; l'unico vincolo per un'altra change è che C18 ripete la prova sul prodotto con questi passi, già scritto nel piano.

## Criterio di accettazione

Scritto prima del codice e rivisto da un sottoagente nuovo (Opus 5.5, 20 difetti, tutti corretti qui; elenco in fondo). È più lungo delle 40 righe indicative perché la guida si può rompere in tre posti indipendenti (istanti, aggiornamento della pagina, dati che non devono uscire dal dispositivo), e P-016 ha mostrato che ciascuno passa a torto senza varianti sbagliate. Regole comuni:
- **Attesi letterali.** Orari, «che cosa fare» e stati attesi di H1–H7 sono scritti nel test, presi da `prototipi/016-fasi-guida/ESITO.md` (H1–H3 e H7 nell'inverno di Roma, H4–H6 attraverso i cambi dell'ora; il revisore li ha rifatti con `calcola` attuale: coincidono al minuto). Ingressi come in P-016: 1000 g, 65% (tonda) o 80% (teglia), 20 °C e 4 °C. I test non importano `passi` né la tabella dei testi per costruire gli attesi della pagina.
- **Fuso.** `test/guida.test.mjs` imposta `process.env.TZ = 'Europe/Rome'` prima di creare date e controlla gli scarti (−120 min il 24/10/2026, −60 il 26/10/2026), così un codice che somma sull'ora di casa non passa in CI con UTC.
- **Varianti sbagliate.** Il test le ottiene modificando con sostituzioni di testo una copia di `app/` (mai il prodotto): «ora ingenua» (somma sull'ora di casa), «piega mancante», «sposta 15 min», «confine vecchio» (al confine la fase che finisce), «senza timer», «senza visibilitychange», «senza salvataggio» (impasto in memoria), «guida.js fuori dalla lista del service worker», «impasto negli ultimi valori» (l'impasto in corso salvato anche in `impasto:ultimi`). Ogni variante deve far fallire il punto indicato.
- **Orologio.** Nella pagina `page.clock` con l'orologio in pausa (`pauseAt`) all'istante del clic, al ms 0 del minuto, salvo dove detto.

1. **Modello e dati invariati.** `git diff ce8337c -- app/modello.js app/ricette.js app/unione.js app/sincronia.js server/ migrations/` vuoto; `git diff ce8337c -- test/` ha solo file nuovi o righe aggiunte. Per costruzione non fallisce sul codice com'era.
2. **Passi** (Node). (a) H1–H7: ogni passo coincide al minuto con l'orario a mano, data e scarto compresi, con i codici attesi (H1: `impasto-puntata`; 3 `piega`; `frigo`; `uscita` e `staglio` in un passo; `accensione`; `forno`). (b) Casi a mano di passi uniti: teglia con frigo 0 e ambiente 2 (impasto e staglio a 0: un passo); tonda con frigo 0,25 e ambiente 0,5, e con frigo 24 e ambiente 1 (orari scritti a mano dalle regole di §7 prima del codice). (c) Griglia di P-016: tonda e teglia × frigo 0, 24, 48 × ambiente 2, 4, 8 × {senza puntata, 1 h 3 × 15, 2 h 3 × 30} (la puntata solo con il frigo): 42 casi × 3 inizi (2026-12-15, 2027-03-26 e 2026-10-23 alle 18:07 di Roma), più 1,5 h 0 × 20 e 3 h 6 × 25 con frigo 24, più un inizio alle 18:07:23,456. Ogni evento di `calcola` compare come azione a `inizio + ore` reali, le pieghe a `k · intervallo`, e nessun'altra azione; passi in ordine stretto, nessun passo vuoto; due azioni nello stesso passo solo se cadono nello stesso minuto. Fallisce con «ora ingenua» (H4–H6), «piega mancante» e «sposta 15 min».
3. **Stato e conto** (Node). (a) Stati a mano: H1 alle 18:06 «prima», alle 18:07:00 fase `impasto-puntata`, alle 18:21:59 la stessa fase con 1 s al passo dopo, alle 18:22:00 la prima piega; H6 alle 01:30Z «Preriscaldo» con il forno tra 7 min; dall'istante del forno «finito», senza passo dopo. (b) Sulla griglia, per ogni minuto da 10 min prima dell'impasto a 10 min dopo il forno: stato e `mancano` uguali a quelli di un esaminatore scritto a parte nel test. (c) `conto` arrotonda per difetto al minuto: 0, 59 999 ms e i negativi → «meno di 1 min»; 60 000 → «1 min»; 3 599 999 → «59 min»; 3 600 000 → «1 h 00 min»; 65 min → «1 h 05 min»; 25 h → «25 h 00 min». Fallisce con «confine vecchio».
4. **Pagina** (Playwright, Chromium, 360 × 740, `timezoneId` Europe/Rome, nessun errore nella pagina). H1 impostato dal modulo (ora d'impasto 18:07, forno domani alle 22:07, slider a 4 h di ambiente, puntata 1 h 3 × 15) e avviato alle 18:07.
   - (a) Per ogni passo dopo il primo, facendo avanzare l'orologio senza toccare la pagina: 30 s prima vale la fase vecchia, entro 60 s dopo vale la nuova, con il «che cosa fare» letterale, il conto letterale del passo dopo e una sola fase evidenziata. Durante il preriscaldo «Prossimo» dice «Condisci e inforna»; dall'istante del forno «Finito» e nessun passo evidenziato. Fallisce con «senza timer».
   - (b) H2 allo stesso modo, dal modulo della teglia.
   - (c) H5 dal modulo: orari dell'elenco letterali attraverso il cambio dell'ora. H6: dove lo scarto di un passo è diverso da quello del passo prima, l'orario mostra il nome breve del fuso (passi delle 02:52 e delle 02:37 distinguibili).
   - (d) Sospensione: orologio in pausa, salto di 3 h senza timer, poi `visibilitychange` visibile, verificato con l'orologio ancora fermo: fase e conto giusti entro 1 s. Fallisce con «senza visibilitychange» e passa con «senza timer».
   - (e) Ricarica senza rete a metà del frigo: stessa fase e stesso conto. Prima, subito dopo l'installazione del service worker, `guida.js` è nella cache `impasto-v12`. Fallisce con «senza salvataggio» e con «guida.js fuori dalla lista».
   - (f) Avviato alle 18:47 con il modulo a 18:07: ogni passo cade 40 min dopo l'orario a mano.
   - (g) Fusi: un contesto nuovo con lo stesso `storageState`, online, con `timezoneId` Asia/Tokyo e poi Asia/Kolkata. Stessi istanti (attributo con i ms); orari mostrati letterali, con il giorno cambiato a Tokyo.
   - (h) Dopo l'avvio si cambiano nel modulo idratazione, slider e puntata: i passi restano invariati.
   - (i) Con un impasto in corso «Avvia» non c'è. «Termina» annullato: l'impasto resta. «Termina» accettato, poi un nuovo avvio con un altro modulo e una ricarica: c'è solo il nuovo.
   - (j) Con l'ora del forno prima dell'ora d'impasto il pulsante d'avvio è disattivato. Lo è anche con una puntata non valida (avviso `puntata-non-valida`), con il motivo accanto.
   - (k) Con l'orologio riportato 5 min prima dell'avvio, la guida dice «Non ancora iniziato».
   - (l) A 360 px nessuno scorrimento orizzontale. Pulsanti ed etichetta cliccabile della casella alti ≥ 44 px.
   - (m) I «perché» mostrati nei passi di puntata e pieghe sono le frasi del punto 8.
5. **Solo nel dispositivo** (Playwright, orologio in pausa).
   - `impasto:ultimi` e `impasto:preferite` dopo l'avvio sono uguali a prima.
   - Il JSON e il CSV esportati dopo l'avvio sono uguali, byte per byte, a quelli esportati prima con lo stesso orologio; nessuno dei due contiene il valore in ms di `inizio`.
   - Sincronizzazione: con `page.route` su `api/io` (utente collegato) e su `api/sync` (risposta con un'epoca nuova, che fa reinviare tutte le ricette), con almeno una preferita, si registrano i corpi. C'è almeno una richiesta con almeno una ricetta, e nessun corpo contiene il valore in ms di `inizio`.
   - Fallisce con «impasto negli ultimi valori».
6. **Calendario.**
   - (a) Node, H1: 8 VEVENT con DTSTART in UTC uguali agli istanti a mano. Ogni VEVENT ha:
     - UID distinto e DTSTAMP;
     - SUMMARY uguale al «che cosa fare» del passo (per un passo con più azioni, le istruzioni unite da uno spazio);
     - DESCRIPTION uguale al «perché»;
     - un VALARM con ACTION:DISPLAY, TRIGGER:PT0S e DESCRIPTION.

     Le righe, ricomposte e senza protezioni, ridanno i testi. Ogni riga è chiusa da CRLF e lunga al più 75 ottetti.
   - (b) Piegatura diretta di `'è'.repeat(100)` e di un testo con un'emoji: nessun carattere spezzato. Virgole, punti e virgola e barre rovesciate sono protetti.
   - (c) Lo stesso controllo fallisce su una copia guasta: una riga senza CRLF; un VALARM senza ACTION.
   - (d) Nella pagina, con l'orologio in pausa: «Aggiungi al calendario» scarica `impasto.ics`, uguale al file generato in Node con lo stesso `adesso` e lo stesso inizio.
   - (e) Una volta, fuori dalla suite: il file letto da Python `icalendar` 6.3.1 come in P-016, con l'esito nel design.
7. **Schermo acceso** (Playwright, con `navigator.wakeLock` sostituito da uno finto in uno script d'avvio).
   - La casella chiama `request('screen')` una volta.
   - Dopo un evento `release` e un `visibilitychange` visibile lo chiede di nuovo.
   - Togliendo la spunta chiama `release()`, e al `visibilitychange` successivo non lo chiede.
   - Se `request` rifiuta: un messaggio e nessun errore nella pagina.
   - Senza `navigator.wakeLock` la casella non c'è e la guida funziona.
8. **Testi (Q38).**
   - Il «perché» della puntata è esattamente «Il lievito comincia a lavorare e l'impasto riposa prima del frigo.».
   - Quello delle pieghe è esattamente «Le pieghe danno forza all'impasto senza impastarlo di nuovo.».
   - Nessun testo della tabella né della sezione nella pagina contiene «estensibil», «alveolatur», «più liscio» o «trattiene meglio» (senza distinguere le maiuscole).
9. **Ordine e chiusura.**
   - I test nuovi dei punti 2–8 si eseguono prima sul codice com'era, e ciascuno fallisce.
   - Le varianti si eseguono a codice scritto, e ciascuna fa fallire il punto indicato (annotato nell'esito).
   - `npm test` passa per intero una volta alla fine.
   - Versione `impasto-v12` in `sw.js` e in `ui.js`.

Non si prova:
- gli avvisi con l'app chiusa (U19);
- il calendario e lo schermo sul telefono vero (Q36, Q17, C18);
- l'uso durante un impasto vero (Q34, C11);
- la dose con la puntata (U18).

Difetti trovati dalla revisione e corretti:
1. nessuna variante sbagliata, quindi «fallisce prima» non dimostrava nulla;
2. cambio dell'ora non provato nella pagina e ora ripetuta di H6 senza regola;
3. attesi della pagina non fissati come letterali;
4. fuso di Node non imposto;
5. passo del forno contraddittorio («Finito» contro «che cosa fare»);
6. sincronizzazione non realizzabile come scritta e con un controllo che non poteva fallire;
7. CSV non controllato ed esportazione dipendente dall'orologio;
8. stato «esattamente uno» vero per costruzione, senza casi a mano né secondi;
9. regola di arrotondamento e confini del conto non scritti;
10. sospensione che non separava il timer da `visibilitychange`;
11. cambio del fuso non eseguibile come scritto e con un fuso debole;
12. offline che passava anche senza `guida.js` nella lista;
13. calendario non provato nella pagina;
14. piegatura del .ics provata per caso e SUMMARY dei passi uniti non definito;
15. testi controllati solo in parte;
16. passi uniti nella teglia senza frigo e con poco tempo non provati;
17. puntata non valida non coperta;
18. «senza toccarne le attese» non verificabile;
19. conferma di «Termina», «Avvia» nascosto e «Non ancora iniziato» non provati;
20. 44 px della casella e rilascio dello schermo ambigui.

## Esito del criterio (2026-12-16)

**Prima del codice.** `test/guida.test.mjs` (punti 2, 3, 6, 8 e varianti in Node) e `test/guida-pagina.test.mjs` (punti 4, 5, 6 d, 7 e varianti nella pagina) eseguiti sul codice com'era: 5/5 e 11/11 falliti. In Node manca `app/guida.js`. Nella pagina manca la sezione della guida: tutti i test aspettano `#g-avvia`, salvo 4 (e), che fallisce sul controllo della cache, e il punto 9, che non trova le ancore delle varianti. Gli attesi letterali stanno in `test/dati/guida-attesi.mjs`, scritto prima del codice.

**Dopo il codice.**
- Punto 1 sì: `git diff ce8337c` di `app/modello.js`, `app/ricette.js`, `app/unione.js`, `app/sincronia.js`, `server/` e `migrations/` è vuoto; in `test/` solo file nuovi.
- Punti 2, 3, 6 (a–c) e 8 sì.
- Punti 4 (a–m), 5, 6 (d) e 7 sì.
- Punto 6 (e) sì: Python `icalendar` 6.3.1 legge il .ics di H1 con 8 eventi alle 17:07, 17:22, 17:37, 17:52 e 18:07 UTC del 15/12, e alle 17:07, 20:22 e 21:07 UTC del 16/12, ciascuno con un allarme `DISPLAY` a 0:00:00.
- Punto 9 sì. In Node «ora ingenua», «piega mancante» e «sposta 15 min» fanno fallire il punto 2 e «confine vecchio» il punto 3. Nella pagina:
  - «senza timer» fa fallire 4 (a) e passa 4 (d);
  - «senza visibilitychange» fa fallire 4 (d);
  - «senza salvataggio» e «guida.js fuori dalla lista» fanno fallire 4 (e);
  - «impasto negli ultimi valori» fa fallire il punto 5.
- `npm test` intero, una volta: 94/94 (78 di prima, 16 nuovi). Versione `impasto-v12` in `sw.js` e in `ui.js`.

**Correzioni strada facendo** (solo nel test, nessuna al criterio né al prodotto):
- H5 dal modulo: l'aiuto del test calcolava l'ora del forno sommando le ore sull'ora di casa e chiedeva così 53 h invece di 52; ora il test fissa il forno a domenica alle 21:07, come nell'orario a mano.
- Nuovo avvio di 4 (i): l'aiuto non spegneva la puntata rimasta dagli ultimi valori, così la teglia partiva con le pieghe; ora la spegne quando il caso non ne ha.
- Punto 7: l'attesa con `requestAnimationFrame` non finiva mai con l'orologio finto fermo; ora si aspetta con il tempo vero.

Nessun risultato riletto dopo averlo visto: gli attesi sono quelli scritti prima.

## Risks / Trade-offs

- Con l'app chiusa nessun avviso (U19): restano calendario e schermo acceso, e lo dice la sezione stessa.
- Il .ics scaricato dalla PWA potrebbe non entrare nel calendario del telefono (P-016: Google Calendar importa solo dal computer) → Q36, provata in C18.
- I passi si ricalcolano dagli ingressi salvati: una versione futura del modello che cambiasse gli eventi sposterebbe i passi di un impasto già in corso. Accettato: le versioni escono di rado e un impasto dura al più qualche giorno; salvare i passi già calcolati legherebbe la pagina a un formato in più.
- Un browser senza localStorage tiene l'impasto solo fino alla ricarica (come gli ultimi valori, D12).
