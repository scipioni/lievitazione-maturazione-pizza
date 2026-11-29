# P-003 — Temperatura e somma di frigo e ambiente come tempo equivalente

- **Data**: 2026-11-28
- **Tipo**: prototipo
- **Voce di backlog / sezione della specifica**: Q2 / §6

## Domanda

Un modello «tempo equivalente a 20 °C» (ogni fase pesata con una velocità
relativa r(T)) più la legge di potenza di P-002 (dose = C · t_eq^−1,19)
predice le dosi della fonte primaria per i programmi frigo 4 °C → ambiente,
senza tarare nulla sulle righe con frigo?

## Ipotesi e criterio di successo

- Ipotesi: con r(T) stimato solo dalle righe solo-ambiente, oppure preso
  dalla letteratura, il modello predice le righe con frigo.
- Modelli provati (al più tre):
  - A: Q10 unico, stimato sulle righe De Santis solo-ambiente (M1–M6),
    estrapolato a 4 °C;
  - B: curva di Craig/Gänzle (velocità relativa da banco.md, nessun
    parametro tarato), solo C e k da M1–M6;
  - C: come A ma con il rapporto r(4)/r(20) tarato sulle righe con frigo
    (in-sample, solo diagnostico).
- Confermata se: A o B predice **tutte** le 9 righe De Santis con frigo
  (M7–M9: 18/40/64 h @ 4 °C + 6/8/8 h @ 18/20/22 °C) entro ±25%, e le righe
  solo-ambiente entro ±10%.
- Smentita se: né A né B predice le righe con frigo entro ±50%.
- Parziale: ogni altro caso (per esempio solo C ci riesce, o A/B tra 25% e 50%).
- Controllo secondario (non decide il verdetto): Craig K2–K3 (48/72 h @ 4 °C).

## Prototipo

Esecuzione: `uv run modello.py`

Ambiente: Python standard library, nessuna dipendenza.

## Risultati

```
Q10 stimato su righe solo-ambiente: 2.55

== A  Q10=2.55: r(4)/r(20) = 0.224, r(26)/r(20) = 1.75
  ambiente: errore max 12.6%
  frigo [(4, 18), (18, 6)]: dose 0.27 modello 0.181 errore -33.1%
  frigo [(4, 18), (20, 6)]: dose 0.21 modello 0.159 errore -24.3%
  frigo [(4, 18), (22, 6)]: dose 0.16 modello 0.138 errore -13.5%
  frigo [(4, 40), (18, 8)]: dose 0.16 modello 0.094 errore -41.2%
  frigo [(4, 40), (20, 8)]: dose 0.12 modello 0.085 errore -29.1%
  frigo [(4, 40), (22, 8)]: dose 0.10 modello 0.076 errore -23.8%
  frigo [(4, 64), (18, 8)]: dose 0.13 modello 0.066 errore -49.1%
  frigo [(4, 64), (20, 8)]: dose 0.10 modello 0.061 errore -38.6%
  frigo [(4, 64), (22, 8)]: dose 0.08 modello 0.056 errore -29.5%
  frigo: errore max 49.1%
  Craig: -61%, -62%

== B  Craig/Gänzle: r(4)/r(20) = 0.114, r(26)/r(20) = 1.89
  ambiente: errore max 9.8%
  frigo [(4, 18), (18, 6)]: dose 0.27 modello 0.260 errore -3.7%
  frigo [(4, 18), (20, 6)]: dose 0.21 modello 0.211 errore +0.6%
  frigo [(4, 18), (22, 6)]: dose 0.16 modello 0.172 errore +7.3%
  frigo [(4, 40), (18, 8)]: dose 0.16 modello 0.148 errore -7.3%
  frigo [(4, 40), (20, 8)]: dose 0.12 modello 0.125 errore +3.8%
  frigo [(4, 40), (22, 8)]: dose 0.10 modello 0.104 errore +4.1%
  frigo [(4, 64), (18, 8)]: dose 0.13 modello 0.114 errore -12.6%
  frigo [(4, 64), (20, 8)]: dose 0.10 modello 0.099 errore -1.4%
  frigo [(4, 64), (22, 8)]: dose 0.08 modello 0.085 errore +6.1%
  frigo: errore max 12.6%
  Craig: -37%, -32%

== C  r(4) libero = 0.103: r(4)/r(20) = 0.103, r(26)/r(20) = 1.75
  ambiente: errore max 12.6%
  frigo [(4, 18), (18, 6)]: dose 0.27 modello 0.251 errore -7.1%
  frigo [(4, 18), (20, 6)]: dose 0.21 modello 0.212 errore +1.1%
  frigo [(4, 18), (22, 6)]: dose 0.16 modello 0.179 errore +11.6%
  frigo [(4, 40), (18, 8)]: dose 0.16 modello 0.146 errore -8.6%
  frigo [(4, 40), (20, 8)]: dose 0.12 modello 0.127 errore +5.7%
  frigo [(4, 40), (22, 8)]: dose 0.10 modello 0.109 errore +9.0%
  frigo [(4, 64), (18, 8)]: dose 0.13 modello 0.114 errore -12.1%
  frigo [(4, 64), (20, 8)]: dose 0.10 modello 0.102 errore +1.7%
  frigo [(4, 64), (22, 8)]: dose 0.08 modello 0.090 errore +11.9%
  frigo: errore max 12.1%
  Craig: -34%, -27%
```

## Verdetto

`confermata` — il modello B (curva di Craig/Gänzle per r(T), C e k dalle sole
righe ambiente) predice le 9 righe con frigo della fonte primaria entro il
12,6% e le righe ambiente entro il 9,8%. Un Q10 unico (A) estrapolato a 4 °C
sbaglia fino al 49%: sopravvaluta il frigo (r(4)/r(20) 0,22 contro 0,11).
Portata limitata alla fonte primaria: Craig K2–K3 resta a −32/−37%, per il
suo k diverso (P-002).

## Verifica indipendente

- Revisore: sottoagente `general-purpose`, Claude Sonnet 5.5; ha ricevuto
  ESITO fino a «Risultati», codice e output, non il verdetto.
- Verdetto del revisore: `confermata` alla lettera, con portata limitata
  alla tabella De Santis — concorde.
- Difetti segnalati e come sono stati risolti:
  - 9 righe = 3 programmi × 3 temperature: sul frigo si prova di fatto un
    solo parametro, r(4)/r(20) ≈ 0,10–0,11. Annotato.
  - margine ambiente 9,8% contro 10%, dentro l'arrotondamento dei dati.
    Annotato.
  - curva da Gänzle (*C. milleri*), non da *S. cerevisiae*; nessun modello
    del raffreddamento del panetto: resta Q4.
  - la curva era nota quando le righe con frigo erano già visibili: scelta
    non del tutto cieca, ma nessun parametro tarato su di esse.
  - le tabelle in istantaneo (frigo 3–6 volte più alto) non sono provate:
    coerente con U2 (fonte primaria).

## Impatto sulla specifica

- §6: tempo equivalente a 20 °C con r(T) di Craig/Gänzle
  **[verificato: P-003]**; Q10 unico scartato.
- §10: D5.

## Nuove questioni

- Nessuna voce nuova; Q4 (transitorio del frigo) resta aperta con priorità B.
