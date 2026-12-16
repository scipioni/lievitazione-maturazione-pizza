# P-017 — Regola di puntata e pieghe per tipo e idratazione

- **Data**: 2026-12-15
- **Tipo**: ricerca e prototipo
- **Voce di backlog / sezione della specifica**: Q32 (incremento I4; §7; D8, D22)

## Domanda

Una regola che, data l'idratazione, propone durata della puntata prima del
frigo, numero di serie di pieghe e intervallo tra le serie è confermata da
fonti autorevoli (scuole, manuali e libri tecnici, disciplinari, pizzaioli
professionisti nelle loro pubblicazioni) non usate per scriverla, e la guida
di P-016 la può seguire con tutte le ore di frigo dello slider?

## Ipotesi e criterio di successo

- Ipotesi: H2 di P-014 in forma di regola. Le fonti concordano su puntate
  brevi prima del frigo (0,5–3 h) e su più serie di pieghe al crescere
  dell'idratazione; la regola scritta qui sotto dai dati di
  taratura le descrive.
- **Regola** (scritta prima della ricerca nuova, dai dati di taratura; il
  valore proposto è quello che la guida mette di partenza, l'intervallo è ciò
  che la regola ammette):

  ```text
  Fascia  Idratazione    Puntata (h)        Serie di pieghe    Intervallo (min)
                         proposta [ammessa] proposta [ammessa] proposto [ammesso]
  F1      sotto 62%      0,5 [0,5–1]        1 [0–2]            15 [15–45]
  F2      62–69%         1 [0,5–2]          2 [1–3]            20 [15–45]
  F3      70–77%         1,5 [1–2,5]        3 [2–4]            20 [15–40]
  F4      78% e oltre    2 [1–3]            4 [3–6]            20 [10–30]
  ```

  La prima serie cade un intervallo dopo la fine dell'impasto, l'ultima
  prima dell'ingresso in frigo (n·i < puntata, come in P-016). Con poco
  frigo (F − puntata < 1 h) la puntata scende a F − 1 arrotondata per
  difetto alla mezz'ora e le serie a quelle che ci stanno; sotto 0,5 h la
  guida non propone la puntata.
- Dati di taratura: le fonti di P-014 (`prototipi/014-puntata-pieghe/ricerca.md`,
  sezioni 1 e 2: mulini Dallagiovanna, Rachello, Vigevano, Grassi; PizzaDose,
  Cookist, Galbani, Domson, PizzaBlab, Simply H&K; ricette delle righe 1–26)
  e ciò che dice già §7 della specifica. La regola è scritta da queste.
- Dati di verifica: dati raccolti in questa iterazione da fonti
  **autorevoli** e **nuove**. Nuova: nessun dominio o autore già in
  `ricerca.md` di P-014, e non una pagina che riprende una ricetta o uno
  schema di quelle fonti. Autorevole, con il tipo scritto in `dati.csv`:
  `scuola` (scuola o associazione di pizzaioli, corsi, dispense),
  `manuale` (manuale o libro tecnico, anche estratti dell'editore o di
  Google Libri), `disciplinare`, `rivista` (testata di settore),
  `professionista` (pizzaiolo professionista in una pubblicazione propria o
  intervistato da una testata di settore). Almeno metà dei dati da
  `scuola`, `manuale` o `disciplinare`.
  Un **dato** è una procedura con idratazione dichiarata, una puntata
  seguita dal frigo (o una regola della fonte detta esplicitamente per la
  puntata prima del frigo), e almeno due fra: durata della puntata, numero
  di serie di pieghe, intervallo tra le serie. Puntata = dalla fine
  dell'impasto all'ingresso in frigo, palline comprese se si fanno prima
  del frigo; l'autolisi prima dell'impasto non conta. Al più 2 dati per
  fonte, i primi due nell'ordine della pagina. «Fino al raddoppio» o
  «finché è liscio» non è una durata.
- Trascrizione: il sottoagente di ricerca non conosce la regola né
  l'ipotesi; scrive in `dati.csv` URL, tipo della fonte, la citazione alla
  lettera e i valori come intervalli (minimo e massimo; un valore solo ha
  minimo = massimo). Dove la fonte non distingue «serie» da «pieghe» (per
  esempio «3 pieghe»), scrive entrambe le letture (3 serie, oppure 1 serie
  di 3 pieghe). Fascia, centro e giudizio li calcola `verifica.mjs`.
- Casi ed esaminatore: un solo esaminatore, lo script `verifica.mjs`,
  scritto e provato su dati finti prima di leggere i dati di verifica.
- Congelamento: l'impronta sha256 di questo file fino alla tabella dei punti
  compresa è in `criterio.sha256`, scritta prima di lanciare la ricerca;
  `run.sh` la ricontrolla.
