# P-008 — Prova dall'inizio alla fine

- **Data**: 2026-11-28
- **Tipo**: prototipo
- **Voce di backlog / sezione della specifica**: Q13 / §0, §4–§7 (LCA 4)

## Domanda

Dal modulo completo (§4) al piano completo, nella PWA **senza rete**, il
calcolatore dà dosi e orari entro le tolleranze di §0 su tutto il banco di
riferimento, per tonda e teglia?

## Ipotesi e criterio di successo

- Ipotesi: la PWA di P-007 estesa con tutti gli ingressi di §4, il modello di
  §5–§6 e le regole di §7 (bozza 13) basta, senza altri componenti.
- Esecuzione: Chromium headless con Playwright; prima visita in rete, poi
  rete disattivata e ricaricamento; ogni caso del banco si inserisce nel
  modulo dalla pagina (eventi `input`) e si legge il piano dal DOM.
- Banco e tolleranze (fissati qui, prima dei risultati):
  1. **Offline**: pagina controllata dal service worker, nessuna richiesta
     verso la rete dopo lo spegnimento, ogni caso calcolato.
  2. **Piano completo** in ogni caso: farina, acqua, sale, olio, lievito
     fresco, secco attivo, istantaneo, orari di uscita dal frigo, staglio,
     stesura (solo teglia) e forno; farina + acqua + sale + olio + lievito
     fresco = impasto entro 1 g.
  3. **Dose tonda**: le 21 righe De Santis (M1–M9, banco P-001) entro ±25%;
     e per i due schemi con almeno due altre fonti complete la dose sta nel
     min–max di quelle fonti e di De Santis: 24 h @ 22 °C solo ambiente
     (AVPN A2 0,018, Craig K1 0,039, De Santis 0,04 → 0,018–0,04) e
     8 h @ 23 °C solo ambiente (AVPN A1 0,083–0,094, De Santis 0,16 a 22 °C,
     pizza2calc Z2 0,22 → 0,083–0,22).
  4. **Dose teglia**: le 3 ricette complete N1, N2, T4 (P-005) inserite come
     frigo + ambiente con i valori centrali (la fase prima del frigo non
     esiste nel programma, D2, e si toglie) danno una dose dentro 0,5–1,0%
     di fresco (min–max delle fonti complete).
  5. **Orari**, ciascun evento con almeno l'80% dei casi entro 1 h
     dall'orario della fonte (lettura stretta: punto medio degli intervalli;
     esclusi i casi con pratiche fuori ambito per D2 o U4):
     - staglio tonda: 21 righe De Santis (solo ambiente: dopo 30 min di
       puntata; con frigo: all'uscita, «impasto ancora freddo») + 7 fonti di
       P-004 con le ore (K3, K5, N1, N2, N3, N4, N15);
     - staglio teglia: K4, K8, K10, N20, N23, N24, N25 (P-004) + N1, N2 (P-005);
     - stesura teglia (panetto con appretto, U4): K4, K10, N16, N17, N18,
       N24, N26 (P-004).
- Confermata se valgono 1–5.
- Parziale se valgono 1 e 2 ma non tutte le altre dopo al più 3 approcci; un
  approccio può cambiare solo regole provvisorie (§5 fattore teglia, §7
  staglio tonda), mai le tolleranze, e cambiarle sugli stessi dati del banco
  si dichiara.
- Smentita se 1 o 2 falliscono dopo 3 approcci.

## Prototipo

Esecuzione: `./run.sh` (usa playwright-core installato in
`../007-pwa-offline`).

## Risultati

Approccio 1: regole di §7 come nella bozza 13 (staglio tonda all'uscita, o a
A − 6 h se A > 6 h).

```
3. tonda De Santis entro ±25%: 21/21 errore max 12.6%
   24 h @ 22 °C: 0.044 ∈ 0,018–0,04 false | 8 h @ 23 °C: 0.143 ∈ 0,083–0,22 true
4. teglia N1 0.63% · N2 0.87% · T4 0.63% — tutte dentro 0,5–1,0
5. staglio tonda: 12/28 43% < 80% — fuori: le 9 righe De Santis solo ambiente
   con A ≥ 8 h (modello 2–18 h, fonte 0,5 h), le 6 righe con frigo e A = 8 h
   (modello 2 h dopo l'uscita, fonte all'uscita), N4
5. staglio teglia: 8/9 89% (fuori N24)   stesura teglia: 7/7 100%
2. piano completo: 49/49 casi   1. offline: controllata dal SW, richieste fallite 0
```

Approccio 2: staglio tonda all'uscita dal frigo; senza frigo dopo 30 min
dall'impasto (regola cambiata sugli stessi dati del banco: lo si dichiara).
Il punto 3 dipende dal modello di D4/D5, che il criterio non permette di
cambiare: nessun terzo approccio.

```
1. offline: controllata dal service worker true
3. tonda De Santis entro ±25%: 21/21 errore max 12.6%
   24 h @ 22 °C: 0.044 ∈ 0,018–0,04 false | 8 h @ 23 °C: 0.143 ∈ 0,083–0,22 true
4. teglia N1 dose 0.63% · N2 0.87% · T4 0.63% — dentro 0,5–1,0
5. staglio tonda: 27/28 96% ≥ 80% — fuori: N4 (modello 12, fonte 15)
5. staglio teglia: 8/9 89% ≥ 80% — fuori: N24 (modello 36, fonte 39)
5. stesura teglia: 7/7 100% ≥ 80%
2. piano completo: 49/49 casi
1. offline: richieste fallite 0 | casi calcolati 49
esempio (teglia N1): 538 g | 431 g | 11.8 g | 16.1 g | 3.4 g | 1.4 g | 1.1 g
  {"impasto e frigo":0,"uscita dal frigo":24,"staglio":24,"stesura":28,"forno":29}
  dose della teglia incerta (fattore 3,6 provvisorio, fonti da 2 a 6 volte)
ESITO punti 1–5: NON tutti soddisfatti
```

Note: il fattore 3,6 della teglia è stato stimato (P-006) sulle stesse tre
ricette del punto 4, allora con la fase prima del frigo: il punto 4 non è
una verifica indipendente. Output completo in `output.txt`.

## Verdetto

`parziale` — offline e piano completo valgono in tutti i 49 casi (punti 1,
2); la teglia sta in 0,5–1,0% (punto 4, non indipendente: F stimato sulle
stesse ricette); gli orari passano dopo l'approccio 2 (punto 5: 96%, 89%,
100%). Fallisce il punto 3 in un solo controllo: 24 h @ 22 °C senza frigo dà
0,044% contro un massimo delle fonti di 0,04%, che è proprio il valore De
Santis (errore +10%, dentro il ±25% contro De Santis). Il controllo «dentro
il min–max» è più stretto del ±25% quando la fonte primaria sta al bordo
dell'intervallo: come leggerlo è una decisione dell'utente (U5).

