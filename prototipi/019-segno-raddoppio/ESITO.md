# P-019 — Da quando si misura il raddoppio (tonda)

- **Data**: 2026-12-27
- **Tipo**: ricerca | prototipo
- **Voce di backlog / sezione della specifica**: Q44 / §0 (CS4, riferimento di CS1, punto 6), P-009, D14, D24

## Domanda

Per la tonda con il frigo, dove si mette il segno 1× del barattolo perché un
impasto puntuale risulti puntuale: a fine impasto, con il barattolo che segue
l'impasto anche in frigo, o all'uscita dal frigo (P-009)?

## Ipotesi e criterio di successo

- Ipotesi (H1): il segno va a **fine impasto**. La legge della dose (D4, D5)
  somma t_eq da fine impasto, frigo compreso; il segno all'uscita (P-009)
  azzera il gas del frigo e fa sembrare in ritardo un impasto puntuale.
- Definizioni: impasto **puntuale** = a V = 2 da fine impasto all'ora del
  forno, con la dose di `calcola`. È la definizione del simulatore (D24),
  assunta e non provata: che chi impasta trovi «giusta» la pizza a quel
  punto lo dice solo C11.
- Procedure, tutte con lo stesso modello termico: **F** = 30 g in un barattolo a
  fine impasto, segno subito, poi accanto all'impasto in puntata, frigo e
  ambiente, 2×. **U** = P-009: 30 g presi all'uscita e schiacciati, segno
  subito, 2×; lettura a gas perso, 1 + V(t) − V(uscita) (decide questa, è la
  più favorevole a U); a gas conservato V(t)/V(uscita) si riporta. **U′** =
  come U, ma con l'obiettivo 2 − g, g = V(uscita) − 1 dal modello.
- Programmi: tonda, frigo 12, 24, 48, 72 h a 2, 4 e 8 °C; ambiente 4, 6, 8 h a
  18, 20, 22, 24, 26 °C; puntata 0 e 1 h: 360. Quelli con dose fuori da
  0,03–0,4% (campo di D24) si contano a parte e non decidono.
- Modello termico (cilindri, conduzione in 2D, scambio su tutte le facce):
  impasto 1 kg alto 6 o 10 cm in frigo, panielli da 250 g alti 4 cm fuori;
  campione 30 g in un vetro da 100 g (diametro 4 cm); densità 1100 kg/m³, c 2800
  J/kg·K, k 0,25 e 0,4 W/m·K, vetro 840 J/kg·K; h 5 e 10 W/m²·K, variato
  separatamente per impasto e barattolo; impasto a 22 e 26 °C a fine
  lavorazione. Valori assunti, da ordini di grandezza di letteratura: nessuno
  misurato. t_eq = media di r(T) sul volume, integrata nel tempo; il 2× cade
  quando t_eq raggiunge quello di `calcola`; se tarda si prosegue a
  temperatura ambiente. Staglio all'uscita: i panielli partono dalla temperatura
  media della massa.
- Dati di taratura: nessuno; costanti da `app/modello.js`, forme di D24 (m
  1,189 e 1,58).
- Dati di verifica: per i punti 1–3 nessuna misura reale (è un conto sul
  modello); per il punto 4 fonti mai lette per questa domanda.
- Casi ed esaminatore: uno script unico per tutte le procedure.
- Ripetizioni: una, misura deterministica.
- Garanzie sul banco: dose e t_eq da `calcola` di `app/modello.js`.
- Noto prima: P-018 dà al forno 1,32–1,76× con il segno all'uscita (4 programmi,
  gas conservato, m 1,189); i conti a mano del 2026-12-26 danno uno scarto
  termico sulla dose da −15 a +14%; P-009 riporta che «in frigo il campione può
  non salire», contro F. L'errore di lettura di ±0,1 (assunto) vale
  0,1·t_eq/(m·r(T)) ore, cioè 0,5–1,2 h: colpisce ogni procedura, si riporta e
  non decide.
- Revisione del criterio: fatta il 2026-12-27 da un sottoagente nuovo (modello
  della sessione), prima di eseguire: 12 difetti. Corretti: U giudicata senza
  modello termico e F con (ora uguali), soglia che dipendeva dalla griglia (ora per
  durata di frigo), lettura decisiva, controlli che non potevano fallire,
  geometrie e temperature del frigo, verdetti sovrapposti, classi delle fonti, U′
  aggiunta. Non accolto: sommare l'errore di lettura alla soglia del punto 3,
  perché da solo supera l'ora e non distingue le procedure.
- Prova del criterio: controlli nella tabella; un punto che il suo controllo
  non distingue vale no.

