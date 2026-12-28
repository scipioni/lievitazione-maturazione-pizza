# P-020: temperatura al cuore dell'impasto, dati pubblicati

Consultazione di tutte le fonti: 2026-12-27. Temperature in °C (convertite da °F dove serve). Dati in `serie.csv`.

## Esito

- 4 serie di **raffreddamento**, 0 serie di **riscaldamento** (tolti dal frigo o portati a temperatura più alta): non ne ho trovata nessuna con almeno 3 letture.
- Nessuna serie dichiara altezza, diametro o dimensioni. Solo 2 su 4 dichiarano la massa (650 g; 1500 g in due pezzi).
- Nessuna serie proviene da un articolo scientifico o riguarda panetti da pizza.

## Fonti usate in serie.csv

### tsj_650
- https://thesourdoughjourney.com/the-mystery-of-percentage-rise-in-bulk-fermentation/ (grafico https://thesourdoughjourney.com/wp-content/uploads/2023/01/MPR3-Fridge-Temp-1024x657.png)
- Dà 21 letture ogni 30 min per 10 h, con il valore scritto su ogni punto. Sonda interna.
- Citazione dal grafico: "330g flour weight loaf, 650g total dough weight, 78% hydration ... Refrigerator Temperature Set To 35F / 1.7C". 78 F a 0:00, 57 F a 2:00, 39 F a 10:00.
- Limiti: 1.7 °C è l'impostazione del frigo, non l'aria misurata (l'impasto si ferma a 3.9-4.4 °C); forma e contenitore non detti. errore_c 0.3 = arrotondamento al °F intero.

### danayo_81F
- https://www.thefreshloaf.com/node/60298/overproofed-fridge-nah (immagine /files/u32564/6390A413-0AAD-4035-9A47-BECC4246CA4D.jpeg; lo stesso log è anche in https://www.thefreshloaf.com/node/64685/sd-bulk-fermentation)
- Citazione: "Dough enters retarder @ 81F at 9PM", "At 3:30AM (6 1/2 hr later) the dough has reached 52F", "shaped dough in a retarder set to 52F".
- Letto dal grafico (registratore con sonda): errore stimato della lettura 0.6 °C e circa 0.05 h. L'aria oscilla a dente di sega di circa 47-55 F; T_aria 11.1 è l'impostazione. Massa, forma e contenitore non detti.

### danayo_75F
- https://www.thefreshloaf.com/node/57400/degree-proof-retarding-4-deg-c-experiment (immagine /files/u32564/D3F4BE7F-3576-4207-9838-F864B604A21C.jpeg)
- Citazione: "11:02 - Dough goes in @ 75F", "@ 3:45 dough is 52F". Aria a dente di sega 49-54 F; T_aria 11.1 è il 52 F dichiarato come obiettivo. Letto dal grafico, errore 0.6 °C. La prima riga usa i 75 F scritti (la curva parte da circa 74 F).
- Massa, forma e contenitore non detti.

### bbah_1500
- https://www.breadbakingathome.com/post/retarding-the-dough-why-what-and-how
- Citazione: "1.5kg of dough cooling in their fridge. The dough was in two pieces in proofing baskets. And there was nothing else in the fridge." 24 → 20 in 1 h, 15 in 2 h 45, 10 in 4 h, 5 in 7 h.
- Limiti: dato di seconda mano ("Someone made continuous measurements"); "chilled the dough down to 4C" è la temperatura finale dell'impasto, quella dell'aria non è data (T_aria vuota); la pagina scrive "15C 41F" (refuso: 15 °C = 59 F).

## Dati utili ma non in serie.csv

| Fonte | Dato letto | Perché escluso |
|---|---|---|
| https://www.thefreshloaf.com/node/62521/refrigerated-proofing (grafico /files/u154721/Cool dough in frg graph.jpg) | 590 g in banneton "500g" di fibra di legno, frigo 3 °C, sonda al centro. (min; °C): (0;23) (38;22) (67;21) (91;20) (124;18.5) (161;17) (194;15) (290;13); errore di lettura circa 0.3 °C | **Non è impasto**: pasta di sale da gioco lavorata con aria. Utile come controllo della sola conduzione |
| https://thesourdoughjourney.com/what-is-two-stage-bulk-fermentation/ (grafico 2023-04-18-1.png) | Impasto in massa 78 F in frigo 39 F (3.9 °C). Ore dall'ingresso: 0: 26; 1: 21 (69 F); 2: 14 (57 F); 3: 10 (50 F); 4: 9 (49 F); 5: 7 (45 F); 6: 6 (43 F); 8: 4 (40 F); 11: 4 (39 F) | Grafico schematico; la pagina non dice che sia misurato, né massa o contenitore |
| https://thesourdoughjourney.com/the-mystery-of-percentage-rise-in-bulk-fermentation/ e guida TSJ | "it can take 8-12 hours for the dough to reach ... 37F/3C" | Un solo tempo, massa non legata al dato |
| https://www.thefreshloaf.com/node/64685/sd-bulk-fermentation | "approximately 5 hours for the refrigerated dough to normalize to the temperature of the fridge" | Un solo tempo |
| https://www.thefreshloaf.com/node/57222/warm-bulk-cold-bulk-and-then-cold-retarding | Impasto a 75 F (23.9) in cantinetta a 5 °C circa alle 16:00, 7.5 °C alle 8:00; dopo altre 6 h a 6 °C: 7.4 °C | Punti singoli, massa non detta |
| https://www.thefreshloaf.com/node/57400/degree-proof-retarding-4-deg-c-experiment (commento) | Dopo il ritardo in cantinetta a 4 °C: ripiano alto 4.3 e 4.7 °C, ripiano basso 8 °C | Solo valori finali; mostra la differenza tra ripiani |
| https://www.pmq.com/check-your-doughs-temperature-before-opening-it-into-skins/ | Uscita dal frigo a 40 F (4.4) o meno; stesura da 50 F (10) | Nessun tempo |
| https://www.pizzablab.com/learning-and-resources/fermentation/how-to-cold-ferment-pizza-dough/ | Da frigo ad almeno 10 °C: "This usually takes 30 minutes to 3 hours" | Intervallo generico, non una misura |

## Visti solo nel riassunto del motore di ricerca (pagina NON letta: non usare come dati)

- pizzamaking.com topic 49832: panetto 285 g, circa 76 → 36 F in circa 3 h, con sonda (letture orarie citate ma non viste). È la pista più promettente.
- pizzamaking.com topic 17851 (T. Lehmann): a 68-70 F, 50 F in 2-2.5 h fino a 12 oz, 3.5 h per 13-22 oz. Topic 6270: due prove di riscaldamento (+10.8 F e +12.8 F in 1.5 h).
- pizzatoday.com (Dough Doctor): almeno 2.5 h di raffreddamento per panetti da 17-24 oz.

## Fonti inaccessibili o scartate

| Fonte | Motivo |
|---|---|
| pizzamaking.com (topic 49832, 6270, 17851) | HTTP 403, non aggirato |
| pizzatoday.com (2010-november-dough-doctor) | HTTP 403 |
| sciencedirect S0960308508000333 (conducibilità in lievitazione) | HTTP 403 |
| researchgate 223508068 e academia.edu 18005140 (convezione nei frigo) | HTTP 403 |
| thinktank.pmq.com (80 → 35 F) | nome host non risolto |
| sites.poli.usp.br cigr2006d.pdf; home.sandiego.edu (proprietà di impasti) | tempo scaduto |
| keypublishing.org (Nunak); thefreshloaf node 57309; emilfischerschule.de (tesi Wunderlich) | HTTP 404 |
| Brevetto US5968566 | PDF senza testo estraibile |
| Flourprint, issue 176 e documenti; lori91et3/pizza_recipes | Modelli e costanti, nessuna serie misurata trovata in ciò che ho letto |
| DoughMetry, Encyclopizza cap. 5 (estratto), Insider Pizza, DoughBox, Breadtopia, altri thread The Fresh Loaf, TSJ (cold proofer 24 h, guida alle temperature, PDF "SECRET", guida post-pandemia, FAQ) | Nessuna serie temperatura-tempo trovata nel testo |
| King Arthur, Serious Eats, ChainBaker | Le ricerche non hanno restituito prove con letture nel tempo (nessuna loro pagina letta) |

## Proprietà termiche e scambio

Lette in fonte:

| Grandezza | Valore | Fonte e limiti |
|---|---|---|
| Conducibilità k, impasto "mlinci" (30% acqua, non lievitato) | 0.347 ± 0.020 W/mK a 39.4 °C, fino a 0.578 a 58 °C | Czech J. Food Sci. 23(4):152, https://www.agriculturejournals.cz/publicFiles/50561.pdf |
| Densità, stesso impasto | 1076 kg/m3 (1013-1087 con aggiunte) | ivi, tabella 3 |
| Densità impasto iniziale | 1069 kg/m3 (misurata, 28 °C) | Foods 2025, 14, 1649, https://pdfs.semanticscholar.org/2e12/eeaad945d87b57c488c9cf11a78ce8c03722.pdf |

Di seconda mano, dalla tabella di https://raw.githubusercontent.com/Aristotelesqc/Flourprint/dev/docs/science/fermentation-model.md (sezione 14: il progetto dichiara di non avere letto direttamente le fonti; raccolte da report di agenti, alcune non verificate):

| Grandezza | Valore |
|---|---|
| cp | 2800 J/kgK (banda 2700-2930) |
| densità | non lievitato 1100; lievitato 400 (270-610); intermedio 750 (assunto) kg/m3 |
| k | non lievitato 0.38; intermedio 0.28 (assunto); lievitato 0.18 W/mK |
| h frigo statico (contenitore non metallico) | 8 (4-10) W/m2K, convezione più irraggiamento; sola convezione 2.5-4 |
| h frigo ventilato | 12 (8-18), assunto |
| h stanza ferma | 9 (6-12) |
| h nei frigo domestici, sola convezione (Williams e altri 1994, ACRC TR-54) | 1.47-3.13, media 2.27, riferita alla differenza parete-contenuto |

Solo dal riassunto di ricerca, non verificato: impasto poroso 623 kg/m3, k 0.414, cp 2883 J/kgK a 28 °C (academia.edu 20246150).

## Che cosa manca

Le serie di riscaldamento e quelle su panetti da 200-300 g vanno misurate in casa (o cercate a mano sul topic 49832 di pizzamaking.com, da browser).
