# P-002 — Legge di potenza tra dose di lievito e tempo

- **Data**: 2026-11-28
- **Tipo**: prototipo
- **Voce di backlog / sezione della specifica**: Q3 / §6

## Domanda

A temperatura fissa, la dose di lievito segue dose × tempo^k ≈ costante con
un unico k valido a tutte le temperature?

## Ipotesi e criterio di successo

- Ipotesi: sulle righe solo-ambiente della tabella De Santis (fonte primaria,
  U2) un modello log(dose) = a(T) − k·log(ore), con un'intercetta per
  temperatura e **un solo k**, riproduce tutti i punti; lo stesso k predice
  il rapporto tra dose a 24 h e dose a 8–12 h delle altre fonti tabellari a
  temperatura fissa (AVPN 23 °C, Craig 22 °C).
- Confermata se: (1) sulle righe De Santis solo-ambiente con almeno due
  durate alla stessa temperatura, errore massimo del modello ≤ 10%; (2) il
  rapporto previsto con il k di De Santis sta entro ±25% da quello di AVPN e
  di Craig.
- Smentita se: errore massimo su De Santis > 25%.
- Parziale: ogni altro caso.

## Prototipo

Esecuzione: `uv run fit.py`

Ambiente: Python standard library, nessuna dipendenza.

## Risultati

```
k comune = 1.189
  T=18 h= 6 dose=0.380 modello=0.372 errore=-2.1%
  T=18 h=24 dose=0.070 modello=0.072 errore=+2.2%
  T=20 h= 6 dose=0.290 modello=0.298 errore=+2.9%
  T=20 h= 8 dose=0.210 modello=0.212 errore=+0.9%
  T=20 h=12 dose=0.130 modello=0.131 errore=+0.7%
  T=20 h=24 dose=0.060 modello=0.057 errore=-4.4%
  T=22 h= 8 dose=0.160 modello=0.156 errore=-2.2%
  T=22 h=12 dose=0.100 modello=0.097 errore=-3.4%
  T=22 h=24 dose=0.040 modello=0.042 errore=+5.9%
  T=26 h= 6 dose=0.150 modello=0.154 errore=+2.4%
  T=26 h= 8 dose=0.110 modello=0.109 errore=-0.8%
  T=26 h=24 dose=0.030 modello=0.030 errore=-1.5%
errore massimo De Santis = 5.9%
  k locale a 18 °C (6->24 h) = 1.22
  k locale a 20 °C (6->24 h) = 1.14
  k locale a 22 °C (8->24 h) = 1.26
  k locale a 26 °C (6->24 h) = 1.16
AVPN: rapporto osservato 0.205, previsto 0.271, scarto +32.4%, k fonte = 1.44
Craig: rapporto osservato 0.325, previsto 0.439, scarto +34.9%, k fonte = 1.62
```

## Verdetto

`parziale` — la forma dose ∝ ore^−k con un solo k regge dentro la fonte
primaria (errore massimo 5,9%, k = 1,19), ma quel k non predice AVPN né Craig
entro ±25% (+32%, +35%): le fonti hanno k diversi (1,19 / 1,44 / 1,62).

## Verifica indipendente

- Revisore: sottoagente `general-purpose`, Claude Sonnet 5.5; ha ricevuto
  ESITO fino a «Risultati», codice e output, non il verdetto.
- Verdetto del revisore: `parziale` — concorde.
- Difetti segnalati e come sono stati risolti:
  - verso dello scarto non definito nel criterio: con osservato/previsto AVPN
    passerebbe (−24%), Craig no; con gli estremi dell'intervallo AVPN +18%.
    Il verdetto resta `parziale` per Craig in ogni caso. Annotato.
  - De Santis arrotondata a due decimali (±12–17% sui valori piccoli): la
    soglia del 10% è poco discriminante. Annotato.
  - la tabella De Santis è probabilmente l'uscita di una formula e Craig è un
    modello con k = 1,6 per costruzione: si misura la coerenza tra modelli,
    non la fisica dell'impasto. Annotato: la prova reale (§0) resta il
    giudice finale.
  - solo 6–24 h a temperatura ambiente: estrapolazione al frigo lungo
    rinviata a Q2.

## Impatto sulla specifica

- §6: legge di potenza con k = 1,19 dalla fonte primaria
  **[verificato: P-002]**; altre fonti 1,44–1,62.
- §10: D4 dose ∝ ore^−k con k della fonte primaria.

## Nuove questioni

- Nessuna voce nuova: la scelta del k sui programmi lunghi (a 72 h k = 1,19 e
  k = 1,6 differiscono di ≈ 1,6 volte) si decide in Q2 e dipende da U2.
