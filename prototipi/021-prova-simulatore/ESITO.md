# P-021 — Prova dall'inizio alla fine del simulatore (tonda)

- **Data**: 2026-12-27
- **Tipo**: prototipo
- **Voce di backlog / sezione della specifica**: Q45 / §0 punto 6 (I5), CS9, D24, D26; LCA 4 di I5

## Domanda

Dal modulo dell'app, senza rete, il simulatore mostra per la tonda un'ora di
«pronto» coerente con il calcolatore (CS9), il volume come fascia (D24) e la
temperatura al cuore a parte (D26), senza rompere ciò che c'è già?

## Ipotesi e criterio di successo

- Ipotesi: bastano un modulo puro (`simulatore.js`) e una sezione della pagina,
  senza toccare `calcola`. Il simulatore parte dai grammi di lievito **che si
  pesano**, proposti dalla dose e modificabili.
- Regole, fissate prima del codice:
  - grammi proposti: la dose nel tipo di lievito scelto arrotondata a 0,1 g, a
    0,01 g sotto 1 g (l'app lì consiglia la bilancia da 0,01 g). Ogni modifica del
    modulo rimette i proposti. Grammi vuoti, nulli o non validi: nessuna ora, con il motivo;
  - t_eq,2 = (C/dose)^(1/K), dose in % di fresco sulla farina dai grammi pesati
    (conversioni di P-001); tempo sulle temperature nominali, puntata a
    temperatura ambiente; dopo l'ora del forno si prosegue a temperatura ambiente;
  - «pronto» è l'ora in cui t_eq = t_eq,2, con la fascia da 0,79 a 1,21 · t_eq,2;
  - volume a un'ora scelta: minimo e massimo di 1 + (t_eq/(q·t_eq,2))^m con q 0,79 e
    1,21, m 1,189 e 1,58, due decimali; sopra 2 «più del doppio», mai un
    numero; se solo il massimo supera 2: «da 1,70× a più del doppio»;
  - se «pronto» dista dal forno più di 15 min, e solo allora, la pagina dice di
    quanto e perché: «arrotondamento» con i grammi proposti, «lievito cambiato»
    con grammi diversi (anche se c'è pure l'arrotondamento);
  - fuori dal campo di D24 (dose **pesata** sotto 0,03 o sopra 0,4%, ambiente
    sotto 18 o sopra 26 °C, bordi dentro) lo dice; sempre «non tarato»; per la teglia dice
    che non è disponibile;
  - tenuta (§0 punto 6): il W consigliato di `calcola` (D19) con l'avviso
    qualitativo che una farina più debole può cedere prima; oltre la scala lo dice;
  - cuore: cilindro 2D di D26, impasto a 24 °C, massa intera larga il doppio
    dell'altezza fino allo staglio di `calcola`, poi panielli da 250 g alti 4 cm;
    fascia tra il minimo e il massimo delle 4 combinazioni di h frigo {4,5; 8,5} e h aria
    {6; 12} (aria anche in puntata); mostrato allo staglio e al forno.
- Dati di taratura: nessuno. Casi, tutti con i tre tipi di lievito:
  (a) 21 righe De Santis (1000 g); (b) griglia: frigo 0, 12, 24, 48, 72 h × ambiente
  4, 8 h × 18, 22, 26 °C × impasto 250, 500, 1000, 3000 g × puntata 0, 1, 3 h (solo con
  frigo) = 312; in tutto 333 programmi, 999 casi. (c) 12 casi con grammi modificati
  (metà, doppio, +0,1 g, ritorno al proposto su 3 programmi); (d) bordi: ambiente 17, 18,
  26 e 27 °C, frigo 2 e 8 °C, dose pesata appena sotto e sopra 0,03 e 0,4%, grammi vuoti,
  0 e negativi; (e) 72 h attraverso il cambio dell'ora.
- Dati di verifica: nessun impasto reale: rischio accettato della taratura
  (2026-12-26). La prova è di coerenza e di integrazione.
- Casi ed esaminatore: `prova.mjs`, con il suo conto (integrazione a passi di 1
  min, costanti scritte a mano), che non importa `simulatore.js`; per il cuore
  `termico.mjs` di P-020, scritto prima e ricontrollato allora da un revisore.
- Ripetizioni: una, deterministica (orologio finto); per il punto 5, 20 ricalcoli.
- Garanzie sul banco: copia di `app/` con `sw.js` del prodotto (lista e versione
  aggiornate), Chromium, 360 × 740, offline dopo la prima visita. Non attivati:
  account e sincronizzazione.
- Revisione del criterio: fatta il 2026-12-27 da un sottoagente nuovo (modello
  della sessione), prima del codice: 16 difetti, accolti. I principali: CS9 non
  poteva cadere (ora i casi entro 1 h si contano a parte da quelli spiegati), causa
  mai provata, dosi arrotondate a zero, tenuta assente, regola del cuore senza
  frigo, test lanciati sul prodotto e non sulla copia, varianti sbagliate senza la clausola che le fa
  cadere, verdetti irraggiungibili.
- Prova del criterio: ogni variante deve cadere per la clausola indicata.

| Punto | Soglia | Esito |
|---|---|---|
| 1 | CS9: in tutti i casi l'ora di «pronto» della pagina coincide con l'esaminatore entro 2 min; con i grammi proposti dista al massimo 1 h dal forno, oppure la spiegazione ha causa e differenza giuste (entro 0,1 h); spiegazione presente se e solo se lo scarto supera 15 min (tolleranza 2 min); (c), (d), (e) come da regole. Si riportano a parte i casi entro 1 h e quelli «spiegati». Cadono: frigo a temperatura ambiente (ora), puntata ignorata (ora, casi con puntata), causa fissa (casi c), spiegazione solo oltre 1 h (presenza) | sì: 0 errori su 999 + 36 + 33 + 6 casi; 980 entro 1 h, 19 oltre e spiegati (massimo 113 min; nessuno con il fresco) |
| 2 | volume: in ogni caso, al 25, 50, 75, 100 e 125% di «pronto», la fascia scritta coincide con l'esaminatore entro 0,02 e segue la regola del doppio; avvisi «non tarato», fuori campo, tenuta (W uguale a quello del piano) e teglia dove servono e solo lì. Cadono: solo m, solo q, contato dall'uscita, senza limite a 2 | sì: 0 errori |
| 3 | cuore: allo staglio e al forno la fascia coincide entro 0,5 °C con `termico.mjs` su 12 casi (250 g–10 kg, frigo 0–72 h, puntata 0 e 1 h). Cadono: media al posto del centro, h scambiati, nessuno staglio; con il t_eq sul cuore cade l'ora del punto 1 | sì: scarto massimo 0,05 °C |
| 4 | niente rotto: dose e programma uguali al prodotto in tutti i 999 casi; i test del prodotto (modello, interfaccia, guida, ricette, offline), copiati accanto alla copia, passano, e falliscono con un guasto messo nella copia; ricarica offline con gli stessi valori; nessuno scorrimento orizzontale a 360 px; nessun errore in console | sì: 84 test su 84 sulla copia, ogni file cade con i guasti |
| 5 | velocità: ricalcolo completo della pagina, cuore compreso, ≤ 100 ms (mediana; si riporta il massimo) con la CPU rallentata 4 volte, frigo 72 h, 1 e 10 kg | sì: mediana 56 ms (1 kg) e 64 ms (10 kg), massimo 69 ms |

Verdetto: un difetto di codice si corregge e la prova si ripete, dichiarandolo.
`smentita` se una regola di CS9, D24 o D26 non regge nemmeno nell'esaminatore, o se
servono modifiche a `calcola`; `parziale` se 1–5 sono sì, perché la prova gira su
una copia dell'app e senza impasti reali, o se cade solo 3, 4 o 5; `non concluso`
negli altri casi. `confermata` spetta alla change che ripete la prova sul prodotto.
Un sì prova coerenza e integrazione, non che ora, volume o cuore siano giusti: le
righe De Santis sono i dati di C e K.

## Prototipo

- Comando: `prototipi/021-prova-simulatore/run.sh` (~5 min; Node 24.22.3,
  playwright-core 1.65.1, tailwindcss 4.3.5, Chromium di sistema). Uscita: `output.txt`.
- `simulatore.js`: modulo puro. `simulatore-pagina.js`: la sezione. `prepara.mjs`: copia di
  `app/` con la sezione, i due moduli e, in `ui.js`, due righe che mandano ingressi e
  risultato alla sezione a ogni ricalcolo; versione 13; varianti e guasti come
  sostituzioni sulla copia. `prova.mjs`: l'esaminatore. `calcola` non cambia.
- Dettagli non scritti nel criterio, decisi nel codice: i panielli partono dalla
  temperatura media della massa allo staglio (come in P-020); sotto 250 g un solo
  paniello; entro 0,02 dal doppio l'esaminatore accetta le due forme del testo.
- Aggiunto ai casi (d): 72 h di frigo e 20 h di ambiente, per far scattare l'avviso
  della farina oltre la scala, che la griglia non fa mai scattare.
- Le varianti girano su 21 righe De Santis, un programma di griglia su 5, e tutti i
  casi (c), (d) e del cuore, non su tutti i 999.

## Risultati

Un primo avvio si è fermato prima di ogni misura (il CSS della copia non trovava
tailwindcss). La prima esecuzione completa ha dato gli stessi esiti sui casi del criterio; dopo la
verifica indipendente due correzioni al codice e i casi aggiunti, poi la prova è stata ripetuta per intero.
Questa è la seconda esecuzione (`output.txt`):

```
casi: 999 + 36 modificati + 33 ai bordi; cuore 12 (36 s)
errori: nessuno
CS9 con i grammi proposti: entro 1 h 980, oltre 1 h (spiegati) 19; con spiegazione (oltre 15 min) 176; scarto massimo 113 min
  fresco: oltre 1 h 0 di 333; per impasto 250 g: 0, 500 g: 0, 1000 g: 0, 3000 g: 0
  secco: oltre 1 h 7 di 333; per impasto 250 g: 6, 500 g: 0, 1000 g: 1, 3000 g: 0
  istantaneo: oltre 1 h 12 di 333; per impasto 250 g: 10, 500 g: 1, 1000 g: 1, 3000 g: 0
informazione: con i grammi che l'app mostra oggi (0,1 g) oltre 1 h 372 di 999, di cui 47 mostrati «0,0 g»
fuori campo mostrato in 43 casi, farina oltre scala in 3
cuore: scarto massimo 0.05 °C
grammi non validi, ritorno, teglia: sì
cambio dell'ora (marzo e ottobre, 6 casi): nessuno
casi aggiunti: 30 programmi, cuore 15 (soglia 0,2 °C): errori nessuno; cuore scarto massimo 0.15 °C
variante aggiunta da-mezzanotte (deve cadere: ora): cade — ora 30, fascia 30
variante aggiunta idratazione-65 (deve cadere: ora): cade — ora 30, fascia 30, presenza 21, differenza 22, volume 55
variante aggiunta puntata-intera (deve cadere: ora): cade — ora 18, fascia 18, presenza 16, differenza 16, volume 72
variante aggiunta cuore-senza-puntata (deve cadere: cuore): cade — cuore 13
variante aggiunta panielli-dal-cuore (deve cadere: cuore): cade — cuore 7
variante aggiunta cuore-frigo-4 (deve cadere: cuore): cade — cuore 13
variante frigo-ambiente (deve cadere: ora): cade — ora 258, fascia 258, differenza 258, volume 1275, presenza 174, CS9 30
variante senza-puntata (deve cadere: ora): cade — ora 129, fascia 129, presenza 83, differenza 128, volume 531, CS9 11
variante causa-fissa (deve cadere: causa): cade — causa 39, CS9 35
variante spiega-oltre-1h (deve cadere: presenza): cade — presenza 45
variante solo-m (deve cadere: volume): cade — volume 1220
variante solo-q (deve cadere: volume): cade — volume 1257
variante da-uscita (deve cadere: volume): cade — volume 1050
variante senza-tetto (deve cadere: volume): cade — volume 642
variante cuore-media (deve cadere: cuore): cade — cuore 5
variante h-scambiati (deve cadere: cuore): cade — cuore 5
variante senza-staglio (deve cadere: cuore): cade — cuore 8
variante teq-cuore (deve cadere: ora): cade — ora 321, presenza 222, differenza 303, CS9 40
test del prodotto sulla copia [passati, falliti]: {"modello":[18,0],"interfaccia":[32,0],"guida":[5,0],"guida-pagina":[11,0],"ricette":[15,0],"offline":[3,0]}
test del prodotto sulla copia con guasti [passati, falliti]: {"modello":[14,4],"interfaccia":[29,3],"guida":[4,1],"guida-pagina":[7,4],"ricette":[6,9],"offline":[2,1]}
offline uguale: true ["0,54","13:58 +1 g","tra 12:22 +1 g e 15:33 +1 g","da 1,75× a più del doppio","4,0–4,1 °C","18,1–19,6 °C","Farina consigliata W 292–342 (indicativo): una più debole può cedere prima."]
larghezza della pagina a 360 px: 360; errori in console: 0 
ricalcolo con CPU 4× più lenta, 1 kg, 72 h: mediana 56.3 ms, massimo 64.6 ms
ricalcolo con CPU 4× più lenta, 10 kg, 72 h: mediana 63.6 ms, massimo 69.2 ms
(aggiunto) ricalcolo con CPU 4× più lenta, 0.1 kg, 72 h: mediana 44.9 ms, massimo 49.8 ms
(aggiunto) ricalcolo con CPU 4× più lenta, 0.25 kg, 72 h: mediana 65.9 ms, massimo 72.7 ms
ESITI {"1":true,"2":true,"3":true,"4":true,"5":true,"varianti":true,"aggiunti":true}
```

Trovato fuori dal criterio: l'app di oggi mostra il lievito a 0,1 g anche sotto 1 g. Pesando
quei grammi, 372 casi su 999 finirebbero oltre 1 h dal forno, e in 47 l'app scrive «0,0 g».

## Verdetto

- Verdetto prima della verifica: `parziale`: 1–5 sì, su una copia dell'app e senza
  impasti reali. Scritto nel file a verifica già lanciata, non prima: lo fissava già
  la regola del criterio, e al revisore non è stato detto.
- Verdetto: **`parziale`**
- Portata: limitata: copia dell'app, Chromium desktop, valori messi da script e non
  digitati; account e sincronizzazione non provati. L'esaminatore riscrive le stesse
  formule e costanti (`termico.mjs` ha la stessa geometria): prova coerenza e
  integrazione, non che ora, volume o cuore siano giusti su un impasto (Q40, Q43).
  `confermata` spetta alla change che ripete la prova sul prodotto; intanto U22.

## Verifica indipendente

Sottoagente nuovo, modello della sessione, 2026-12-27; ha rilanciato la prova.
Verdetto: `parziale`, concorde; nessun difetto di conteggio che cambi un esito. Portata:

- 6 errori suoi su 8 passavano: impasto sempre alle 00:00, idratazione sempre 65%, puntate
  solo a ore intere, cuore con la soglia di 0,5 °C e il frigo solo a 4 °C. Aggiunti 30 programmi,
  15 casi del cuore a 0,2 °C e i 6 errori come varianti: ora cadono tutti e il codice passa
  (cuore 0,15 °C). I casi aggiunti sono fuori dal criterio, che non è cambiato.
- A 100 g il ricalcolo superava 100 ms (114): celle non più piccole di 4–5 mm, ora 45 ms.
- «dopo del forno»: testo corretto nella pagina e nell'esaminatore.
- Non corretti, per la change: chi digita i grammi mostrati dal piano (0,2 g invece di 0,24)
  legge «hai cambiato i grammi», ma la causa è l'arrotondamento dell'app: piano e
  simulatore devono mostrare gli stessi grammi; scrivere il W di una farina
  rimette i grammi proposti e ogni modifica dei grammi riporta il cursore all'ora del forno.
