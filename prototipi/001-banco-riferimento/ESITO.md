# P-001 — Banco di riferimento per lievito e tempi

- **Data**: 2026-11-28
- **Tipo**: ricerca
- **Voce di backlog / sezione della specifica**: Q1 / §0, §6, §7, §11

## Domanda

Esistono abbastanza dati pubblicati (dose di lievito con temperature e ore di
frigo e ambiente, per tonda napoletana e teglia) da formare un banco di prova,
e concordano abbastanza da poter misurare la soglia del ±25%?

## Ipotesi e criterio di successo

- Ipotesi: tabelle e ricette pubblicate danno almeno una dozzina di punti con
  condizioni complete, da fonti indipendenti, coerenti entro un fattore 2 a
  parità di condizioni.
- Confermata se: (a) almeno 12 punti con dose di lievito, tipo di lievito,
  ore e temperatura di ogni fase; (b) almeno 3 fonti indipendenti, di cui
  almeno una tabella che copre più temperature o durate; (c) almeno 4 punti
  per tipo di pizza; (d) almeno 3 punti con frigo ≥ 24 h; (e) dove due fonti
  danno condizioni comparabili (temperature ±2 °C, ore ±20%) le dosi
  differiscono al massimo di un fattore 2.
- Smentita se: meno di 6 punti completi, oppure meno di 2 fonti indipendenti,
  oppure a condizioni comparabili le dosi differiscono di più di un fattore 3.
- Parziale: ogni altro caso (dati sufficienti ma copertura o concordanza
  incomplete).

## Ricerca

Delegata a un sottoagente `general-purpose` (WebSearch, WebFetch, query
generiche). Dati grezzi, fonti con URL e confronti in [`banco.md`](banco.md).
15 fonti indipendenti consultate il 2026-11-28: disciplinare AVPN 2022,
tabella di un calcolatore italiano (De Santis), tre tabelle in inglese
(Dough-Lab, My Pizza Night, Crust Kingdom), modello di Craig (di seconda
mano, via GitHub), ricette italiane di tonda e teglia, schede dei produttori
di lievito, due articoli scientifici sulla cinetica.

## Prototipo

Nessuno (ricerca). Conteggi fatti sulla tabella di `banco.md`.

## Risultati

Conteggio contro il criterio («completo» = dose, tipo di lievito, ore **e
temperatura** di ogni fase):

```
(a) punti completi: ~30 (De Santis M1–M9 = 20 righe, AVPN A1–A2, Craig K1–K3 = 4,
    Dissapore R1, La Cucina Ignorante R3, T3, Trattoria da Martina T4, ...)   ≥ 12
(b) fonti indipendenti: 15; tabelle tempo-temperatura: AVPN, De Santis, Craig,
    Dough-Lab, My Pizza Night, Crust Kingdom                                ≥ 3
(c) punti completi per tipo: tonda ≥ 20; teglia 2 (T3: 48 h @ 4 + 5 h @ 18–20;
    T4: 44 h @ 4 + 3–4 h @ 20–24). Altre 9 ricette di teglia senza
    temperatura ambiente e/o frigo dichiarata                               teglia < 4
(d) punti con frigo ≥ 24 h: 15 ricette + righe di tabella                   ≥ 3
(e) coppie a condizioni comparabili (tutte le fasi note, ±2 °C, ±20% ore),
    fresco equivalente %:
    24 h amb @ 22–23:          AVPN 0,018 · De Santis 0,04 · Craig 0,039      max/min 2,2
    8 h amb @ 22–24:           AVPN 0,088 · De Santis 0,16 · pizza2calc 0,22  max/min 2,5
    De Santis 0,13–0,16 vs pizza2calc 0,22 (esclusa AVPN, masse grandi)       max/min 1,4–1,7
    48 h frigo @ 4 + 5–8 h @ 20–21: De Santis 0,12 · Craig 0,23               max/min 1,9
    72 h frigo @ 4 + 4–8 h @ 20–21: De Santis 0,10 · Craig 0,18               max/min 1,8
    teglia 44–48 h @ 4 + 3–5 h @ 18–24: T3 0,54 · T4 0,58                     max/min 1,1
    Non comparabili (fase ambiente non dichiarata): tabelle in inglese con frigo
    24–72 h, 0,15–0,9 in istantaneo×3, da 3 a 9 volte le ricette italiane.
```

Altri dati utili raccolti: Ea della crescita del lievito 56 kJ/mol
(Q10 ≈ 2,1, su terreno liquido); modello di Craig con velocità relativa in
funzione di T e lievito ∝ ore^−1,6; esponente sul tempo implicito 1,1–1,5
nelle tabelle italiane; correzione del sale (Belz 2017, di seconda mano);
regola «teglia = dose × 2» (De Santis), coerente con 1,4–2,9 osservato;
conversioni fresco:secco tra 1:0,25 e 1:0,5 secondo la fonte, 1:0,33 la più
citata (AVPN, King Arthur, Lesaffre 33–40%).

## Verdetto

`parziale` — dati abbondanti per la tonda (a, b, d soddisfatti), ma la teglia
ha solo 1–2 punti completi (c fallisce) e a condizioni comparabili le dosi
differiscono fino a 2,5 volte (e fallisce). La «smentita» è evitata solo
perché le tabelle in inglese con frigo (3–12 volte le ricette italiane) non
dichiarano la fase ambiente e non sono state considerate comparabili: questa
lettura di «comparabile» è stata fissata dopo aver visto i dati.

Conclusione per la specifica: le fonti concordano al più entro un fattore
≈ 2, quindi una tolleranza di ±25% **non si può misurare contro tutte le
fonti insieme**; serve una fonte primaria (domanda U2).

## Verifica indipendente

- Revisore: sottoagente `general-purpose`, Claude Sonnet 5.5; ha ricevuto
  ESITO fino a «Risultati» e `banco.md`, non il verdetto.
- Verdetto del revisore: `parziale`, a patto di dichiarare che la smentita
  dipende dalla definizione di «comparabile» — concorde.
- Difetti segnalati e come sono stati risolti:
  - conteggi imprecisi: De Santis 21 righe, R3 non completo (manca la
    temperatura ambiente), ricette con frigo ≥ 24 h ≈ 12 non 15; nessun
    effetto sull'esito di (a) e (d). Accolto.
  - l'esclusione di AVPN nel caso 8 h e le coppie Craig/De Santis con ore
    ambiente fuori dal ±20% non erano ammesse dal criterio: i rapporti validi
    sono quelli senza esclusioni (2,2 e 2,5). Accolto, già nel verdetto.
  - indipendenza nominale: De Santis, Craig e le tabelle in inglese sono
    modelli, non misure; Craig è di seconda mano. Annotato: il banco dà un
    ordine di grandezza, non una validazione al ±25%.
  - teglia sottorappresentata e fattore «teglia × 2» senza confronto a parità
    di condizioni: nuove voci Q14, Q15.

## Impatto sulla specifica

- §0: soglia del lievito riferita a una fonte primaria
  **[provvisorio: in attesa di decisione]** (U2).
- §5: intervalli di sale, olio, idratazione per tipo **[documentato: P-001]**;
  dose teglia 1,4–2,9 volte la tonda.
- §6: Q10 2–4 secondo la fonte e l'intervallo; esponente sul tempo 1,1–1,6;
  conversioni dei lieviti **[documentato: P-001]**.

## Nuove questioni

- Q14: fattore della dose per la teglia rispetto alla tonda.
- Q15: banco della teglia insufficiente (1–2 punti completi).