- Ripetizioni: una, misura deterministica.
- Garanzie sul banco: `passi` di P-016 (la funzione della guida), che il
  prodotto non ha ancora; il modello `app/modello.js` per gli eventi.
- Revisione del criterio: non obbligatoria (voce B, Imp. 2, non conta per un
  traguardo), fatta perché il criterio ha un esaminatore. Sottoagente nuovo
  (Opus 5.5), 11 difetti, tutti corretti prima della ricerca: (1) il
  controllo «nessuna piega» non poteva fallire → confronto con una regola
  piatta; (2) lo scambio delle fasce non scopre intervalli larghi →
  specificità per fascia; (3) il centro di un intervallo della fonte
  favoriva il successo → tutto l'intervallo deve stare dentro; (4) la
  trascrizione poteva piegare i dati → citazione alla lettera, entrambe le
  letture di «pieghe», fascia calcolata dallo script, fasce semiaperte;
  (5) punto 5 indecidibile e superabile con le fonti di taratura →
  affermazioni elencate, fonti nuove, una con misure, una smentita fa
  fallire; (6) campione piccolo → 12 dati da 8 fonti, 4 in F2 e in F4, un
  voto per fonte; (7) punto 4 tautologico → controllo del banco con
  variante guasta, casi ridotti contati a parte; (8) regola non congelata →
  impronta; (9) «autorevole» troppo largo → tipo e metà da scuole, manuali,
  disciplinari; (10) la tendenza non era misurata → correlazione di rango;
  (11) «dato» non definito → definizione della puntata.
- Prova del criterio: non richiesta (non viene da una condizione di
  successo).

Fasce semiaperte: F1 [0, 62), F2 [62, 70), F3 [70, 78), F4 [78, ∞);
un'idratazione data come intervallo va nella fascia del centro, e se
minimo e massimo cadono in fasce diverse il dato deve stare dentro entrambe.
Un dato è **dentro** una regola se, per ogni grandezza che dichiara, tutto
il suo intervallo sta nell'intervallo ammesso; con due letture di «pieghe»
deve stare dentro con entrambe. **Voto per fonte**: ogni fonte pesa 1, divisa
fra i suoi dati.

| Punto | Soglia | Esito |
|---|---|---|
| 1 | Verifica: almeno 12 dati da almeno 8 fonti nuove, almeno 4 dati in F2 e almeno 4 in F4 (le idratazioni predefinite di tonda e teglia, 65% e 80%), almeno metà dei dati da scuola, manuale o disciplinare | no |
| 2 | Con il voto per fonte, almeno il 75% dentro la regola; in F2 e in F4 prese da sole almeno 2/3 | no |
| 3 | La regola distingue: (a) la regola piatta (gli intervalli ammessi di F2 per tutte le fasce) mette dentro almeno 25 punti percentuali in meno della regola; (b) per ogni fascia con dati, al più il 50% dei dati delle altre fasce sta dentro la sua riga; (c) correlazione di rango (Spearman) fra idratazione (centro) e serie di pieghe (centro) maggiore di 0,3 | no |
| 4 | Controllo del banco: per idratazione da 40% a 120% (passo 1%), tonda e teglia, ore di frigo da 0 a 72 (passo 0,5 h), ambiente dal predefinito del tipo, `passi` di P-016 accetta la puntata della regola con la riduzione per poco frigo (nessun errore, pieghe prima del frigo, almeno 1 h di frigo) e non c'è puntata solo con F < 1,5 h; i casi non ridotti hanno i valori proposti negli intervalli ammessi; i casi ridotti si contano a parte. La variante guasta «arrotondamento per eccesso» deve far fallire il controllo | no |
| 5 | Affermazioni della guida (`testi.mjs` di P-016): C1 nella puntata la maglia glutinica si distende e l'impasto diventa più liscio ed estensibile; C2 nella puntata il lievito comincia a fare gas; C3 le pieghe rinforzano la maglia glutinica senza impastare di nuovo; C4 con le pieghe l'impasto trattiene meglio il gas; C5 con le pieghe l'alveolatura è più regolare. Ognuna è sostenuta da citazioni alla lettera di almeno 2 editori diversi e nuovi (non in P-014), di cui almeno uno con misure (reologia, analisi della mollica, volume); nessuna è smentita da una fonte con misure. Un testo da correggere fa fallire il punto e apre una voce Q | no |

Confermata se 1–5 valgono; smentita se vale 1 e il punto 2 è sotto il 50%;
parziale se vale 1 ma non tutti gli altri (ogni punto fallito diventa una
voce Q o un rischio da accettare); non concluso se il punto 1 fallisce.

