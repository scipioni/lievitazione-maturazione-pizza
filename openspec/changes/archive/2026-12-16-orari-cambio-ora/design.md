# Design: orari-cambio-ora

## Context

Vedi proposal.md, «Why». In `app/ui.js` le ore di frigo e di ambiente vengono da `tempi()`, che sottrae due istanti (`fornoData() - inizioData()`): sono ore reali. Gli orari scritti invece vengono da `orario(ore)` (minuti sommati a ore:minuti dell'impasto, modulo 1440) e da `fine(ore)` (`setMinutes` su una data locale), cioè dall'ora di casa: con il cambio dell'ora in mezzo sbagliano di 1 h. È il difetto «ora ingenua» che P-016 ha riprodotto e corretto con gli istanti assoluti (casi H4–H6, D22).

## Goals / Non-Goals

**Goals:** ogni orario mostrato = istante dell'impasto + ore reali, scritto nell'ora locale; giorni contati sulle date del calendario; stessi orari di oggi quando non c'è cambio dell'ora.

**Non-Goals:** la guida (C17); ore, dosi, ricette e dati salvati (D21 resta: in ore); scegliere un fuso diverso da quello del telefono.

## Decisions

- Un solo punto che trasforma ore in istante: `inizioData().getTime() + Math.round(ore * 60) * 60000` (come `imposta()` fa già per il forno, e come `istante()` di P-016). `orario()` e `fine()` formattano quell'istante con `getHours()`/`getMinutes()` e contano i giorni come differenza fra le mezzanotti locali delle due date, arrotondata (un giorno di 23 o 25 h resta un giorno). Alternativa scartata: correggere l'offset con `getTimezoneOffset()` a mano, più fragile e senza vantaggi.
- Senza ora d'impasto (`#inizio` vuoto) resta la forma relativa «+N h» di oggi.
- Nessuna nuova D: è D21 applicata con gli istanti di D22.

## Criterio di accettazione

Scritto prima del codice e rivisto da un sottoagente nuovo (Opus 5.5, 11 difetti, tutti corretti qui: fuso non fissato, aiuto dei test con lo stesso difetto, esaminatore che riusa la pagina, assenza del «+» non controllata, confronti per sottostringa, caso teglia incompleto, ora ripetuta non provata, uscita prima e forno dopo il cambio, caricamento di una ricetta, un solo errore registrato per caso, ora inesistente). I test nuovi si eseguono prima sul codice com'era, dove devono fallire.

Banco: contesto Playwright con `timezoneId: 'Europe/Rome'` (la pagina lo conferma con `Intl.DateTimeFormat().resolvedOptions().timeZone`); orologio fisso all'istante dell'impasto scritto con lo scarto (`2027-03-26T18:07:00+01:00`); giorno e ora del forno impostati direttamente nei campi (`#giorno`, `#ora-forno`), poi lo slider: l'aiuto `programma()` dei test, che somma minuti modulo 1440, non si usa in questi casi. Ogni caso confronta per uguaglianza un oggetto con tutti i testi (orario di ogni `data-ev`, `#fine`, `#uscita`, ore di frigo e ambiente), così sul codice com'era si registrano tutte le differenze.

| Caso | Impasto | Forno, ambiente, tipo | Attese (frigo; orari) |
|---|---|---|---|
| 1 ora legale | ven 26/3/2027 18:07 | dom 23:07, 4 h, tonda | 48 h; uscita e staglio 19:07 +2 g, accensione 22:22 +2 g, forno 23:07 +2 g; fine «dopodomani alle 23:07», uscita «dopodomani alle 19:07» |
| 2 ora solare | ven 23/10/2026 18:07 | dom 23:07, 4 h, tonda | 50 h; uscita 19:07 +2 g, accensione 22:22 +2 g, forno 23:07 +2 g; stesse frasi |
| 3 ora solare, teglia | sab 24/10/2026 22:00 | dom 12:00, 8 h, teglia | 7 h; uscita e staglio 04:00 +1 g, stesura 11:00 +1 g, accensione 11:30 +1 g, forno 12:00 +1 g; «domani alle 12:00», «domani alle 04:00» |
| 4 ora ripetuta | sab 24/10/2026 22:00 | dom 03:30, 6,5 h (niente frigo), tonda | 0 h; staglio 22:30 senza «+», accensione 02:45 +1 g (seconda occorrenza), forno 03:30 +1 g |
| 5 uscita prima, forno dopo (ottobre) | sab 24/10/2026 18:00 | dom 12:00, 12 h, tonda | 7 h; uscita 01:00 +1 g, accensione 11:15 +1 g, forno 12:00 +1 g |
| 6 uscita prima, forno dopo (marzo) | sab 27/3/2027 18:00 | dom 12:00, 10,5 h, tonda | 6,5 h; uscita 00:30 +1 g, accensione 11:15 +1 g, forno 12:00 +1 g |
| 7 ricetta caricata | ven 26/3/2027 18:07 | ricetta da 48 + 4 h | giorno del forno «2», ora 23:07, frigo 48 h |

1. Ogni caso 1–7 dà esattamente le attese della tabella (letterali scritti qui, non calcolati dalla pagina).
2. Esaminatore indipendente, in aggiunta: per ogni evento dei casi 1–6 l'orario coincide con l'istante costante del test più le ore lette dalla pagina, formattato con `Intl.DateTimeFormat` in `Europe/Rome`; «+N g» è la differenza delle date in quel fuso, e nessun «+» quando è lo stesso giorno.
3. Ogni caso 1–7 fallisce sul codice com'era, ciascuno da solo; il design all'archiviazione registra le differenze (per esempio caso 1: uscita 18:07 e forno 22:07; caso 2: forno 00:07 +3 g).
4. Senza cambio dell'ora gli scenari esistenti danno gli stessi testi: la suite attuale passa invariata.
5. `npm test` passa per intero una volta alla fine; versione `impasto-v10` in `sw.js` e in `ui.js`.

Non si prova: un forno scelto nell'ora ripetuta (il selettore prende la prima occorrenza) o nell'ora inesistente del 28/3 (02:00–03:00, normalizzata dal browser); restano come oggi.

## Risks / Trade-offs

- [Il fuso del telefono cambia fra l'impasto e il forno (viaggio)] → gli orari seguono il fuso attuale del telefono, come oggi; fuori ambito.
- [Un'ora che non esiste (02:30 nel passaggio all'ora legale) scelta come forno] → il selettore la normalizza come fa il browser; nessun nuovo controllo (non peggiora rispetto a oggi).

## Esito del criterio (2026-12-16)

Test in `test/interfaccia.test.mjs` («C15 cambio dell'ora, caso 1–7»).

| Punto | Esito |
|---|---|
| 1 | sì: i casi 1–7 danno esattamente le attese della tabella |
| 2 | sì: l'esaminatore indipendente (`Intl` in `Europe/Rome`, istante costante del test) concorda su ogni evento dei casi 1–7 |
| 3 | sì: sul codice com'era falliscono tutti e 7, ciascuno da solo (sotto) |
| 4 | sì: la suite esistente passa senza modifiche alle attese |
| 5 | sì: `npm test` 67 su 67; versione `impasto-v10` in `sw.js` e `ui.js` |

Differenze sul codice com'era (attuale → atteso):

- caso 1: uscita e staglio 18:07 → 19:07, accensione 21:22 → 22:22, forno 22:07 → 23:07, fine «dopodomani alle 22:07», uscita «dopodomani alle 18:07»;
- caso 2: uscita 20:07 → 19:07, accensione 23:22 → 22:22, forno «00:07 +3 g» → «23:07 +2 g», fine «lunedì 26 ott alle 00:07»;
- caso 3: uscita 05:00 → 04:00, stesura 12:00 → 11:00, accensione 12:30 → 11:30, forno 13:00 → 12:00;
- caso 4: accensione 03:45 → 02:45, forno 04:30 → 03:30;
- caso 5: accensione 12:15 → 11:15, forno 13:00 → 12:00 (l'uscita, prima del cambio, era già giusta);
- caso 6: accensione 10:15 → 11:15, forno 11:00 → 12:00;
- caso 7: giorno e ora del forno già giusti (`imposta()` usava gli istanti), programma come nel caso 1.

Correzioni strada facendo:

- Caso 7: oltre a giorno, ora del forno e ore, il test controlla anche il programma e le frasi del caso 1, perché con le sole attese della tabella il caso passava sul codice com'era (il punto 3 non sarebbe valso).
- Il radio della teglia è nascosto (`sr-only`) e il click di Playwright andava in timeout: `check(..., { force: true })`, solo nel test.
- `test/offline.test.mjs` simulava la versione successiva con un numero scritto (`impasto-v9` → `v10`) e con `v10` restava appeso fino al tempo massimo: ora ricava la versione successiva da `sw.js` e controlla che la sostituzione sia avvenuta.
