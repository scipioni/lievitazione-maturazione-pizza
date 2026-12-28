# P-020 — Temperatura al cuore e doppio conteggio (tonda)

- **Data**: 2026-12-27
- **Tipo**: ricerca | prototipo
- **Voce di backlog / sezione della specifica**: Q40 / §0 punto 6 (I5), §6, D4, D5, D25; Q4

## Domanda

Il simulatore può calcolare la temperatura al cuore dell'impasto da peso, forma
e temperature, e quella temperatura deve entrare nel conto del lievito (t_eq),
o la fonte primaria la contiene già?

## Ipotesi e criterio di successo

- Ipotesi (H1): il cuore si calcola con conduzione e scambio con l'aria, si
  **mostra** a parte e **non** entra nel t_eq: volume e «pronto» restano sulle
  temperature nominali (D5).
- Alternativa (H2): t_eq = media di r(T) sul volume, integrata nel tempo.
- Notazione: K = esponente della dose, λ = conducibilità termica.
- Modello termico: cilindro in 2D (codice di P-019), 1100 kg/m³, 2800 J/kg·K, λ
  0,33 W/m·K, scambio h su tutte le facce, contenitore come massa aggiunta se la
  fonte lo descrive; niente calore di fermentazione né evaporazione.
- Dati del punto 1: serie pubblicate di temperatura **misurata** al centro di
  impasti di frumento, messi in frigo o tolti dal frigo, con massa,
  dimensioni (o forma dichiarata, fissata prima di leggere le temperature),
  temperatura iniziale e dell'aria; almeno 3 letture dopo l'inizio lontane più di 3 °C
  dall'aria. Si usano tutte le ammesse; le escluse si elencano.
- Taratura: solo h, uno per il frigo e uno per l'aria ferma, tra 3 e 25 W/m²·K,
  sulla fonte con più serie di ciascuna condizione; verifica sulle altre. Se h
  tocca un estremo la taratura non vale.
- Dati del punto 2: le 21 righe De Santis (12 solo ambiente, 9 con frigo). H1 e
  H2 stimano C e K con la stessa regola (minimi quadrati sui logaritmi) sulle 12
  e predicono le 9. Le 9 sono già viste per H1 (P-003, r(T) scelta quando erano
  visibili): non sono una nuova conferma.
- Varianti di H2 (ingressi non detti da De Santis): massa 1, 2 e 5 kg alta 8 e 12 cm;
  staglio in panielli da 250 g alti 4 cm dopo 30 min (solo ambiente) o all'uscita
  dal frigo, come dice la fonte; impasto a 22, 24, 26 °C; h tarato al punto
  1, oppure 5, 10 e 15 dove il punto 1 non lo dà.
- Casi ed esaminatore: uno script unico per H1 e H2.
- Ripetizioni: una; il ricampionamento usa un generatore a seme fisso.
- Garanzie sul banco: `velocita`, K, C e `calcola` di `app/modello.js`.
- Noto prima: P-003 (H1 sulle 9 righe: massimo 12,6%); P-019 (con parametri
  assunti il 2× si sposta da −11,6 a +2,2 h).
- Revisione del criterio: fatta il 2026-12-27 da un sottoagente nuovo (modello
  della sessione), prima di eseguire: 9 difetti, tutti accolti. I principali: il
  punto 2 non distingueva H1 da H2 (ora la prova di riconoscibilità), verdetti
  sovrapposti, soglia sotto l'arrotondamento delle dosi, C e K di H1 e H2 con
  regole diverse, frigo e aria mescolati al punto 1, controlli che non potevano
  fallire, punto 3 dentro il verdetto.
- Prova del criterio: controlli nella tabella.

| Punto | Soglia | Esito |
|---|---|---|
| 1 | cuore: per il frigo e per l'aria separatamente, scarto massimo ≤ 3 °C (esclusa la lettura iniziale) in almeno il 75% delle serie di verifica, con almeno una fonte di verifica ciascuno. 3 °C: a 20 °C cambia r(T) di circa un quarto, come la tolleranza sulla dose. Controllo: un corpo a temperatura uniforme con lo stesso h; se passa anche lui, basta quello e il 2D non è provato | no: nessuna serie ammessa, in frigo o in aria |
| 2 | De Santis: vince chi ha l'errore quadratico medio dei logaritmi più basso sulle 9 righe in almeno il 95% di 1000 ricampionamenti delle dosi entro ±0,005. Per ogni variante, prima, la prova di riconoscibilità: da dosi finte generate con H1 e con H2, arrotondate a 0,01, l'esaminatore deve ritrovare l'origine in entrambi i casi; se no la variante è «non distinguibile». Una H2 oltre ±10% sulle righe ambiente è esclusa e contata. Sì se H1 vince nella maggioranza delle varianti distinguibili e H2 in nessuna | sì: H1 vince in 74 varianti distinguibili su 74, H2 in nessuna (81 escluse) |

Punto 3, solo riportato: con la dose di `calcola`, di quanto cambia l'ora del 2×
tra H1 e H2 (ognuna con C e K suoi) sulla griglia di P-019 con dose 0,03–0,4%; la soglia
di 1 h è presa in prestito da CS9. Dice dove la scelta conta, non chi ha ragione.

Verdetto, vale la prima riga che si applica: `smentita` se H2 vince in tutte le
varianti distinguibili, e queste sono almeno metà; `non concluso` se il punto 1 non
ha dati di verifica in nessuna condizione, o se le varianti distinguibili sono
meno di metà o discordi; `confermata` con 1 e 2 sì; `parziale` negli altri casi.
Se le due non si distinguono, D5 resta per semplicità, non perché provata. Il
punto 1 autorizza solo a mostrare il cuore. `smentita` vorrebbe dire «H2 preferita
su De Santis», da provare con temperatura e volume misurati.

