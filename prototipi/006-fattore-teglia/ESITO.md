# P-006 — Fattore della dose per la teglia

- **Data**: 2026-11-28
- **Tipo**: prototipo
- **Voce di backlog / sezione della specifica**: Q14 / §5

## Domanda

La dose delle ricette di teglia complete è il modello della tonda (D4, D5)
moltiplicato per un fattore unico F?

## Ipotesi e criterio di successo

- Ipotesi: rapporto osservato / modello simile per le tre ricette complete
  di P-005 (N1, N2, T4), con F tra 1,4 e 2,9 (P-001).
- Calcolo: modello della tonda (C e k da De Santis, r(T) Craig/Gänzle,
  tempo equivalente su tutte le fasi, compresa quella prima del frigo), sui
  valori centrali degli intervalli; sensibilità sugli estremi riportata a
  parte.
- Confermata se: sui valori centrali max/min dei tre rapporti ≤ 1,56
  (esiste un F che li tiene tutti entro ±25%) e la media geometrica F sta tra
  1,4 e 2,9.
- Smentita se: max/min > 2,5.
- Parziale: ogni altro caso.

## Prototipo

Esecuzione: `uv run fattore.py`

Ambiente: Python standard library; riusa le funzioni di P-003.

## Risultati

```
N1 Trezzi: fasi centrali [(22.0, 2.5), (5.0, 24.0), (22.0, 5.0)] → t_eq 12.6 h, modello tonda 0.124%, osservato 0.71%, rapporto 5.72 (estremi 2.61–12.05)
N2 PizzaeFocaccia: fasi centrali [(4.0, 24.0), (21.0, 4.0)] → t_eq 7.2 h, modello tonda 0.240%, osservato 0.5%, rapporto 2.08 (estremi 1.21–3.03)
T4 APITER: fasi centrali [(22.0, 1.0), (4.0, 44.0), (22.0, 3.5)] → t_eq 10.6 h, modello tonda 0.151%, osservato 0.58%, rapporto 3.83 (estremi 2.95–5.00)
max/min rapporti centrali = 2.75; F (media geometrica) = 3.57
  N1 Trezzi: con F, errore -38%
  N2 PizzaeFocaccia: con F, errore +72%
  T4 APITER: con F, errore -7%
```

## Verdetto

`smentita` — i tre rapporti vanno da 2,1 a 5,7 (max/min 2,75 > 2,5) e la loro
media geometrica (3,6) sta fuori dall'intervallo 1,4–2,9 atteso. Sugli
estremi degli intervalli dichiarati dalle ricette i rapporti vanno da 1,2 a
12: le ricette di teglia sono troppo vaghe per fissare un fattore, e
mescolano due effetti (teglia contro tonda, e fonte contro fonte: anche per
la tonda le ricette italiane stanno sopra De Santis, P-001).

## Verifica indipendente

Non richiesta (I = 2, nessuna decisione D, nessun principio). Il criterio è
numerico e l'output è riportato per intero.

## Impatto sulla specifica

- §5: la dose della teglia non è «tonda × F» con un F verificato. Scelta
  provvisoria F = 3,6 (media geometrica delle tre ricette), che mette il
  modello dentro l'intervallo delle ricette complete come chiede U2;
  incertezza dichiarata nel piano (P6) fino alla prova reale (U3).

## Nuove questioni

- Nessuna voce nuova: la dose della teglia passa da U3 (impasto reale).
