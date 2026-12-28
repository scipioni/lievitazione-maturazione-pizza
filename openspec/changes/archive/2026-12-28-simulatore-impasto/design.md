# Design: simulatore-impasto

## Context

Vedi proposal.md, «Why». Le regole sono in `docs/architettura.md` §6 e in D24, D26, D27; P-021 le ha provate su una copia dell'app con un esaminatore indipendente. `calcola` restituisce già ciò che serve: ingressi letti (senza la puntata, se non è valida), grammi non arrotondati, eventi, W consigliato. `app/ui.js` ricalcola tutto in `rendi()` a ogni modifica e scrive gli orari con `orario(ore)`, dagli istanti reali (D21, D22). `grammiDaPesare` e `numLievito` ci sono da C19.

## Goals / Non-Goals

**Goals:** le regole di P-021 nel prodotto, con i due difetti d'uso corretti; un modulo che si prova senza browser e una pagina che C21 può esaminare con lo stesso esaminatore.

**Non-Goals:**
- la misura di CS9 sui 999 casi, le varianti sbagliate e la prova dal telefono (C21);
- la teglia (Q49), la taratura (Q40, Q43), un grafico della crescita;
- cambiare `calcola`, le ricette o i dati salvati; ricordare i grammi scritti dopo una ricarica.

## Decisions

- **`app/simulatore.js`, modulo puro**: tempi in ore dall'impasto, costanti e `velocita` importate da `modello.js`; tre funzioni: simulazione dai grammi (dose pesata, ora di «pronto», fascia, scarto, causa, fuori campo), volume a un'ora, cuore. Si riscrive dalle regole di §6 e P-021: il prototipo è un'evidenza, non si importa.
- **Sezione in `app/ui.js`**, come la guida: riusa `orario`, `num` e `numLievito`. Alternativa scartata: un secondo modulo di pagina con un evento, come in P-021, che serviva solo a toccare poco la copia.
- **Posizione**: dopo la guida, fuori da `#risultati`, che è una regione `aria-live`: un campo e un cursore lì dentro farebbero rileggere tutto il piano allo screen reader. Sempre aperta.
- **Stessi id di P-021** (`#s-grammi`, `#s-pronta`, `#s-fascia`, `#s-causa`, `#s-ora`, `#s-ora-testo`, `#s-volume`, `#s-cuore-staglio`, `#s-cuore-forno`, `#s-tenuta`, `#s-campo`, `#s-tarato`, `#s-motivo`, `#s-teglia`, più i contenitori `#simulatore` e `#s-corpo`): C21 riusa il conto dell'esaminatore e la lettura della pagina; la preparazione della copia e le varianti sbagliate, legate al codice del prototipo, le riscrive.
- **Quando tornano i grammi proposti**: la sezione ricorda gli ingressi dell'ultimo calcolo riuscito, di qualunque tipo di pizza, tranne i W (`w1`, `w2`). Se sono uguali, campo e cursore restano: vale anche dopo un ingresso non valido corretto o una ricetta con gli stessi ingressi. Se cambiano (passare alla teglia e tornare li cambia due volte), il campo torna ai grammi proposti e il cursore all'ora del forno. Alternativa scartata: tenere i grammi finché la proposta ha lo stesso testo, perché due programmi diversi possono proporre gli stessi grammi.
- **Cursore**: valore in minuti dall'impasto; massimo tra l'ora del forno, il valore attuale e una volta e mezza l'ora di «pronto», quest'ultima fino a 72 h dopo il forno: con pochissimo lievito il cursore resterebbe altrimenti inservibile. Cambiando i grammi cambia solo il massimo, mai sotto il valore attuale: il browser altrimenti taglia il valore e non lo restituisce.
- **Minuti interi**: «pronto», fascia e scarto si arrotondano al minuto prima di scriverli e di confrontarli con i 15 min (oltre 15, non 15). Vale anche con l'ora d'impasto vuota, dove `orario` scrive ore relative e altrimenti darebbe «+29 h 60 min».
- **Stato della sezione dichiarato prima della prima chiamata di `rendi()`** in `ui.js` (il blocco della guida sta dopo): altrimenti la pagina si ferma all'avvio.
- **Causa**: «arrotondamento» se il numero scritto è quello proposto, altrimenti «grammi cambiati», anche quando c'è pure l'arrotondamento (D27).
- **Cuore**: si ricalcola solo quando cambiano gli ingressi, non con i grammi, il cursore o i W: è la parte più costosa (circa 60 ms con la CPU 4 volte più lenta in P-021).
- **Testi**: «Impasto pronto, cioè raddoppiato, alle …»; «Simulazione indicativa, non tarata su impasti reali: guarda l'impasto, non solo l'ora.»; «Farina consigliata W a–b (indicativo): una più debole può cedere prima.», più «Il programma è oltre la scala delle farine.»; gli altri come in `prepara.mjs` e `simulatore-pagina.js` di P-021.
- **Versione 14** e `simulatore.js` nella lista del service worker.
- Nessuna nuova D: applica D24, D26 e D27.

