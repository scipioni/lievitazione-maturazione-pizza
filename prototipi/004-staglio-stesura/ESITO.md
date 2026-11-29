# P-004 — Orari di staglio e stesura

- **Data**: 2026-11-28
- **Tipo**: ricerca
- **Voce di backlog / sezione della specifica**: Q8 / §7

## Domanda

Esiste una regola, espressa con i nostri ingressi (ore in frigo, ore e
temperatura ambiente, tipo di pizza), che dà l'ora di staglio (tonda e
teglia) e di stesura (teglia) in accordo con le ricette pubblicate, nel
programma impasto → frigo subito → ambiente → forno?

## Ipotesi e criterio di successo

- Ipotesi: lo staglio avviene a un tempo fisso o proporzionale dopo l'uscita
  dal frigo (o, per tonda, a una frazione della fase ambiente), e la stesura
  in teglia a un tempo fisso prima del forno.
- Confermata se: per ognuno dei tre eventi (staglio tonda, staglio teglia,
  stesura teglia) (1) almeno 3 fonti indipendenti con frigo seguito da
  ambiente danno l'orario, e (2) una regola unica per evento riproduce gli
  orari di almeno l'80% di quelle fonti entro 1 h.
- Smentita se: per almeno un evento le fonti si dividono in pratiche
  incompatibili con una regola unica (per esempio metà prima e metà dopo il
  frigo) e nessuna regola arriva al 50% entro 1 h.
- Parziale: ogni altro caso.
- Le ricette che fanno staglio **prima** del frigo contano come fonti, ma
  sono incompatibili con D2 (frigo subito dopo l'impasto): se sono la
  maggioranza per un evento, nasce una domanda U.

## Ricerca

Delegata a un sottoagente `general-purpose`: 41 righe (K1–K12 fonti già
note, N1–N32 nuove; N31–N32 non verificate) in [`fonti.md`](fonti.md).
Solo K5, N3, N12, N22 mettono in frigo davvero subito; le altre dopo 40 min–6 h
a temperatura ambiente. Sette fonti di tonda fanno lo staglio **prima** del
frigo (K11, N8, N9, N10, N11, N14, N27).

## Prototipo

Nessuno. Regole candidate (A = ore a temperatura ambiente dopo il frigo,
staglio e stesura in ore dall'uscita dal frigo o prima del forno), applicate
alle fonti che danno il dato, escluse le non verificate:

- staglio tonda: s = max(0, A − 6) (staglio all'uscita, appretto al massimo 6 h);
- staglio teglia: all'uscita dal frigo (0 h);
- stesura teglia: 1 h prima del forno.

Un intervallo nella fonte (per esempio 2–4 h) è contato due volte: «entro
1 h» se l'intervallo tocca la finestra ±1 h (lettura larga), e con il punto
medio (lettura stretta). Il criterio non specificava come trattarli.

## Risultati

```
Staglio tonda, s = max(0, A − 6). Fonti con frigo → ambiente e staglio dopo il frigo: 10
  K1 A 4–6, s dopo frigo → 0 ✓   K2 A≈6, s≈0 ✓   K3 s 10 min ✓   K5 s 0 ✓
  N1 A 6,5 → 0,5, oss. 0 ✓   N2 s 0 ✓   N3 s 0 ✓   N15 A 3–6 → 0 ✓
  N4 A ≥7 → 1, oss. 3 ✗      N12 massa, s 0,5–3, A n.d. → larga ✓ / stretta ✗
  larga 9/10 = 90%   stretta 8/10 = 80%                      soglia 80% → ✓
  Staglio prima del frigo: 7 fonti (minoranza, 7 contro 10)

Staglio teglia, s = 0. Fonti con staglio dopo il frigo: 9
  K4 0,5 ✓  K8 0 ✓  K9 dopo frigo ✓  K10 ≥0,25 ✓  N19 dopo frigo ✓  N20 0 ✓
  N23 0 ✓  N25 0,2 ✓  N24 3 ✗
  8/9 = 89%                                                   ✓
  Senza staglio (impasto unico in teglia): N16, N17, N18, N22, N26

Stesura teglia, 1 h prima del forno. Fonti con il dato: 10
  K4 1 ✓  K10 0–1 ✓  N16 0,5–0,7 ✓  N17 1 ✓  N18 ≈0 ✓  N24 ≈0 ✓  N26 0,5 ✓
  K6 2–4 (larga ✓, stretta 3 ✗)  N25 2–3 (larga ✓, stretta 2,5 ✗)  N22 ≥5 ✗
  larga 9/10 = 90%   stretta 7/10 = 70%                       stretta < 80% ✗
  Le stesure lontane dal forno (K6, N22, N25) sono impasti messi in teglia
  quasi subito dopo il frigo, con lunga lievitazione in teglia.

Durata minima della fase ambiente nelle fonti: tonda 3–4 h (dopo staglio
all'uscita), teglia 1,5–2 h; temperatura al cuore richiesta prima della
stesura o del forno: ≥ 15–19 °C (K8, N12, N13).
```

## Verdetto

`parziale` — lo staglio della teglia all'uscita dal frigo regge (8/9, 6/7
sulle sole fonti con il dato in ore); lo staglio della tonda all'uscita
regge solo escludendo le 7 fonti con staglio prima del frigo e contando
fonti senza dato (75–90% secondo la lettura; 47–53% se le 7 restano nel
denominatore, come diceva il criterio); la stesura della teglia è bimodale e
una regola unica arriva al 70% con la lettura stretta.

## Verifica indipendente

- Revisore: sottoagente `general-purpose`, Claude Sonnet 5.5; ha ricevuto
  ESITO fino a «Risultati» e `fonti.md`, non il verdetto.
- Verdetto del revisore: `parziale` — concorde.
- Difetti segnalati e come sono stati risolti:
  - esclusione delle 7 fonti con staglio prima del frigo non dichiarata come
    deviazione dal criterio; alla lettera la tonda sta al 47–53%, al confine
    con la smentita. Accolto nel verdetto; la pratica alternativa diventa la
    domanda U4.
  - K1, K2, K9, N19 contati come colpi senza ore osservate; N5, N6, N7
    omessi senza motivo; lettura larga degli intervalli troppo generosa.
    Accolto: vale la lettura stretta.
  - regole ricavate e provate sugli stessi dati; la tonda è di fatto
    «staglio = 0» perché A ≤ 6,5 h nelle fonti. Annotato: regole provvisorie.
  - stesura bimodale (panetto con appretto → stesura 0–1 h prima del forno;
    impasto in teglia subito → 2–5 h in teglia): serve un'informazione in più
    (domanda U4).
  - quasi nessuna fonte mette in frigo davvero subito: nuova voce Q16.

## Impatto sulla specifica

- §7: regole provvisorie di staglio e stesura, avvisi sulla durata minima
  della fase ambiente; due pratiche di stesura (U4).
- §10: D6 staglio della teglia all'uscita dal frigo.

## Nuove questioni

- Q16: fase a temperatura ambiente prima del frigo (impastamento, pieghe:
  40 min–6 h nelle fonti) e suo peso nel modello.
- U4: pratica per tonda (staglio prima o dopo il frigo) e per la teglia
  (panetto poi stesura, oppure stesura subito dopo il frigo).
- Q4 risale a B: le fonti chiedono un cuore a ≥ 15–19 °C prima di stesura o
  forno, cioè un tempo minimo dopo il frigo.
