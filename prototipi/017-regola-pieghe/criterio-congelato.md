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

  | Fascia | Idratazione | Puntata (h) proposta [ammessa] | Serie di pieghe proposta [ammessa] | Intervallo (min) proposto [ammesso] |
  |---|---|---|---|---|
  | F1 | sotto 62% | 0,5 [0,5–1] | 1 [0–2] | 15 [15–45] |
  | F2 | 62–69% | 1 [0,5–2] | 2 [1–3] | 20 [15–45] |
  | F3 | 70–77% | 1,5 [1–2,5] | 3 [2–4] | 20 [15–40] |
  | F4 | 78% e oltre | 2 [1–3] | 4 [3–6] | 20 [10–30] |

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
| 1 | Verifica: almeno 12 dati da almeno 8 fonti nuove, almeno 4 dati in F2 e almeno 4 in F4 (le idratazioni predefinite di tonda e teglia, 65% e 80%), almeno metà dei dati da scuola, manuale o disciplinare | |
| 2 | Con il voto per fonte, almeno il 75% dentro la regola; in F2 e in F4 prese da sole almeno 2/3 | |
| 3 | La regola distingue: (a) la regola piatta (gli intervalli ammessi di F2 per tutte le fasce) mette dentro almeno 25 punti percentuali in meno della regola; (b) per ogni fascia con dati, al più il 50% dei dati delle altre fasce sta dentro la sua riga; (c) correlazione di rango (Spearman) fra idratazione (centro) e serie di pieghe (centro) maggiore di 0,3 | |
| 4 | Controllo del banco: per idratazione da 40% a 120% (passo 1%), tonda e teglia, ore di frigo da 0 a 72 (passo 0,5 h), ambiente dal predefinito del tipo, `passi` di P-016 accetta la puntata della regola con la riduzione per poco frigo (nessun errore, pieghe prima del frigo, almeno 1 h di frigo) e non c'è puntata solo con F < 1,5 h; i casi non ridotti hanno i valori proposti negli intervalli ammessi; i casi ridotti si contano a parte. La variante guasta «arrotondamento per eccesso» deve far fallire il controllo | |
| 5 | Affermazioni della guida (`testi.mjs` di P-016): C1 nella puntata la maglia glutinica si distende e l'impasto diventa più liscio ed estensibile; C2 nella puntata il lievito comincia a fare gas; C3 le pieghe rinforzano la maglia glutinica senza impastare di nuovo; C4 con le pieghe l'impasto trattiene meglio il gas; C5 con le pieghe l'alveolatura è più regolare. Ognuna è sostenuta da citazioni alla lettera di almeno 2 editori diversi e nuovi (non in P-014), di cui almeno uno con misure (reologia, analisi della mollica, volume); nessuna è smentita da una fonte con misure. Un testo da correggere fa fallire il punto e apre una voce Q | |

Confermata se 1–5 valgono; smentita se vale 1 e il punto 2 è sotto il 50%;
parziale se vale 1 ma non tutti gli altri (ogni punto fallito diventa una
voce Q o un rischio da accettare); non concluso se il punto 1 fallisce.