## Criterio di accettazione

Scritto prima del codice. Valori attesi calcolati con l'esaminatore di P-021 (integrazione a passi di 1 min, costanti sue; `termico.mjs` di P-020 per il cuore), non con il codice nuovo, e scritti nei test come costanti; rivisto da un sottoagente nuovo (Opus 5.6), che ha ricalcolato tutti i numeri senza differenze e trovato 14 difetti. Tredici sono corretti qui o nella specifica: tra gli altri tre errori già noti da P-021 che passavano (idratazione, puntata a mezz'ore, frigo diverso da 4 °C), la soglia dei 15 min e il massimo del cursore non provati, un test esistente legato alla versione 13. Il quattordicesimo, `app/stile.css` nell'impatto, no: è generato e fuori da git. Tutti i punti della sezione falliscono sul codice com'era perché la sezione non c'è; i punti 8 e 9 hanno anche controlli che passano già.

Dove non è scritto altro: impasto alle 18:07 del 2026-12-08, fuso Europe/Rome, 65%, frigo a 4 °C; tolleranza 1 min sugli orari, 0,01 sul volume, 0,2 °C sul cuore. «+1» è «+1 g».

| Caso | Programma | Grammi | Pronto (fascia) | Scarto mostrato |
|---|---|---|---|---|
| A | 1000 g, 24+6 h, 20 °C, fresco | 1,1 | 00:24 +2 (22:30 +1 – 02:17 +2) | 17 min dopo, arrotondamento |
| A2 | come A | scritti 2,2 | 20:25 +1 (19:22 +1 – 21:28 +1) | 3 h 42 min prima, cambiati |
| A½ | come A | scritti 0,55 | 07:31 +2 (04:08 +2 – 10:54 +2) | 7 h 24 min dopo, cambiati |
| B | 250 g, 48+8 h, 20 °C, istantaneo | 0,06 | 01:25 +3 (22:45 +2 – 04:06 +3) | 42 min prima, arrotondamento |
| C | come A, puntata 1 h, secco | 0,41 | 00:04 +2 (22:03 +1 – 02:04 +2) | nessuno |
| D | 1000 g, senza frigo, 8 h, 22 °C, fresco | 0,97 | 02:05 +1 (00:25 +1 – 03:45 +1) | nessuno |
| E | 1000 g, 48+4 h, 20 °C, fresco, impasto il 2027-03-26 | 1,0 | 23:25 +2 (21:22 +2 – 01:28 +3) | 18 min dopo, arrotondamento |
| G | 3000 g, 6+4 h, 20 °C, fresco | 7,2 | 04:06 +1 (03:07 +1 – 05:05 +1) | nessuno |
| K | 733 g al 72%, 24+5 h, frigo 8 °C, 21,5 °C, puntata 1,5 h, secco, impasto alle 18:37 | 0,21 | 23:45 +1 (21:33 +1 – 01:58 +2) | nessuno |
| L | 3000 g al 60%, 12+4 h, frigo 2 °C, 20 °C, puntata 2,5 h, fresco | 4,4 | 10:04 +1 (08:33 +1 – 11:35 +1) | nessuno |
| S1 | 500 g, 48+6 h, 20 °C, secco | 0,17 | 23:51 +2 | 16 min prima, arrotondamento |
| S2 | come S1, istantaneo | 0,14 | 23:52 +2 | nessuno (15 min) |