| Punto | Soglia | Esito |
|---|---|---|
| 1 | U sbaglia: quando l'impasto è puntuale (V = 2) segna ≤ 1,8× in almeno il 75% dei programmi di ciascuna durata di frigo, con entrambi gli m, in tutte le varianti termiche. Se è no si elencano le durate in cui vale | no: nessuna durata con entrambi gli m (valori corretti sotto) |
| 2 | F è migliore di U: in ciascuna durata di frigo lo scarto massimo della lettura da 2× è minore con F che con U, con entrambi gli m | sì |
| 3 | F regge al calore: il 2× del barattolo dista da quello dell'impasto al massimo 30 min (metà dell'ora di CS4) in tutti i programmi e le varianti. Controlli: un barattolo identico all'impasto deve dare 0 ± 1 min; uno tolto dal frigo in anticipo quanto basta per 45 min nominali deve cadere | no: 26% entro 30 min; scarti da −49 min a 3,8 h, senza i casi con il 2× già in frigo |
| 4 | fonti: almeno 2 indipendenti (autori diversi, senza citarsi), con impasto passato in frigo, mettono il segno prima del frigo e contano la crescita del frigo; e sono più di quelle che chiedono il raddoppio dal segno all'uscita e di quelle che riferiscono un campione fermo in frigo. Il lievito madre si classifica a parte ma conta, perché la domanda è sul segno | no: 2 esplicite (più 1 implicita) contro 3 che riferiscono un campione fermo o in calo; nessuna dall'uscita |

Controllo del codice, fuori dal verdetto: a temperature nominali F restituisce
l'errore vero della dose (−25%, 0, +43%) e senza frigo U dà 2,0. Sono identità.

Verdetto, in quest'ordine: `non concluso` se 3 è no e 4 non trova almeno 2
fonti esplicite in un senso; `smentita` se 1 o 2 è no; `confermata` con 1–4
sì; `parziale` negli altri casi. `confermata` vuol dire che il segno a fine
impasto è coerente con D4, D5 e D24 e praticabile, non che 2× sia il punto
giusto per infornare (C11). F misura il gas prodotto da fine impasto, non il
volume dei panielli, che allo staglio ne perdono. La teglia (fattore 3,6) resta a
Q41: qui si riporta solo che cosa segnerebbe.

## Ricerca

Consultate il 2026-12-27. Un campione in barattolo tenuto in frigo con un
impasto per pizza non lo misura nessuno; sono blog e forum, non prove controllate.

| Classe | Fonte | Che cosa dice |
|---|---|---|
| segno prima del frigo, crescita contata | Ludovica, https://www.lericettediludo.it/lievitazione-frigo-si-o-frigo-no/ | segno «una volta terminate le pieghe … e da li si calcola il raddoppio»; se in frigo non raddoppia si finisce fuori (pane) |
| idem | K. Udy, https://pizzalogic.app/blog/how-to-proof-pizza-dough/ | 1,5–2 volte la misura del paniello appena fatto, tra frigo e temperatura ambiente |
| idem, riferimento solo implicito | https://www.lievanto.com/learn/cold-ferment-pizza-dough | dalla formatura: +30–50% a 24 h di frigo, circa il doppio a 48 h |
| crescita del frigo contata, segno non detto | Y. Weinberg, https://www.pizzablab.com/learning-and-resources/fermentation/how-to-cold-ferment-pizza-dough/ | pronto quando è circa raddoppiato in frigo; con poco lievito quasi non cresce |
| campione che cala o si ferma in frigo | Denisa (HungryShots), https://www.thefreshloaf.com/node/68592/dough-volume-shrinking-during-cold-retard | barattolo da +75% a +50% dopo 5 h di frigo, ogni volta; la pagnotta non cala visibilmente (lievito madre) |
| idem | Benito, stessa discussione | il barattolo può perdere metà della crescita, l'impasto meno |
| idem | fonte di P-009 | in frigo il campione può non salire |
| misura chiusa prima del frigo | https://sourdougharchive.com/aliquot-method-sourdough/ | in frigo il campione non è più affidabile |
| raddoppio contato dall'uscita, tonda | nessuna | K8 di P-004 («fino al raddoppio» dopo il frigo) è una teglia |

Non accessibili (403): ingpizza (spia di lievitazione), pizzamaking.com 21449,
alsothecrumbsplease: viste solo in estratti di ricerca, non contate.

## Prototipo

Esecuzione: `prototipi/019-segno-raddoppio/run.sh` (una ventina di minuti; uscita intera in `output.txt`)

Scritto ed eseguito da: agente principale. `esplorazione.mjs` è stata scritta
dopo aver visto i risultati di `verifica.mjs` e non decide nessun punto.

Ambiente: Linux, Node v24.22.3, nessuna dipendenza; costanti da `app/modello.js`.

## Risultati

