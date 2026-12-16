# P-016 — Fasi e guida in tempo reale

- **Data**: 2026-12-15
- **Tipo**: ricerca e prototipo
- **Voce di backlog / sezione della specifica**: Q33 (incremento I4; §7, §8, D21; prova dall'inizio alla fine di I4, LCA 4)

## Domanda

Il programma (con la puntata e le pieghe di I4) si può mostrare come una
sequenza di fasi con la fase corrente, che cosa fare adesso e quando
comincia la fase dopo, aggiornata dall'orologio mentre la PWA è aperta,
offline e dopo una ricarica; e con l'app chiusa esiste un modo di avvisare
senza un server?

## Ipotesi e criterio di successo

- Ipotesi:
  - H1: le fasi si ricavano dagli eventi che `calcola` di `app/modello.js`
    già restituisce (ore dall'impasto), spostati della puntata, più l'inizio
    della puntata e le pieghe: una funzione pura, senza toccare il modello;
  - H2: una pagina statica tiene la fase corrente con un timer e con
    `visibilitychange`, e la ritrova dopo una ricarica offline da un
    «impasto avviato» salvato nel localStorage con l'istante d'inizio;
  - H3: con l'app chiusa il browser non può mostrare un avviso a un'ora
    fissata senza un server di push (Notification Triggers mai rilasciati,
    Periodic Background Sync non a orario); senza server restano l'esportazione
    nel calendario del telefono (file .ics con un allarme per azione) e lo
    schermo acceso con la Wake Lock API.
- Dati di taratura: nessuno; regole degli orari di §7 (D8, D15, C13) come
  le applica `calcola`; schema provvisorio della puntata (§7: 1 h, pieghe
  ogni 15–30 min) solo come valori dei casi.
- Dati di verifica: una griglia di casi scritta prima del codice, la stessa
  per i punti 1 e 2: tipo {tonda, teglia} × ore di frigo F {0, 24, 48} × ore
  ambiente A {2, 4, 8} × puntata {0; 1 h con 3 pieghe ogni 15 min; 2 h con 3
  pieghe ogni 30 min}, la puntata solo con il frigo (I4: prima del frigo):
  2 × (3 + 2 × 3 × 3) = **42 casi**, ciascuno con tre inizi: 2026-12-15 18:07,
  2027-03-26 18:07 e 2026-10-23 18:07, ora di Roma (gli ultimi due
  attraversano il cambio dell'ora del 28 marzo e del 25 ottobre): 126
  esecuzioni. In più **7 casi con gli orari scritti a mano** qui sotto, prima
  del codice.
- Regole della guida, fissate prima del codice:
  - gli istanti sono assoluti (ms UTC): ogni azione cade all'inizio più le
    sue ore reali, anche attraverso il cambio dell'ora;
  - F è il tempo dall'impasto all'uscita dal frigo (come nello slider di
    C13); la puntata di p ore sta dentro F: il frigo comincia a p e dura
    F − p, uscita e forno restano dove l'utente li ha messi; serve F − p ≥ 1;
  - le pieghe cadono a k·i per k = 1…n, con n·i < p;
  - azioni allo stesso minuto formano un solo passo con più azioni; nessuna
    fase dura zero;
  - una fase va da un passo al successivo, mezza aperta [inizio, fine): a un
    confine vale la fase che comincia; prima dell'impasto «non iniziato»,
    dall'istante del forno «finito»;
  - «Avvia adesso» salva nel localStorage un solo impasto in corso
    (l'istante d'inizio in ms UTC, gli ingressi, la puntata): un secondo
    avvio lo sostituisce; avviato in ritardo, tutte le azioni si spostano
    del ritardo (le durate, quindi la dose, restano quelle del programma);
  - i testi (nome della fase, che cosa fare, spiegazione) vengono da una
    tabella per codice d'azione, `testi.mjs`, scritta prima del codice.
- Orari a mano (ora locale con lo scarto da UTC), tutti con inizio 18:07
  salvo H6:
  - H1 tonda F 24, A 4, puntata 1 h, 3 pieghe/15 min, 2026-12-15T18:07+01:00:
    pieghe 18:22, 18:37, 18:52; frigo 19:07; uscita e staglio
    2026-12-16T18:07+01:00; accensione 21:22; forno 22:07;
  - H2 teglia F 48, A 2, senza puntata, 2026-12-15: impasto e frigo 18:07;
    uscita e staglio 2026-12-17T18:07+01:00; stesura 19:07; accensione 19:37;
    forno 20:07;
  - H3 tonda F 0, A 8, 2026-12-15: staglio 18:37; accensione
    2026-12-16T01:22+01:00; forno 02:07;
  - H4 tonda F 48, A 4, puntata 1 h, 3 pieghe/15 min,
    2027-03-26T18:07+01:00: pieghe 18:22, 18:37, 18:52; frigo 19:07; uscita
    e staglio 2027-03-28T19:07+02:00; accensione 22:22+02:00; forno
    23:07+02:00;
  - H5 tonda F 48, A 4, senza puntata, 2026-10-23T18:07+02:00: uscita e
    staglio 2026-10-25T17:07+01:00; accensione 20:22+01:00; forno 21:07+01:00;
  - H6 tonda F 0, A 8, 2026-10-24T19:37+02:00 (l'ora ripetuta): staglio
    20:07+02:00; accensione 2026-10-25T02:52+02:00; forno
    2026-10-25T02:37+01:00;
  - H7 teglia F 24, A 4, puntata 2 h, 3 pieghe/30 min, 2026-12-15T18:07+01:00:
    pieghe 18:37, 19:07, 19:37; frigo 20:07; uscita e staglio
    2026-12-16T18:07+01:00; stesura 21:07; accensione 21:37; forno 22:07.
- Casi ed esaminatore: l'esaminatore è `verifica.mjs`, scritto prima della
  funzione delle fasi: ricava gli istanti attesi da `calcola` del prodotto
  e dalle regole qui sopra (la stessa logica della funzione, quindi da solo
  non basta) e li confronta anche con i 7 casi a mano. La pagina si prova
  con `playwright-core` del progetto (1.65.1) e il Chromium di sistema,
  orologio finto (`page.clock`), `timezoneId` Europe/Rome.
- Ripetizioni: una, misura deterministica (orologio finto).
- Garanzie sul banco: il percorso del prodotto: una copia di `app/` con la
  guida aggiunta (un modulo e una sezione della pagina, letti dagli ultimi
  valori che `ui.js` già salva), servita con il `sw.js` del prodotto con la
  lista dei file e la versione aggiornate; calcolo del prodotto. Non
  attivati: account e sincronizzazione (la guida non li tocca); il codice
  sta in una copia, non nel prodotto (limite di portata finché la change non
  ripete la prova).
- Revisione del criterio: sottoagente nuovo, Opus 5.5, prima di eseguire.
  Difetti trovati e corretti: casi contati male (54, sono 42); esaminatore
  con la stessa logica della funzione (aggiunti 7 casi a mano); cambio
  dell'ora non provato (aggiunti due inizi e H4–H6); regola del forno con la
  puntata non scritta (la puntata sta dentro F); banco non fedele (copia di
  `app/` con il service worker del prodotto); confini scelti di comodo
  (tutti i confini); sospensione del telefono non provata (salto
  dell'orologio senza timer e `visibilitychange`); impasto avviato in
  ritardo, riaperto dopo il forno, fuso cambiato, secondo impasto; azioni
  simultanee; testi non vuoti ma qualunque (tabella); punto 4 che passa con
  qualunque risposta (sì o no per piattaforma); parser .ics tollerante
  (controlli di formato); Wake Lock in Chromium senza finestra; esiti con un
  buco; poche varianti sbagliate. La ricerca del punto 4 (sottoagente,
  Sonnet) era già finita quando ho scritto questa revisione: il punto 4 è
  rimasto quello della prima stesura, con la lettura più severa che il
  revisore chiede, ma il suo esito l'avevo già letto.
- Prova del criterio: gli esaminatori devono fallire su varianti sbagliate
  scelte con `?variante=` o con l'opzione `variante` della funzione: punti
  1–2 «eventi spostati di 15 min», «una piega mancante», «ora legale
  ingenua» (somma sull'ora di casa), «al confine la fase che finisce»; punto
  3 «senza timer» (si aggiorna solo con un tocco), «senza salvataggio»
  (stato perso alla ricarica), «ora legale ingenua»; punto 5 un .ics guasto.

| Punto | Soglia | Esito |
|---|---|---|
| 1 | Su tutte le 126 esecuzioni: fasi contigue, in ordine, senza buchi, sovrapposizioni o fasi di durata zero, dall'impasto al forno; ogni evento di `calcola` compare come azione allo stesso istante (inizio + ore reali); con la puntata il frigo a p e le pieghe a k·i; testi uguali, carattere per carattere, a quelli di `testi.mjs` per il codice dell'azione. I 7 casi a mano coincidono al minuto, con la data e lo scarto | sì |
| 2 | Su tutte le 126 esecuzioni, per ogni minuto da 10 min prima dell'impasto a 10 min dopo il forno: esattamente uno stato (non iniziato, una fase, finito); il tempo alla prossima azione è l'istante della prossima azione meno l'ora, al minuto; a un confine vale la fase che comincia | sì |
| 3 | Copia di `app/` con la guida, 360 × 740 px, Chromium, Europe/Rome, offline dopo la prima visita (service worker del prodotto), orologio finto. (a) H1 avviato con «Avvia adesso» alle 18:07: a ogni confine (3 pieghe, frigo, uscita e staglio, accensione, forno), facendo avanzare l'orologio senza toccare la pagina, 30 s prima vale la fase vecchia e entro 60 s dopo la nuova, con il «che cosa fare» e il conto alla rovescia giusti; una sola fase evidenziata. (b) H2 allo stesso modo. (c) Sospensione: orologio fermo, salto di 3 h senza far scattare i timer, poi `visibilitychange` visibile: fase e conto giusti entro 1 s. (d) Ricarica offline a metà frigo: stessa fase e stesso conto. (e) Riaperta dopo il forno: «finito». (f) Avviato 40 min dopo l'ora d'impasto del modulo: azioni spostate di 40 min. (g) Ricarica con `timezoneId` diverso (Europe/London): stessi istanti, orari mostrati nel nuovo fuso. (h) Secondo avvio: un solo impasto in corso, il nuovo. (i) Nessuno scorrimento orizzontale; pulsanti della guida alti almeno 44 px. Il punto 3 fallisce con le varianti «senza timer», «senza salvataggio» e «ora legale ingenua» (H4) | sì |
| 4 | Ricerca con fonti primarie (MDN, specifiche, Chrome Status o blog di Chrome, WebKit, documentazione Apple e Google), consultate oggi: per Android (Chrome) e per iOS (Safari e PWA sulla schermata home), sì o no con URL, citazione e versione: (a) una PWA può mostrare un avviso a un'ora fissata con l'app chiusa senza un server; (b) un file .ics scaricato o condiviso dalla PWA entra nel calendario del telefono con i suoi allarmi. Quattro risposte, ognuna con una fonte primaria; una risposta solo da fonti secondarie o dedotta vale no | no |
| 5 | Il file .ics del caso H1: letto da Python `icalendar` (versione fissata), un VEVENT per passo con DTSTART in UTC uguale all'istante dell'esaminatore e un VALARM ciascuno (ACTION:DISPLAY, TRIGGER, DESCRIPTION); UID e DTSTAMP in ogni VEVENT, righe chiuse da CRLF e non più lunghe di 75 ottetti; lo stesso controllo fallisce su un .ics guasto (una riga senza CRLF e un VALARM senza ACTION) | sì |
| 6 | Wake Lock in Chromium con finestra (Wayland): `navigator.wakeLock.request('screen')` riesce; aprendo un'altra scheda arriva l'evento `release`; tornando alla scheda la guida lo richiede e riesce. Supporto su Chrome Android e su Safari iOS, anche come PWA sulla schermata home, documentato da una fonte primaria con la versione | sì |

Confermata se 1–6 valgono; parziale se valgono 1 e 2 e fallisce almeno uno
di 3–6 (ogni punto fallito diventa una voce Q o un rischio da accettare);
smentita se fallisce 1 o 2 perché gli eventi di `calcola` non bastano a
ricavare le fasi senza cambiare il modello (H1 falsa), o se fallisce 3 (d)
sul service worker del prodotto (H2 falsa); non concluso se la pagina non si
può provare (punto 3 non eseguibile).


## Ricerca

Sottoagente `general-purpose`, intermedio (Sonnet), circa 60 passi: tabella
completa con citazioni e deduzioni separate in `ricerca.md`. Controllo a
campione mio (WebFetch, 2026-12-15): developer.chrome.com conferma «The
development of Notification Triggers API … has ended»; il blog WebKit di
Safari 18.4 conferma «The Screen Wake Lock API now also works in Home Screen
Web Apps on iOS and iPadOS 18.4»; la guida di Google Calendar dice «You can
import with ICS and CSV files on a computer».

| Domanda | Android (Chrome) | iOS (Safari e PWA sulla schermata home) |
|---|---|---|
| (a) avviso a un'ora fissata con l'app chiusa senza server | no: Notification Triggers abbandonata (developer.chrome.com); Periodic Background Sync a tempi decisi dal browser, solo app installata (developer.chrome.com, MDN); il service worker si ferma quando è inattivo (MDN) | no, per deduzione: c'è solo il Web Push dalle 16.4 e il Declarative Web Push dalla 18.4, che richiedono comunque un mittente (webkit.org); nessuna fonte WebKit su notifiche locali programmate |
| (b) un .ics dalla PWA entra nel calendario con gli allarmi | no per Google Calendar: l'importazione si fa dal computer (support.google.com/calendar/answer/37118); Web Share di Chrome non ammette .ics (FILE_TYPES.md di Chromium); altre app di calendario: nessuna fonte | probabile, solo da fonti secondarie (anteprima «Aggiungi al calendario» con l'avviso); Apple documenta solo il Mac |
| Wake Lock | da Chrome 84 (developer.chrome.com) | Safari 16.4 nella scheda; nella PWA sulla schermata home dalla 18.4 (webkit.org) |

## Prototipo

Esecuzione: `prototipi/016-fasi-guida/run.sh` (uscita in `output.txt`).

Scritto ed eseguito da: agente principale.

Ambiente: Arch Linux, Node 24.22.3, playwright-core 1.65.1, Chromium
159.0.8154.58 di sistema (Wayland per il punto 6), uv 0.13.14 con Python
`icalendar` 6.3.1, tailwindcss 4.3.5 del progetto.

- `testi.mjs`: tabella dei testi per codice d'azione, scritta prima del codice.
- `verifica.mjs`: esaminatore dei punti 1 e 2, scritto prima di `guida.js`.
- `guida.js`: funzioni pure `passi`, `stato`, `conto`, `ics` (con le
  varianti sbagliate per la prova del criterio).
- `guida-pagina.js` e `prepara.mjs`: la sezione «Guida passo per passo»
  aggiunta a una copia di `app/` (in `index.html` e nella lista del
  `sw.js` del prodotto, cache `impasto-v10`); legge gli ultimi valori che
  `ui.js` salva; un solo impasto in corso nel localStorage
  (`impasto:in-corso`: istante d'inizio, ingressi, puntata).
- `prova-pagina.mjs`: punto 3, Playwright con orologio finto e fuso di Roma.
- `prova-wakelock.mjs`: punto 6 con Chromium pilotato via CDP senza
  Playwright, perché Playwright tiene ogni pagina «visibile» e il rilascio
  non arriva mai (provato: con Playwright la pagina dietro un'altra scheda
  resta `visible`).
- `scrivi-ics.mjs` e `controlla_ics.py`: punto 5.

## Risultati

```
== punti 1 e 2: casi 42, punto1 {esecuzioni 126, errori 0}, mano [] (H1–H7 coincidono),
   punto2 {esecuzioni 126, minuti 271206, errori 0}
   varianti: sposta15 punto1 fallisce (720 errori; H1–H7 fuori), piega-mancante fallisce
   (72; H1, H4, H7), ora-ingenua fallisce (126; H4, H5, H6), confine-vecchio punto2
   fallisce (1440)
== punto 3: a-passi, d-ricarica, a-confini, i-impaginazione, e-finito, c-sospensione,
   b-confini, f-ritardo, h-secondo, g-fuso, j-ora-legale: tutti true
   variante senza-timer: falliti d-ricarica, a-confini, c-sospensione, b-confini
   variante senza-salvataggio: falliti d-ricarica, a-confini, e-finito, h-secondo, g-fuso
   variante ora-ingenua: fallito j-ora-legale
== punto 5: icalendar 6.3.1, buono «nessun problema»; guasto: «righe non chiuse da CRLF»,
   «VEVENT 0: VALARM incompleto»
== punto 6: prima {attivo, visible}, nascosta {rilasciato, hidden}, ritorno {attivo,
   visible}, Chrome/159.0.8154.58
```

Fuori criterio: con il caso H4 il programma del **prodotto** mostra il forno
alle 22:07 di domenica, mentre l'utente l'ha scelto alle 23:07
(`programmaProdottoH4`: «forno 22:07 +2 g»). `orario()` di `app/ui.js`
somma le ore all'ora di casa, mentre le ore vengono da istanti reali
(`tempi()`): ogni orario dopo un cambio dell'ora è spostato di 1 h. La
guida, che usa gli istanti, non ha il difetto.

## Verdetto

- Verdetto prima della verifica: `parziale` — punti 1, 2, 3, 5, 6 sì; punto
  4 no (per iOS la risposta (a) è dedotta dall'assenza di fonti e la (b) ha
  solo fonti secondarie; per Android la (b) è «no» per Google Calendar e
  ignota per le altre app). Portata limitata: guida in una copia di `app/`,
  Chromium desktop e non un telefono.
- Criterio reinterpretato: no. Gli script del punto 3 e l'esaminatore sono
  stati corretti dopo la verifica indipendente perché controllavano meno di
  quanto la soglia dichiara (difetti di conteggio, sotto); il criterio è
  rimasto com'era e l'uscita in `output.txt` è quella dopo le correzioni.
- Punti falliti: 4 → Q36 (il calendario del telefono con gli allarmi del
  .ics, da provare su iPhone e Android insieme a Q17) e domanda U19 (rischio:
  nessun avviso con l'app chiusa senza server).
- Portata: limitata: la guida sta in una copia di `app/` e non nel
  prodotto, provata su Chromium desktop con l'orologio finto (la sospensione
  vera del telefono e il `visibilitychange` reale non sono provati; il
  download del .ics dalla pagina non è provato, il file è generato in Node);
  il Wake Lock solo su Chromium desktop. Chiudono: la change della guida, che
  ripete la prova sul prodotto, Q17 e Q36 sul telefono, Q34 (prova d'uso,
  CS8); fino ad allora il rischio di U19.
- Verdetto: `parziale` — le fasi si ricavano dagli eventi del modello senza
  cambiarlo e la guida segue l'orologio offline, alla ricarica e al cambio
  dell'ora; con l'app chiusa non c'è un avviso senza server e il calendario
  del telefono non è verificato.

## Verifica indipendente

- Revisore: sottoagente nuovo, Opus 5.5 (modello della sessione; impatto 2,
  quindi non serve un'altra famiglia); ha ricevuto ESITO fino a «Risultati»
  con la colonna esito vuota, il codice e l'output, e ha rieseguito `run.sh`.
- Verdetto del revisore: `parziale` (1, 2, 5, 6 sì; 3 e 4 no) — concorde sul
  verdetto, discorde sul punto 3; dopo le correzioni sotto, ricontrollate
  dallo stesso revisore: punto 3 sì nella lettura severa, verdetto `parziale`
  per il solo punto 4 — concorde.
- Difetti di conteggio e correzioni:
  - solo il primo contesto era offline: ora tutte le pagine passano offline
    dopo la prima visita;
  - il «che cosa fare» non era confrontato: ora lo è prima e dopo ogni
    confine, con i codici d'azione attesi scritti nel test; conto ed
    evidenziazione anche prima del confine;
  - (d) confrontava il conto con quello prima della ricarica: ora con il
    valore atteso, l'indice 4 e il service worker che controlla la pagina;
  - (h) non poteva fallire (una sola chiave): ora controlla il record prima e
    dopo il secondo avvio;
  - (i) misurato solo a impasto finito: ora anche a metà frigo;
  - l'esaminatore non controllava il numero delle esecuzioni né i codici dei
    casi a mano: aggiunti (i codici sono scritti dopo la prima esecuzione,
    dalle regole di ESITO);
  - Wayland non era imposto: ora `--ozone-platform=wayland`.
- Difetti di portata (riga «Portata»): copia di `app/` e non il prodotto;
  orologio finto e `visibilitychange` sintetico; .ics generato in Node e mai
  importato da un calendario vero; Wake Lock solo su desktop; la variante
  «senza timer» toglie anche l'ascolto di `visibilitychange`, quindi (c) non
  separa il timer dalla ripresa; nessuna variante senza service worker.

## Impatto sulla specifica

- §7: la puntata sta dentro le ore di frigo dello slider (il frigo comincia
  alla fine della puntata; uscita e forno restano dove li mette l'utente;
  almeno 1 h di frigo); pieghe a intervalli fissi, finite prima del frigo
  [verificato: P-016]; lo schema resta da verificare (Q32).
- §8: fasi e guida [verificato: P-016]; avvisi con l'app chiusa: nessuno
  senza server [documentato: P-016]; esportazione nel calendario (.ics) e
  schermo acceso (Wake Lock) come ripiego, il calendario da provare sul
  telefono [da verificare] (Q36).
- §10: D22 (guida dagli eventi del modello, istanti assoluti, un impasto in
  corso nel dispositivo).
- §11: il difetto degli orari del programma al cambio dell'ora (Q37).

## Nuove questioni

- Q36: (I4) calendario del telefono con il .ics della guida: iPhone (anche
  da PWA) e Android (Google Calendar non importa dall'app), con Q17.
- Q37: orari del programma del prodotto spostati di 1 h dopo un cambio
  dell'ora (`orario()` di `app/ui.js` somma sull'ora di casa).
- U19: accettare come rischio che con l'app chiusa la guida non avvisi
  (solo calendario e schermo acceso) e che la guida sia provata su una copia
  dell'app e su desktop fino alla change e alla prova sul telefono.