## Verifica indipendente

- Revisore: sottoagente `general-purpose`, Claude Sonnet 5.5; ha ricevuto
  ESITO fino a «Risultati», codice, output e fonti, non il verdetto; ha
  rieseguito `run.sh` ottenendo lo stesso output dell'approccio 2.
- Verdetto del revisore: `parziale` — concorde.
- Difetti segnalati e come sono stati risolti:
  - circolarità: C tarata sulle 12 righe De Santis solo ambiente, F sulle
    stesse ricette del punto 4, regole di staglio e stesura ricavate dal
    banco. Annotato: la prova verifica l'integrazione (modulo → piano
    offline), non la bontà del modello; la validazione resta l'impasto reale
    (U3).
  - punto 2 debole: somma controllata sui valori non arrotondati, orari letti
    da `data-h` e non dal testo mostrato (`ora()` non provata). Annotato per
    l'implementazione (Q9).
  - N18 e N24 della stesura passano con scarto esattamente 1 h; N20 inserito
    con ambiente 2 h invece di ≈ 1 (lo staglio non dipende da A, nessun
    effetto); N2 con frigo 24 h non dichiarato dalla fonte; il controllo a
    24 h usa 22 °C contro AVPN a 23 °C. Annotati.
  - l'approccio 1 non si riesegue dal codice attuale: differisce per una
    riga (`Math.max(0, i.ha - 6)` nello staglio della tonda), il suo
    output è in `output.txt`.
  - offline controllato solo con `requestfailed` e il controllo del service
    worker; niente HTTPS né telefono vero (Q17).

## Impatto sulla specifica

- §7: staglio tonda all'uscita dal frigo; senza frigo dopo 30 min
  dall'impasto (tolta la regola A − 6 h); nuova D8.
- §0: la lettura del controllo min–max diventa U5, provvisoria.
- §3: prova dall'inizio alla fine offline [verificato: P-008] su Chromium.

## Nuove questioni

- U5: il controllo «dentro il min–max delle altre fonti» si applica con la
  stessa tolleranza ±25%?
