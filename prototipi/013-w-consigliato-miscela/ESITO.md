# P-013 — W consigliato e miscela di due farine

- **Data**: 2026-12-03
- **Tipo**: ricerca e prototipo
- **Voce di backlog / sezione della specifica**: Q28 (incremento I3; §4, §5, §8; rivede l'esito di Q10)

## Domanda

Quale forza della farina (W) consigliare per un programma (ore di frigo, ore a
temperatura ambiente, idratazione, tipo di pizza), e la media pesata dei W
basta a calcolare la miscela di due farine che la raggiunge?

## Ipotesi e criterio di successo

- Ipotesi:
  - H1: il W consigliato è un **intervallo** che cresce con la durata totale
    del programma in ore d'orologio (frigo + ambiente), non con il tempo
    equivalente di D5 (che misura il lievito, non la tenuta del glutine), e
    ha un minimo più alto per le idratazioni alte; le tabelle dei mulini
    concordano abbastanza da ricavarne una regola a fasce o lineare a tratti;
  - H2: il W di una miscela si stima con la media pesata sulle masse; la
    quota della farina 1 è (W obiettivo − W2) / (W1 − W2).
- Dati di taratura: le tabelle durata → W di mulini e disciplinari trovate
  nella ricerca (sezione «Ricerca»); le quattro ricette lunghe del banco già
  usate per l'avviso di Q10 (A2, R3, T3, T4).
- Dati di verifica: le altre righe di `prototipi/001-banco-riferimento/banco.md`
  che dichiarano un W e hanno durata di frigo e ambiente (numeriche); mai usate
  per una regola sul W. Limite dichiarato: di alcune ho visto il W in una
  ricerca testuale all'avvio dell'iterazione, prima di scrivere la regola; la
  regola si ricava solo dalle fonti di taratura.
- Casi ed esaminatore: casi di verifica mai usati per tarare; l'esaminatore è
  lo script `verifica.mjs`, uno solo.
- Revisione del criterio: non richiesta (voce B, I = 2, non conta per un
  traguardo del prodotto base).
- Prova del criterio: non richiesta (nessuna condizione di successo
  dell'utente sul W); il punto 4 si prova comunque contro una miscela
  volutamente sbagliata (pesi scambiati), che deve fallire.

Durata di una ricetta del banco = ore di frigo + tutte le ore a temperatura
ambiente (prima e dopo il frigo), ai valori centrali se la fonte dà un
intervallo. «Distanza» = 0 se il W dichiarato (o il suo intervallo) tocca
l'intervallo consigliato, altrimenti la differenza tra gli estremi più vicini.

| Punto | Soglia | Esito |
|---|---|---|
| 1 | Almeno 3 fonti primarie indipendenti (mulini, disciplinari) danno una corrispondenza durata → W; per ogni fascia di ogni fonte, la regola calcolata al centro della fascia dà un intervallo che tocca quello della fonte (in campione) | no |
| 2 | Verifica sul banco: distanza ≤ 20 W in almeno l'80% delle ricette di verifica, e nessuna oltre 60 W | no |
| 3 | Su tutta la griglia degli ingressi ammessi (frigo 0–72 h, ambiente 2–24 h, idratazione 55–90%, due tipi) il W consigliato non cala al crescere delle ore né dell'idratazione, e resta tra 180 e 400 | sì |
| 4 | Miscela: almeno 2 fonti indipendenti, di cui una tecnica o di un mulino, indicano la media pesata; la funzione, per 1000 coppie (W1, W2) casuali con seme fisso e obiettivo interno, dà grammi che sommano alla farina totale e media pesata entro 1 W dall'obiettivo dopo l'arrotondamento al grammo; con obiettivo esterno non estrapola e lo segnala; la variante con i pesi scambiati fallisce lo stesso controllo | sì |
| 5 | Coerenza con Q10 (P-001): per ogni programma oltre 48 h totali il minimo consigliato è ≥ 300 | sì |

## Ricerca

| Opzione | Versione (data rilascio) | Licenza | Pro | Contro |
|---|---|---|---|---|
| Solo l'avviso oltre 48 h (com'è oggi, Q10) | — | — | nessun componente nuovo | non risponde alla richiesta: nessun W sotto le 48 h, niente obiettivo per la miscela |
| Fasce per ore totali d'orologio (H1 come scritta) | — | — | semplice da spiegare | i mulini danno ore diverse a temperatura ambiente e in frigo per la stessa farina (Dallagiovanna: W 290 fino a 10 h o 24 h; W 390 fino a 16 h o 72 h): la somma semplice non regge |
| **Ore equivalenti per la farina**: ambiente + frigo/ρ, W = a + b·ln(ore), intervallo ± scarto delle fonti | — | — | una sola curva per i due casi, tre costanti stimate sulle fonti, nessuna dipendenza | le fonti discordano di ±25–30 W; la temperatura ambiente non entra |

H1 è corretta in parte: il W cresce con la durata, ma un'ora di frigo pesa circa
un terzo di un'ora a temperatura ambiente (ρ = 3 stimato; per il lievito, D5,
il rapporto è circa 9). Nessun mulino letto lega il W all'idratazione con dei
numeri: il minimo per le idratazioni alte (250 al 70%, 300 dall'80%) viene solo
da Petra 5078 (W 350–380, assorbimento fino all'85%, teglia) e dalle ricette
T3 e T4 del banco, ed è la parte più debole della regola.

Miscela: la media pesata sulle masse è indicata da una fonte tecnica (Sarkar,
Cereals Canada, corso IAOM 2023, diapositiva 58: «W, P and G values are linear
so they can be used for blending flours to meet a desired final
specifications», mentre stabilità farinografica e Falling Number non lo sono)
e da tre guide per panificatori con la stessa formula inversa. Due di esse
avvertono che è una stima: il valore vero si misura con l'alveografo. Non è
stato trovato uno studio che misuri l'additività del W su miscele. Il
disciplinare AVPN ammette dal 5 al 20% di farina forte per rinforzare la 00.

Fonti (consultate il 2026-12-03; «letta» = numeri verificati sulla pagina):

- Dallagiovanna, linea Far Pizza (letta, ricontrollata da me): https://www.dallagiovanna.it/farine-speciali-far-pizza
- Casillo Pizza Napoli e Pizza Sorrento, schede riportate da un rivenditore (lette; Sorrento ricontrollata da me): https://www.bevisrl.com/catalogo-prodotti/farina/farina-pizza-napoli-casillo , https://www.bevisrl.com/catalogo-prodotti/farina/farina-pizza-sorrento-casillo
- Molino Vigevano Costiera, scheda riportata da un rivenditore (letta): https://www.migliaccioforniture.it/prodotto/molino-vigevano-farina-costiera-10kg-per-medie-lievitazioni-w290-330/
- AVPN, disciplinare (letto): https://www.pizzanapoletana.org/images/file/Disciplinare_avpn.pdf ; versione 2022 nel banco di P-001 (righe A1, A2)
- Petra 5078, Molino Quaglia, da un rivenditore (letta): https://www.youdreamitaly.com/petra-molino-quaglia-molino-quaglia-petra-5078-farro-integrale-soia-e-crusca-tostati-125-kg-miscela-professionale-per-pizza-a-lunga-lievitazione-farina-per-pizza
- Pivetti Professional Pizza Azzurra (letta): https://www.molinipivetti.it/prodotto/professional-pizza-azzurra/ ; Nafavola 320 da un rivenditore (letta): https://www.foppa.com/it/FARINA-0-NAFAVOLA-320-10kg-PIVETTI/WMP43
- Pasini Viola W340, da un rivenditore (letta): https://www.giochidigusto.it/en/prodotto/viola-pizzeria-professional-flour-type-00-w340/
- A. Sarkar, Cereals Canada, corso IAOM 2023 (PDF, diapositive 58–62 lette da me con `pdftotext`): https://www.iaom.org/wp-content/uploads/00pcwsarkarsea23.pdf
- Valerio Valle, miscela di due farine (letta, ricontrollata da me): https://www.valeriovalle.it/miscelare-le-farine-se-miscelo-due-farine-come-faccio-a-sapere-che-indice-w-otterro/
- Pianeta Pane (letta): https://www.pianetapane.it/come-preparare-matematicamente-un-impasto-con-farine-di-forze-diverse/
- Albeg, caratterizzazione delle farine (letta; avvertenza: «più un'indicazione generale che un calcolo esatto»): https://albeg.altervista.org/caratterizzazione-delle-farine/
- Mulino Padano, il W (letta; il W vale per le farine 0 e 00, non per le integrali): https://www.mulinopadano.it/blog/approfondimenti/w-farina/
- Non usati perché visti solo nei riassunti del motore di ricerca: Polselli, Le 5 Stagioni, Molino Grassi (ricetta), scala Pasini da un forum, scheda Pivetti per fasce, Caputo (pagina ufficiale 403).

## Prototipo

Esecuzione: `prototipi/013-w-consigliato-miscela/run.sh`

Scritto ed eseguito da: agente principale; la ricerca da un sottoagente (sonnet), controllata a campione su quattro fonti.

Ambiente: Linux, Node 24.22.3, nessuna dipendenza. `fonti.csv`: fasce di taratura (colonna `uso`: `fit` entra nella stima, `controllo` solo nel punto 1). `banco-verifica.csv`: la lettura delle ore delle 7 righe di verifica; il W si legge da `banco.md`. `w.mjs`: le due funzioni. `verifica.mjs`: stima (minimi quadrati su a e b, ρ a griglia), arrotondamento delle costanti, i cinque punti.

Scelte fatte prima di leggere l'output della verifica: fasce con condizione non dichiarata (Pivetti, Pasini) fuori dalla stima e, nel punto 1, valutate sia come ambiente sia come frigo, entrambe da soddisfare (lettura più severa); AVPN attuale (W 220–380) e Petra 5078 (miscela con integrale) fuori dalla stima; semiampiezza = scarto quadratico medio della stima arrotondato per eccesso a 5; farina della miscela tra 150 e 2000 g.

## Risultati

```
taratura: 20 punti; a = 132.2, b = 73.4, rho = 3.0, scarto quadratico medio = 23.5 W
regola arrotondata: W = 132 + 73·ln(ambiente + frigo/3) ± 25; pavimento 250 (70%) → 300 (dall'80% di idratazione)
  esempio frigo 0 h + ambiente 6 h, 65%: W 238–288
  esempio frigo 0 h + ambiente 8 h, 65%: W 259–309
  esempio frigo 12 h + ambiente 6 h, 65%: W 275–325
  esempio frigo 24 h + ambiente 6 h, 65%: W 300–350
  esempio frigo 48 h + ambiente 6 h, 65%: W 333–383
  esempio frigo 72 h + ambiente 8 h, 65%: W 350–400
  esempio frigo 0 h + ambiente 24 h, 65%: W 339–389

Punto 1 — fasce delle fonti (in campione)
  DG1  amb           frigo    0 amb    3  fonte W 200–200  regola 187–237  distanza 0
  DG2  amb           frigo    0 amb  6.5  fonte W 250–250  regola 244–294  distanza 0
  DG3  amb           frigo    0 amb   10  fonte W 290–290  regola 275–325  distanza 0
  DG4  amb           frigo    0 amb   12  fonte W 340–340  regola 288–338  distanza 2  FUORI
  DG5  amb           frigo    0 amb   16  fonte W 390–390  regola 309–359  distanza 31  FUORI
  DG6  frigo         frigo    8 amb    0  fonte W 200–200  regola 180–230  distanza 0
  DG7  frigo         frigo   12 amb    0  fonte W 250–250  regola 208–258  distanza 0
  DG8  frigo         frigo   24 amb    0  fonte W 290–290  regola 259–309  distanza 0
  DG9  frigo         frigo   48 amb    0  fonte W 340–340  regola 309–359  distanza 0
  DG10 frigo         frigo   72 amb    0  fonte W 390–390  regola 339–389  distanza 1  FUORI
  CN1  amb           frigo    0 amb    7  fonte W 280–280  regola 249–299  distanza 0
  CN2  frigo         frigo   30 amb    0  fonte W 280–280  regola 275–325  distanza 0
  CS1  amb           frigo    0 amb   15  fonte W 340–340  regola 305–355  distanza 0
  CS2  frigo         frigo   72 amb    0  fonte W 340–340  regola 339–389  distanza 0
  MV1  amb           frigo    0 amb   10  fonte W 290–330  regola 275–325  distanza 0
  MV2  frigo         frigo   36 amb    0  fonte W 290–330  regola 288–338  distanza 0
  A2   amb           frigo    0 amb   24  fonte W 290–310  regola 339–389  distanza 29  FUORI
  R3   misto         frigo   48 amb    6  fonte W 330–400  regola 333–383  distanza 0
  T3   misto         frigo   48 amb  8.2  fonte W 360–400  regola 340–390  distanza 0
  T4   misto         frigo   44 amb  4.5  fonte W 300–380  regola 323–373  distanza 0
  AV1  amb           frigo    0 amb    7  fonte W 220–380  regola 249–299  distanza 0
  PE1  frigo         frigo   48 amb    0  fonte W 350–380  regola 309–359  distanza 0
  PV1  come ambiente frigo    0 amb   16  fonte W 270–290  regola 309–359  distanza 19  FUORI
  PV1  come frigo    frigo   16 amb    0  fonte W 270–290  regola 229–279  distanza 0
  PV2  come ambiente frigo    0 amb   49  fonte W 320–320  regola 350–400  distanza 30  FUORI
  PV2  come frigo    frigo   49 amb    0  fonte W 320–320  regola 311–361  distanza 0
  PA1  come ambiente frigo    0 amb   33  fonte W 330–350  regola 350–400  distanza 0
  PA1  come frigo    frigo   33 amb    0  fonte W 330–350  regola 282–332  distanza 0
  mulini e disciplinari con corrispondenza durata → W e condizione dichiarata: Dallagiovanna, Casillo, Molino Vigevano, AVPN, Petra (5)
  fasce fuori: 6 → punto 1: no

Punto 2 — verifica sul banco (righe mai usate per il W)
  A1  tonda  frigo  0 amb     8 idr 59.25  banco W 250–280  regola 259–309  distanza 0
  R1  tonda  frigo 24 amb    11 idr    65  banco W 300–300  regola 322–372  distanza 22
  R2  tonda  frigo 24 amb     9 idr    70  banco W 330–330  regola 314–364  distanza 0
  R4  tonda  frigo 20 amb     5 idr  60.6  banco W 220–280  regola 286–336  distanza 6
  R6  tonda  frigo 48 amb     3 idr    66  banco W 360–360  regola 322–372  distanza 0
  T1  teglia frigo 24 amb  3.83 idr    78  banco W 300–330  regola 287–337  distanza 0
  T6  teglia frigo 24 amb  6.25 idr    75  banco W 260–280  regola 301–351  distanza 21
  entro 20 W: 5/7 (71%), distanza massima 22 → punto 2: no

Punto 3 — griglia di 26280 programmi (frigo 0–72, ambiente 2–24, idratazione 55–90; il tipo non entra nella regola): cali 0, fuori da 180–400 0 → punto 3: sì
  programmi con il centro oltre la scala (W grezzo > 390): 4816 (18%)
Punto 5 — programmi oltre 48 h: minimo consigliato più basso 317, sotto 300 in 0 casi → punto 5: sì

Punto 4 — miscela, 1000 casi (seme 13, farina 150–2000 g, W 180–400): errati 0, scarto massimo 0.48 W; variante con i pesi scambiati: errati 936; obiettivo esterno, 1000 casi (ordine e farina casuali): estrapolazioni o mancate segnalazioni 0; due farine uguali, 100 casi: errati 0
  esempio: 600 g, W 240 e W 400, obiettivo 330 → {"g1":263,"g2":337,"w":329.8666666666667,"raggiunto":true}
  parte di calcolo del punto 4: sì (le fonti sono in ESITO.md)
```

Fonti del punto 4: una tecnica (IAOM) e tre guide indipendenti con la media pesata.

## Verdetto

- Verdetto prima della verifica: `parziale` — punti 3, 4, 5 sì; punto 1 no (6 fasce fuori: Dallagiovanna a 12 e 16 h ambiente e a 72 h frigo, AVPN 24 h, Pivetti lette come ambiente); punto 2 no (5 su 7 entro 20 W, serviva l'80%; massimo 22 W)
- Criterio reinterpretato: no. H1 come scritta (ore d'orologio sommate) è stata corretta dalla ricerca prima della stima: la regola usa ore equivalenti con il frigo diviso per 3; i punti del criterio non dipendono dalla forma della regola
- Punti falliti: 1 e 2 → voce Q29 (taratura sugli impasti dell'utente) e domanda U13 (rischio da accettare); nessun rischio è accettato finché l'utente non risponde
- Portata: limitata: la prova dice che cosa scrivono i mulini sulle schede (la durata che una farina regge), non quale farina serve in casa: nessun impasto fatto; il minimo per le idratazioni alte non agisce su nessuna riga con dati; temperatura ambiente e tipo di pizza non entrano; 10 punti su 20 della stima sono di un solo mulino; la verifica ha 7 ricette, alcune viste prima di scrivere la regola. Per la miscela è provata l'aritmetica, non l'additività del W su miscele reali (una fonte tecnica, nessuna misura), e solo per farine 0 e 00. Voce Q29
- Verdetto: `parziale` — la regola del W riproduce le fonti solo entro ±25–30 W e sul banco manca la soglia per una ricetta (R1 a 22 W, T6 a 21 W, con la regola più prudente delle ricette); miscela, monotonia e coerenza con Q10 reggono

## Verifica indipendente

Fatta perché l'esito ritocca P4 e l'esito di Q10 (facoltativa per una voce B).

- Revisore: sottoagente nuovo, stesso modello della sessione (claude-fable-5-2); ha ricevuto ESITO fino a «Risultati» con la colonna esito vuota, codice, dati, output
- Verdetto del revisore: `parziale`, punti 1 e 2 no, 3–5 sì — concorde
- Difetti di conteggio (numero sbagliato, script che controlla meno di quanto dichiara) e cosa è stato corretto:
  - il conteggio delle fonti del punto 1 dava 7 contando due blog di ricette: corretto, i mulini e disciplinari con condizione dichiarata sono 5 (tre letti da schede di rivenditori); l'esito non cambia;
  - punto 4: l'obiettivo esterno era provato solo con W1 < W2 e 500 g, e il caso W1 = W2 mai: aggiunti ordine e farina casuali e 100 casi di farine uguali, 0 errati;
  - punto 3: «resta tra 180 e 400» è garantito dal limite nel codice e non può fallire; la regola non ha un parametro per il tipo, quindi «due tipi» non è una prova; nel 18% della griglia il W grezzo supera 390 e l'intervallo è fermo a 350–400. Annotato, non corretto: il punto vale per la monotonia;
  - punto 2 sul filo nei due sensi: con semiampiezza 30 passerebbe (7 su 7), con 23,5 non arrotondata peggiorerebbe; la semiampiezza resta 25, fissata prima di leggere la verifica;
  - letture: R3 («W 330 + W 400», miscela a proporzione ignota) e T3 («W ≥ 360») entrano nella stima come intervalli 330–400 e 360–400, con l'estremo alto scelto da me; nessuna lettura cambia l'esito di un punto;
  - il criterio non è databile: la cartella è nata e finita nella stessa iterazione, senza commit intermedio.
- Difetti di portata (caso non provato, controllo che non può fallire, dati o casi di taratura usati come verifica, esaminatore cambiato): scritti nella riga «Portata», voce Q29; in più il punto 1 è in campione (20 fasce su 25 sono quelle della stima) e il punto 5 è in parte circolare (le ricette di Q10 sono nella stima). Misura non ripetuta: servono impasti reali

## Impatto sulla specifica

- §0: punto 4 (incremento I3), provvisorio fino a U12
- §1: P4, ingressi facoltativi della miscela, provvisorio fino a U12
- §4: ingresso facoltativo (W delle due farine), uscite (W consigliato, grammi della miscela)
- §6: nuova parte «Forza della farina (W) e miscela»
- §8: W nel piano, sezione «Ho due farine»
- §10: D19 W consigliato dalle ore equivalenti per la farina; D20 miscela con la media pesata
- §12: P/L, proteine, farine integrali e miscele di tre o più farine fuori ambito

## Nuove questioni

- Q29: tarare il W consigliato sugli impasti dell'utente (fonti discordi, minimo per l'idratazione, temperatura ambiente)
- U12: confermare scopo e P4 di I3; U13: accettare il rischio della regola `parziale`