1. **Ora e scarto**: ogni caso come in tabella, nel modulo e nella pagina, con il testo intero della spiegazione; dove non c'è scarto l'elemento non si vede.
2. **Volume**: A all'uscita 1,11–1,32, al forno «da 1,70× a più del doppio»; A2 all'uscita 1,28–1,64, al forno «più del doppio»; C all'uscita 1,16–1,42; K all'uscita 1,26–1,60; D al forno «da 1,74× a più del doppio». Nessun numero sopra 2 in tutta la corsa del cursore di A2.
3. **Cuore** (staglio; forno): A 4,0–4,0; 19,4–20,0. D 23,9–23,9; 22,0–22,0. G 10,3–13,7; 18,6–19,8. G con 2 h di puntata 13,5–16,5; 18,8–19,8. K 8,0–8,0; 20,6–21,4. L 4,4–7,4; 18,1–19,7. Uguale prima e dopo aver cambiato i grammi.
4. **Limiti**: 0,17 e 2,39 g nel caso A fuori campo, 0,18 e 2,38 dentro; ambiente 17 e 27 °C fuori, 18 e 26 dentro; W uguale a quello del piano in tutti i casi; «oltre la scala» con 72+20 h a 20 °C e non in A; nota «non tarata» in tutti i casi della tonda, anche con grammi illeggibili.
5. **Grammi**: proposti uguali al testo del piano in tutti i casi; «2,2» e «2.2» equivalenti; vuoto, «0», «-1», «abc», «2abc» mostrano la richiesta e nascondono ora e volume, e tornano con un valore buono.
6. **Che cosa resta e che cosa torna**: con 2,2 g scritti e cursore all'uscita, restano entrambi scrivendo W1 e poi W2; il cursore resta scrivendo altri grammi, anche 0,55 e di nuovo 2,2. Con 0,55 g il cursore arriva a 3366 min; portato in fondo e scritto 2,2, resta lì. Con 0,05 g il massimo è 6120 min (102 h), anche se «pronto» è a 142 h. Cambiando una alla volta impasto, lievito, temperatura, ore, o caricando una ricetta con altri ingressi, il campo torna ai grammi proposti e il cursore al forno.
7. **Teglia ed errori**: teglia solo con la frase; forno prima dell'impasto, sezione nascosta; con 2,2 g scritti, corretto l'errore, il campo ha ancora 2,2; passati alla teglia e tornati al programma A, ha 1,1. Con l'ora d'impasto vuota gli orari sono relativi e senza «60 min».
8. **Niente altro cambia**: aspettata la fine della richiesta `api/io` dell'avvio, dopo grammi, cursore e grammi illeggibili, testo del piano e tutto il localStorage identici a prima, nessuna richiesta di rete in più; una ricetta salvata con 2,2 g scritti ha i grammi del piano. `app/modello.js` e `app/ricette.js` identici al commit di partenza; i test esistenti passano senza modifiche, tranne «C19 punto 11», che pretende la versione 13 e passa a 14.
9. **Offline, schermo, velocità**: ricarica senza rete, a orologio fermo sulle 18:07 e grammi proposti, con gli stessi testi; 360 px senza scorrimento orizzontale, campo e cursore alti almeno 44 px, nome accessibile per entrambi; nessun errore in console; ricalcolo completo ≤ 100 ms (mediana di 20) con la CPU 4 volte più lenta, 72+8 h, 1 e 10 kg; versione 14 nei due file.
10. **Prova dei test**: con ciascuno di questi guasti messo a mano nel codice i test devono cadere: frigo a temperatura ambiente, puntata ignorata, idratazione fissa al 65%, puntata troncata all'ora, frigo fisso a 4 °C (nell'ora e, a parte, nel cuore), causa sempre «arrotondamento», soglia a 5 e a 16 min, massimo del cursore che taglia il valore, W che rimette i grammi, grammi che riportano il cursore al forno, volume senza limite a 2.

## Risks / Trade-offs

- [Ora, volume e cuore non sono verificati su impasti reali] → la pagina lo dice sempre; rischio accettato dall'utente; Q40, Q43, Q46.
- [L'esaminatore usa le stesse formule: prova coerenza, non verità] → lo stesso limite di P-021, scritto anche in CS9.
- [Un messaggio di arrotondamento compare anche con i grammi proposti] → è voluto (CS9): in P-021 176 casi su 999, 19 oltre un'ora, tutti con lievito secco o istantaneo.
- [Con dosi sotto 0,005 g la proposta è «0,00»] → la sezione chiede i grammi invece di mostrare un'ora.
- [Con l'ora d'impasto vuota le ore seguono l'orologio] → passato un minuto, la modifica successiva rimette i grammi proposti: è un cambio di ore come gli altri.
- [Pagina più lunga sul telefono] → la sezione sta dopo la guida; se dà fastidio si richiude in un'altra change.
- [Pubblicazione] → dopo la prova sul telefono di C18, insieme a C19.

## Esito del criterio

Eseguito il 2026-12-28 con Node e Chromium di questa macchina.

- **Sul codice com'era**: sono falliti tutti i controlli della sezione (mancava il modulo, mancava `#simulatore`, versione 13), per un'asserzione e mai per un tempo scaduto; sono passati i controlli di non regressione dei punti 5, 8 e 9.
- **Sul codice nuovo**: punti 1–9 sì. `test/simulatore.test.mjs` 151 su 151; suite intera 323 su 323 (97 s). `app/modello.js` e `app/ricette.js` identici al commit di partenza. Ricalcolo con la CPU 4 volte più lenta: mediana 56 ms (1 kg) e 61 ms (10 kg), massimo 67 ms.
- **Punto 10**: sì, i 13 guasti fanno cadere da 3 a 47 test ciascuno, senza contare quello di velocità.

Correzioni strada facendo:
- i test hanno trovato «dopo dell'ora del forno», lo stesso errore già corretto in P-021: testo corretto;
- il massimo del cursore con 0,55 g è 3366 min e non 3367: nel criterio era calcolato da un'ora non ancora arrotondata al minuto, contro la decisione «Minuti interi». I test accettano 1 min in più o in meno;
- aggiunto ai casi 1,32 g nel programma A con l'ora d'impasto vuota: è il valore che farebbe comparire «60 min».

Portata: Chromium a 360 px, cursore mosso da script, non un telefono vero. I valori provano la coerenza con le regole, non con un impasto reale. La misura di velocità dipende dal carico della macchina: con altri processi pesanti il test può fallire senza un difetto. CS9 sui 999 casi resta a C21.
