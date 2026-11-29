# P-005 — Banco della teglia

- **Data**: 2026-11-28
- **Tipo**: ricerca
- **Voce di backlog / sezione della specifica**: Q15 / §0, §5

## Domanda

Si trovano abbastanza ricette di pizza in teglia complete (dose e tipo di
lievito, ore **e temperatura** di ogni fase, frigo compreso) per verificare
la dose della teglia?

## Ipotesi e criterio di successo

- Ipotesi: cercando in modo mirato (scuole, mulini, disciplinari di pizza in
  teglia e al taglio, fonti in inglese) si arriva ad almeno 4 punti completi.
- «Completo»: dose e tipo di lievito; ore e temperatura del frigo; ore e
  temperatura della fase ambiente dopo il frigo; per la fase prima del frigo
  ore e temperatura, oppure dichiarata nulla o ≤ 30 min. Una temperatura
  data come intervallo (per esempio 20–24 °C) è ammessa.
- Confermata se: almeno 4 punti completi da almeno 3 fonti indipendenti
  (contando anche T3, T4 di P-001 se completi secondo questa definizione).
- Smentita se: meno di 2 punti completi in tutto: la teglia si potrà
  verificare solo con una prova reale (U3).
- Parziale: 2 o 3 punti completi, o 4 da meno di 3 fonti.

## Ricerca

Delegata a un sottoagente `general-purpose`: circa 110 pagine viste
(italiano, inglese, tedesco, francese), 14 ricette nuove tabellate in
[`fonti.md`](fonti.md). Quasi tutte dichiarano il frigo ma scrivono solo
«temperatura ambiente» per la fase dopo il frigo.

## Prototipo

Nessuno.

## Risultati

```
Punti completi secondo la definizione:
  N1  Trezzi (Dissapore)        0,5–1,0% fresco · 2–3 h @ 20–24 → 24 h @ 4–6 → 4–6 h @ 20–24   completo
  N2  PizzaeFocaccia diretto    0,5% fresco · ≈0 → 24 h @ 3–5 → 2–6 h @ ~21                   2–6 h solo in un commento dell'autore
  T4  Trattoria da Martina      0,58% fresco · 0,5–1,5 h (T dell'impasto) → 44 h @ 4 → 3–4 h @ 20–24   20–24 °C solo in un commento
  T3  La Cucina Ignorante       pre-frigo ≈1,7 h senza temperatura                              non completo
  Altre 13 nuove: manca almeno una temperatura (quasi sempre quella dopo il frigo)

Solo testo della ricetta:            1 punto completo (N1)               → < 2
Testo + commenti dell'autore:        3 punti completi da 3 fonti (N1, N2, T4)  → 2–3
```

## Verdetto

`parziale` — con i commenti dell'autore si arriva a 3 punti completi da 3
fonti (sotto i 4 richiesti); contando solo il testo delle ricette i punti
sono 1 e il verdetto sarebbe `smentita`. Il criterio non diceva se i
commenti dell'autore valgono: la scelta di contarli è stata presa dopo, e
il verdetto lo dichiara.

Conclusione per la specifica: i dati pubblicati sulla teglia bastano a un
ordine di grandezza (0,5–1,0% di fresco per 24–44 h di frigo + 2–6 h a
20–24 °C), non a una verifica al ±25%: per la teglia la verifica passa da
una prova reale (U3).

## Verifica indipendente

Non richiesta (I = 2, nessuna decisione D, nessun principio toccato).

## Impatto sulla specifica

- §0: per la teglia il riferimento è l'intervallo di N1, N2, T4, e la
  verifica definitiva è la prova reale.
- §5: dose della teglia nelle fonti complete 0,5–1,0% di fresco.

## Nuove questioni

- Nessuna voce nuova: Q14 (fattore teglia/tonda) si sblocca con questi tre
  punti; U3 diventa necessaria per la teglia.