## Ricerca

Due ricerche delegate a sottoagenti `general-purpose` (intermedio, `sonnet`),
lanciate dopo il congelamento del criterio; il primo non conosceva né la
regola né l'ipotesi.

- Dati (`dati.csv`, scartate e motivi in `ricerca.md`): 6 dati da 5 fonti,
  tutte `professionista` o `rivista`; nessuna scuola, manuale o
  disciplinare con i numeri (le scuole trovate non li pubblicano, i PDF non
  si leggevano, Google Libri ha risposto 429; il disciplinare della pala
  romana è di un'associazione già in P-014). Fonti: Sociani su Fatti
  Nostri, Scatti di Gusto (Alfe), Richer (estratto di *The Joy of Pizza* su
  Ooni, 2 dati), Janjigian (Wordloaf), Leo (The Perfect Loaf); consultate il
  2026-12-15.
- Effetti (`effetti.md`): nessuno studio con misure prova direttamente le
  pieghe su pane o pizza. Le misure trovate sono su analoghi: laminazione
  con ripiegatura (Albasir), riposo e fermentazione in reometria (Alpers,
  Timmermans: editore MDPI, già in P-014, quindi non nuovi per il criterio;
  Meerts, KU Leuven). Manuali senza misure: Hamelman (Wiley), NIFTEM, tesi
  UMN da Pyler.
- Controllo a campione mio: Sociani e Leo riaperti, citazioni e valori come
  in `dati.csv`; Hamelman, estratto Wiley scaricato e convertito: le due
  frasi citate ci sono alla lettera.

## Prototipo

Esecuzione: `prototipi/017-regola-pieghe/run.sh` (Node 24, nessuna
dipendenza; importa `app/modello.js` e `passi` di P-016). Output in
`output.txt`. Scritto ed eseguito da: agente principale.

- `regola.mjs`: la regola della tabella e la riduzione per poco frigo.
- `verifica.mjs`: esaminatore dei punti 1–3; `finti.mjs`: prova a secco su
  dati finti, fatta prima dei dati veri.
- `banco.mjs`: punto 4 su 23 490 casi (tonda e teglia, 40–120%, frigo 0–72 h
  a passi di 0,5 h) e la variante «eccesso»; fuori criterio, lo stesso a
  passi di 0,1 h.
- `run.sh` ricontrolla l'impronta del criterio.

Forma del criterio: dopo l'esecuzione la tabella della regola è diventata
un blocco di testo, perché lo script di controllo legge come criterio la
prima tabella della sezione; valori identici. Il testo congelato è in
`criterio-congelato.md` (impronta uguale a `criterio.sha256`); `run.sh` ne
ricontrolla l'impronta e mostra la differenza con questo file.

Correzioni dell'esaminatore dopo la prima lettura dei dati veri, entrambe
più severe e dichiarate: la fonte è la pagina (URL), non il testo del nome
(Richer contava come due fonti); un minimo senza massimo («dopo 2 ore»)
vale [min, ∞) invece di [min, min]. Il punto 1 fallisce con e senza.

## Risultati

Impronta del criterio, uguale a quella scritta prima della ricerca:

```
atteso e58c82c7735a7f29d67d882fc2cd6938ff877811ce4b0801dc57a37a0d5cf6a4
reale  e58c82c7735a7f29d67d882fc2cd6938ff877811ce4b0801dc57a37a0d5cf6a4
```

Prova a secco (prima dei dati veri): i dati generati dalla regola
falliscono il punto 3, per la specificità di F3 (0,6 dei dati delle altre
fasce sta nella sua riga: F2 e F3 si sovrappongono quasi del tutto, come
aveva previsto la revisione):

```
A (dalla regola) p1 true p2 true 1.00 p3 false piatta 0.67 rho 0.96
B (piatti) p1 true p2 true 0.83 p3 false piatta 1.00 rho NaN
C (serie doppie) p1 true p2 false 0.08 p3 false piatta 0.17 rho 0.96
```

Punti 1–3:

```
D01  F3 idr 75 p 1 serie 2 alt 1 int 30         professionista FUORI  Sociani (pala)
D02  F4 idr 80 p - serie 3-4 alt 1 int 10-15    rivista        FUORI  Scatti di Gusto (teglia)
D03  F2 idr 68 p 2-∞ serie - int 30             professionista FUORI  Richer
D04  F3 idr 76 p 2-∞ serie - int 30             professionista FUORI  Richer (forno di casa)
D05  F2 idr 67 p 3 serie 3 int -                professionista FUORI  Janjigian (lievito madre)
D06  F2 idr 69 p 2.5 serie 3-4 int 30           professionista FUORI  Leo (lievito madre)
punto 1 {"dati":6,"fonti":5,"F1":0,"F2":3,"F3":2,"F4":1,"autorevoli":0,"ok":false}
punto 2 {"quota":0,"F2":0,"F4":0,"ok":false}
punto 3 {"regola":0,"piatta":0.2,"scarto":-0.2,"specificita":{"F1":"senza dati","F2":0.4,"F3":0.286,"F4":0.5},"rho":-0.738,"nSerie":4,"ok":false}
```

Punto 4:

```
regola   {"casi":23490,"conPuntata":23004,"ridotti":306,"senzaPuntata":486,"errori":0,"senzaSbagliata":0,"fuoriAmmessi":0,"ok":true}
eccesso  {"casi":23490,"conPuntata":23004,"ridotti":306,"senzaPuntata":486,"errori":0,"senzaSbagliata":0,"fuoriAmmessi":0,"ok":true}
punto 4 no
fuori criterio, passo 0,1 h: regola {"casi":116802,...,"errori":0,"ok":true}
fuori criterio, passo 0,1 h: eccesso {"casi":116802,...,"errori":1872,"ok":false}
```

Punto 5, dal quadro di `effetti.md`:

```
C1 puntata: maglia distesa, più liscio ed estensibile   misure nuove: Meerts (KU Leuven) SFUMA: l'impasto
                                                       fermentato ha estensibilità ridotta; a favore solo MDPI (non nuovo)
C2 il lievito comincia a fare gas                       Hamelman (manuale, senza misure); misure: Timmermans (MDPI),
                                                       Limongi 2012 (citazione non verificata)
C3 le pieghe rinforzano senza impastare di nuovo        Hamelman, NIFTEM (senza misure); misure solo per analogo MDPI
C4 con le pieghe trattiene meglio il gas                UMN/Pyler, NIFTEM (senza misure); Hamelman: piegare degasa
C5 alveolatura più regolare                             nessuna misura; l'unica mollica misurata (Albasir, MDPI):
                                                       più glutine, celle meno fini
```

## Verdetto

- Verdetto prima della verifica: —
- Criterio reinterpretato: no.
- Punti: 1 no (6 dati da 5 fonti contro 12 da 8, nessuno da scuola o
  manuale); 2 e 3 non valutabili (fuori dal campione minimo: 0 dati su 6
  dentro la regola, solo indicativo); 4 no (la regola funziona sui 23 490
  casi, ma la variante guasta non si vede a passi di 0,5 h: il controllo
  scelto nel criterio non poteva fallire; a passi di 0,1 h, fuori criterio,
  la variante fallisce come deve); 5 no (nessuna affermazione con misure
  nuove a favore; C1 sfumata da una misura).
- Difetti del criterio trovati prima dei dati veri e lasciati com'erano: la
  regola ha F2 e F3 sovrapposte (il punto 3b fallisce anche sui dati della
  regola); la variante del punto 4 non si vede con la griglia scelta.
- Portata: limitata. La ricerca è sul web: libri e dispense di scuola non si
  leggono senza accesso (secondo approccio a Q32, dopo i mulini di P-014).
  I 6 dati, pur sotto la soglia, vanno tutti nella stessa direzione: a
  67–76% puntate di 1–3 h (2–3 h in 4 su 6) e 2–4 serie ogni 30 min, più
  lunghe di quanto propone la regola in F2; 2 su 6 sono con lievito madre.
- Verdetto: `non concluso` — le fonti autorevoli che pubblicano numeri su
  puntata e pieghe prima del frigo non bastano per una verifica.

## Verifica indipendente

Non richiesta: voce con Imp. 2, verdetto `non concluso`, nessuna D rivista,
nessuna voce A aperta.

## Impatto sulla specifica

- §7: la regola di P-017 come proposta di partenza della guida, modificabile
  dall'utente, **[da verificare]** (Q32 rinviata all'impasto reale e alla
  pratica dell'utente, U20); indicazione dei 6 dati (puntate più lunghe).
- §8: le spiegazioni della guida dicono solo ciò che le fonti sostengono
  (Q38): le pieghe danno forza all'impasto (manuali); estensibilità e
  alveolatura più regolare non sono sostenute.
- §11: riga di I4 aggiornata.

## Nuove questioni

- Q38 (C): testi della guida (`testi.mjs` di P-016) da correggere prima
  della change della guida. Proposta: puntata «il lievito comincia a
  lavorare e l'impasto riposa prima del frigo»; pieghe «danno forza
  all'impasto senza impastarlo di nuovo»; tolti «più estensibile» e
  «alveolatura più regolare».
- U20: quale puntata e quante pieghe fa l'utente, da usare come proposta di
  partenza della guida al posto della regola.
