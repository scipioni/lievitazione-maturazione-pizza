# P-009 — Foglio di registrazione per l'impasto reale

- **Data**: 2026-11-29
- **Tipo**: ricerca (con uno script di confronto)
- **Voce di backlog / sezione della specifica**: Q18 / §0 (condizioni di successo), U3

## Domanda

Quale foglio deve compilare l'utente durante un impasto reale perché se ne
ricavi, senza ambiguità, l'errore del modello sulla dose (±25%) e sull'ora
in cui l'impasto è pronto (entro 1 h)?

## Ipotesi e criterio di successo

- Ipotesi: bastano gli ingressi del piano, le temperature misurate di ogni
  fase, l'ora in cui un campione in un barattolo a pareti dritte raddoppia
  di volume, e la legge dose · t_eq^k = costante (D4, D5) per tradurre
  l'anticipo o il ritardo in un errore sulla dose:
  errore = (t_eq previsto / t_eq osservato)^k − 1.
- Confermata se valgono tutti:
  1. il foglio ha un campo per ogni ingresso di §4, per le dosi pesate e per
     gli orari del piano, e per i dati delle due condizioni di successo
     sull'impasto reale (dose ±25%, pronto entro 1 h);
  2. il criterio «pronto» è operativo e ha almeno 2 fonti;
  3. lo script `confronto.py` su 3 fogli sintetici dà i valori calcolati a
     mano qui, prima di eseguirlo (dose entro 0,5 punti percentuali, ore
     entro 5 min):
     a. teglia, frigo 24 h @ 4 °C, ambiente 5 h @ 20 °C, pronto all'ora del
        forno → errore 0%, 0 h;
     b. stessa teglia pronta dopo 3 h di ambiente invece di 5: t_eq previsto
        24 · 0,1135 + 5 = 7,724 h, osservato 5,724 h, errore
        (7,724 / 5,724)^1,189 − 1 = **+42,8%**, ora −2 h;
     c. tonda, frigo 24 h, ambiente 6 h, all'ora del forno volume 1,5× e
        nessun raddoppio → «non pronto»: errore negativo, non quantificabile
        senza l'ora del raddoppio;
  4. il foglio sta in una pagina A4 (al massimo 60 righe).
- Smentita se: manca un dato necessario al confronto che l'utente non può
  misurare in casa (con bilancia da cucina, termometro, orologio).
- Parziale: ogni altro caso.

## Ricerca

- «Fino al raddoppio» come segnale di fine appretto: K8 (Trattoria da
  Martina, teglia) e N13 (Pizza Blab, tonda) in `../004-staglio-stesura/fonti.md`.
- Metodo del barattolo (aliquot jar): campione di 20–40 g in un contenitore
  a pareti dritte, segno all'inizio e al doppio, tenuto alla stessa
  temperatura dell'impasto; obiettivo 2× in Pantry Mama e Baked by Bear,
  25–100% secondo altre fonti; in frigo il campione può non salire.
  Fonti consultate il 2026-11-29:
  - https://pantrymama.com/aliquot-jar-method-for-sourdough/
  - https://bakedbybearsourdough.com/2021/07/31/aliquot-jar-experiment/
  - https://sourdoughtalk.com/dough-temperature-percentage-rise-aliquot-method/
  - https://www.thefreshloaf.com/node/64897/aliquot-jar-determine-bulk-fermentation-rise
- Scelta: il barattolo si prepara **all'uscita dal frigo** (dove il volume
  conta), con un campione dell'impasto, e «pronto» = volume doppio rispetto
  al segno; si annota anche il volume all'ora del forno.

## Prototipo

Esecuzione: `uv run confronto.py esempi/*.json` (`./run.sh`).

## Risultati

Approccio 1: script ed esempi come sopra; il foglio aveva 64 righe.

```
esempi/a-teglia-puntuale.json {"stato": "pronto", "t_eq_previsto": 7.725, "t_eq_osservato": 7.725, "errore_dose_%": 0.0, "errore_ora_h": 0, "entro_25%": true, "entro_1h": true}
esempi/b-teglia-anticipo.json {"stato": "pronto", "t_eq_previsto": 7.725, "t_eq_osservato": 5.725, "errore_dose_%": 42.8, "errore_ora_h": -2, "entro_25%": false, "entro_1h": false}
esempi/c-tonda-non-pronta.json {"stato": "non pronto", "volume_al_forno": 1.5, "errore_dose": "negativo, non quantificabile senza l'ora del raddoppio"}
foglio.md: 64 righe (punto 4: > 60)
```

Approccio 2: foglio compattato (istruzioni accorciate, stesse voci e campi),
script invariato: **59 righe**.

Controllo del punto 1 (campi del foglio): tipo di pizza, impasto, idratazione,
T ambiente, ore frigo, T frigo, ore ambiente, tipo di lievito (§4); pesate di
farina, acqua, sale, olio, lievito; orari previsti di frigo, uscita, staglio,
stesura, forno; ora del raddoppio, volume al forno, temperature misurate
(condizioni di successo). L'ora di inizio di §4 coincide con «ora prevista:
frigo».

## Verdetto

`confermata` — tutti e quattro i punti valgono dopo l'approccio 2 (che
cambia solo l'impaginazione del foglio). Limiti: (1) la conversione dagli
orari del foglio alle ore del JSON è manuale; (2) «pronto = raddoppio» è
una definizione nostra: la fonte primaria non dice quale segnale usa, quindi
l'errore misurato include la differenza tra le due definizioni; (3) la
formula dell'errore usa lo stesso k del modello (D4).

## Verifica indipendente

Non richiesta (I = 2, nessuna decisione D rivista, nessun principio toccato).

## Impatto sulla specifica

- §0: la verifica sull'impasto reale si fa con il foglio e la formula
  dell'errore di P-009 [documentato: P-009].
- §11: foglio pronto; resta l'impasto reale (U3).

## Nuove questioni

- Q20 (C): registrazione dell'impasto direttamente nella PWA (orari e
  temperature, calcolo dell'errore), senza conversione a mano.