## Ricerca

Dati e fonti in `ricerca.md` e `serie.csv` (consultati il 2026-12-27, raccolti da
un sottoagente): 4 serie di raffreddamento da 3 fonti, tutte pagnotte, nessuna
di riscaldamento e nessuna di panielli da pizza. Nessuna dà le dimensioni
dell'impasto: nessuna è ammessa. Una pista non leggibile (403): pizzamaking.com
49832, paniello da 285 g con sonda.

## Prototipo

Esecuzione: `prototipi/020-temperatura-cuore/run.sh` (circa 5 minuti; uscita intera in `output.txt`)

Scritto ed eseguito da: agente principale; `desantis.mjs` prima di vedere i dati,
`serie.mjs` dopo (la parte «esplorazione» non decide nessun punto).

Ambiente: Linux, Node v24.22.3, nessuna dipendenza; costanti da `app/modello.js`.

## Risultati

```
punto 1  serie ammesse 0 su 4 (mancano le dimensioni a tutte; massa a 2, aria a 1); in aria 0
esplorazione, h che segue meglio (forma e aria assunte), scarto massimo dalle letture
         650 g   2D h 5,5…8,5, max 1,5…2,5 °C   corpo uniforme h 3,5…4,5, max 1,4…1,7 °C
         750 g   2D h 4,5…6,5, max 1,3…1,8 °C   corpo uniforme h 3,0…4,0, max 1,4…2,3 °C
punto 2  H1: K 1,162; ambiente max 12,2%; frigo rms 0,066, max 12,6%
         H2, 162 varianti: K 1,197…1,336; frigo rms 0,088…0,403, max 13,9…70,9%
         varianti {"esclusa":81,"vince H1":74,"non distinguibile":7}
         anche tra le 81 escluse H1 vince in tutte (100% dei ricampionamenti); 74 riconoscibili
punto 3  2x di H2 meno H1 (min / mediana / max, h): 1 kg -2,6 / 0,6 / 2,9; 2 kg -3,9 / 0,3 / 2,8
         entro 1 h 1111/1890
```

## Verdetto

- Verdetto prima della verifica: `non concluso`: il punto 1 non ha dati di
  verifica in nessuna condizione; il punto 2 è sì
- Criterio reinterpretato: no. Non dice se le varianti escluse contano nel
  denominatore delle distinguibili (74/162 o 74/81): il verdetto è lo stesso
- Punti falliti: 1 → Q40 rinviata alla taratura che l'utente ha rimandato
  (rischio accettato del 2026-12-26, che nomina già Q40)
- Portata: limitata: solo dosi, nessun volume né temperatura misurati. De Santis è
  probabilmente a sua volta una formula sulle temperature nominali (P-002, U8):
  allora il punto 2 dice solo che H1 ne imita la forma. Il doppio conteggio
  fisico non è dimostrato
- Verdetto: `non concluso` — la temperatura al cuore non si può verificare con le
  serie pubblicate; sulla fonte primaria il conto nominale va meglio di quello
  con il calore

Scelta provvisoria (D26): t_eq, volume e «pronto» sulle **temperature nominali**.
Il motivo che regge è la coerenza: C e K sono tarati su ore e gradi nominali, e
mettere la temperatura vera senza ritarare è sbagliato. Il cuore si mostra a parte
come **fascia non tarata**, con il cilindro 2D (h 4,5–8,5 W/m²·K in frigo,
dall'esplorazione su due pagnotte; 6–12 in aria ferma, valore di seconda mano), e
non decide «pronto» né avvisi.

## Verifica indipendente

- Revisore: sottoagente nuovo, modello della sessione (claude-opus-5-6); ha
  ricevuto ESITO fino a «Risultati» con la colonna esito vuota, codice, output
- Verdetto del revisore: `non concluso` — concorde, stessi esiti dei punti
- Difetti di conteggio, nessuno cambia un esito e il codice resta com'era:
  esclusione oltre il 10% applicata a H2 ma non a H1, che arriva al 12,2% (H1
  vince anche nelle 81 escluse); i 30 min di puntata di De Santis stanno dentro
  le ore e non prima (aggiunti: H1 151, pari 11, H2 0, margine più sottile);
  `serie.mjs` cerca un h per ciascun modello invece dello stesso (solo esplorazione)
- Difetti di portata: nella riga «Portata». Con r(T) libera per entrambe H1
  resta avanti, di meno (0,051 contro 0,067–0,102). Il ricampionamento misura solo
  l'arrotondamento, non la fiducia in H1
- Cambiato dopo la verifica: volevo mostrare il cuore con un corpo a temperatura
  uniforme, che segue altrettanto bene le due curve. Il revisore mostra che
  approssima la media e non il centro (1 kg in aria dopo 1 h, h 12: 14,1 contro 6,6
  °C) e sbaglia verso l'ottimismo: si usa il 2D

## Impatto sulla specifica

- §0 punto 6, §6: temperature nominali nel conto, cuore a parte come fascia
- §10: D26
- Foglio di P-019: altezza e diametro dell'impasto, che mancano a ogni serie

## Nuove questioni

- Nessuna voce nuova. Per chiudere Q40 servono una serie con sonda in frigo e una
  in aria, con massa, dimensioni e aria misurate, e il volume (con Q43)