```
programmi 360, nel campo di D24 358; 32 varianti termiche
punto 1  U (gas perso) <= 1,8 in   12 h     24 h     48 h     72 h
         m 1,189                   43/88    65/90    80/90    89/90
         m 1,58                    19/88    36/90    59/90    74/90
punto 2  scarto max da 2x, F / U   0,49/1,00  0,49/1,00  0,36/1,00  0,28/1,00   (m 1,189)
                                   0,59/1,00  0,59/1,00  0,45/1,00  0,36/1,00   (m 1,58)
punto 3  F meno impasto (min)      -46…504  -49…669  -49…683  -49…683
         entro 30 min              743/2816 760/2880 761/2880 761/2880
         controlli                 identico 0,00 min; tolto 45 min prima: entro 30 min in 110/358
errore di lettura ±0,1             0,38…2,31 h
U', obiettivo da nominale          1,20…1,96 (m 1,189), 1,26…1,99 (m 1,58), differenza fino a 0,10
impasto con il calore, 2x - forno  -695…132 min
teglia (fattore 3,6)               2x da fine impasto al 34% di t_eq; al forno, dal segno all'uscita:
                                   24+5 h 3,56 (gas perso) / 2,25 (conservato); 48+5 h 2,94 / 1,73
esplorazione, due letture          spia presa all'uscita meno panielli: 250 g in plastica 2…15 min;
                                   30 g in vetro -8…0 min; entro 30 min 284/284
```

## Verdetto

- Verdetto prima della verifica: `smentita`: 1 no a 12 e 24 h di frigo, 3 no
  (il barattolo si raffredda ore prima della massa e perde la sua crescita), 4 no.
  Anche U sbaglia (punto 2, e il 72 h del punto 1), quindi nessuno dei due
  segni da solo va bene.
- Criterio reinterpretato: no
- Punti falliti: 1 e 3 → procedura a due letture (D25), da provare in Q46; 3
  anche in Q40 (calore della massa); 4 → il barattolo in frigo si abbandona
- Portata: limitata: è un conto del modello su sé stesso, senza volumi,
  temperature o scambi termici misurati; «puntuale» = 2× da fine impasto è
  assunto (C11); il calore sposta anche l'impasto (da −695 a +132 min rispetto
  al forno), quindi è incerta anche l'ora di riferimento (Q40); 30 g in 100 g di
  vetro non è ogni spia. Solo tonda
- Verdetto: `smentita` — il segno a fine impasto su un barattolo piccolo in
  frigo non misura l'impasto. Non vuol dire che il segno all'uscita (P-009) sia
  giusto: ignora il gas del frigo e sbaglia di più (punto 2)

Alternativa scelta (D25), da provare: **due letture**. (1) Segno 1× sulla massa
a fine impasto, o dopo l'ultima piega, nel suo contenitore a pareti dritte; Vu
si legge all'uscita. (2) Spia presa all'uscita, schiacciata e segnata; il volume
da fine impasto è Vu + Vspia − 1, e l'ora del raddoppio è quando arriva a 2.
Il raffreddamento della massa sta così nella misura, senza modello. Foglio
aggiornato in `foglio.md` (sostituisce quello di P-009).

## Verifica indipendente

- Revisore: sottoagente nuovo, modello della sessione (claude-opus-5-6); ha
  ricevuto ESITO fino a «Risultati» con la colonna esito vuota, codice, output
- Verdetto del revisore: `smentita` — concorde su tutti i punti
- Difetti di conteggio, corretti nel suo script (`controllo-revisore.mjs`),
  che ho rieseguito sulle 16 varianti con k 0,25; `verifica.mjs` e
  `output.txt` restano com'erano, perché nessun esito cambia:
  - il vetro di U partiva alla temperatura dell'impasto e non della stanza:
    punto 1 con m 1,189 / 1,58: 12 h 29 e 13 su 88, 24 h 50 e 27, 48 h 74 e 51,
    72 h 84 e 66 su 90 (73%). Non passa più nemmeno 72 h;
  - con il 2× già in frigo (90 casi su 5728) U valeva 1,00 per costruzione e F
    era letta all'uscita: il massimo di 683 min viene da lì, senza è 230;
    lo scarto di F sale a 0,54 e 0,64 (conto del revisore) e il punto 2 regge;
  - controllo «45 min prima» debole: senza anticipo sono già entro 30 min solo
    201 casi su 358 (conto del revisore).
- Difetti di portata, nella riga «Portata» e in Q46: l'esplorazione prende Vu
  esatto e lo stesso scambio termico per spia e panielli. Con scambi diversi una
  spia da 250 g in plastica sta tra −81 e +80 min, entro 30 min nel 52% dei
  casi (rieseguito). Conti del revisore, scarto mediano: spia non schiacciata
  +110 min, Vu letto 0,1 in meno +54, 30% del gas rimasto +34. Non modellati:
  gas che si contrae al freddo e CO₂ che si libera scaldandosi, bordi irregolari

## Impatto sulla specifica

- §0: «pronto» contato da fine impasto con due letture; foglio nuovo
- §10: D25

## Nuove questioni

- Q46 (C): le due letture su un impasto vero, nella change C11
- Q40 passa ad A (Prob. 3): secondo questo modello il calore della massa sposta
  il 2× di ore, molto più dei conti preliminari del 2026-12-26
