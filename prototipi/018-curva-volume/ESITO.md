# P-018 — Curva del volume dell'impasto (tonda)

- **Data**: 2026-12-26
- **Tipo**: ricerca | prototipo
- **Voce di backlog / sezione della specifica**: Q39 / §0 punto 6 (I5), D4, D5, P-009

## Domanda

Il volume relativo di un impasto per tonda nel tempo si può ricavare dalla
legge della dose (D4, D5) senza nuovi coefficienti fino al raddoppio, e che
cosa si può dire dopo?

## Ipotesi e criterio di successo

- Ipotesi (H1): V = 1 + dose · t_eq^k / C, con k = 1,189, cioè a temperatura
  e dose fisse V = 1 + (t / t2)^k, dove t2 è il tempo del raddoppio. Oltre 2×
  la formula non vale: serve un tetto dalle fonti.
- Definizioni: V = volume (o altezza in recipiente a pareti dritte) diviso il
  valore a fine impasto; se la misura parte dopo, la serie si usa ma l'esito
  si riporta a parte; t2 = primo istante con V = 2, interpolato linearmente.
  «Pronto» del simulatore = 2× da fine impasto. P-009 mette invece il segno
  all'uscita dal frigo: `V_barattolo = V(t)/V(uscita)` si riporta sempre, e la
  differenza va in una voce Q (non si decide qui).
- Dati ammessi: serie nel tempo di impasti di frumento con lievito di birra,
  pubblicate (tabella, equazione con coefficienti, grafico letto con errore
  dichiarato). Per la forma (punto 1): almeno 4 punti tra 0,25·t2 e t2, t2
  escluso, distanti al massimo 0,25·t2. Esclusi: lievito madre, senza glutine,
  lievito chimico. Ogni serie ammessa si usa; le escluse si elencano con il
  motivo. Una serie che non arriva a 2× quando H1, a dose e temperatura note,
  lo prevedeva entro la durata misurata conta come fallita al punto 2.
- `serie.csv`: fonte, dose in % di fresco sulla farina (conversioni P-001),
  tipo di lievito, sale, zucchero, temperatura e se è dell'impasto o della
  cella, origine del tempo, ora, V, errore di lettura.
- Dati di taratura: nessuno per H1 (k e C vengono da D4). Se H1 cade al punto
  1, H2 = 1 fino a r·t2, poi 1 + ((t − r·t2)/(t2 − r·t2))^m, stimata sulla
  fonte con più serie, stesse soglie di H1 solo sulle altre fonti.
- Dati di verifica: le serie ammesse, mai usate per D4 e D5.
- Casi ed esaminatore: uno script unico legge `serie.csv`, lo stesso per H1,
  H2 e controlli.
- Ripetizioni: una, misura deterministica. Il punto 1 si ripete con t2 ± errore
  di lettura: se l'esito cambia la serie è «incerta» e non conta tra i sì.
- Garanzie sul banco: il controllo del codice usa `calcola` di `app/modello.js`.
- Revisione del criterio: fatta il 2026-12-26 da un sottoagente nuovo (modello
  della sessione), prima di cercare i dati. Ha trovato 13 difetti; corretti:
  punto 5 identità (tolto dal verdetto), C mai provata (nuovo punto 2), soglia
  di forma larga (0,15 → 0,10, controlli più vicini), serie ferme sotto 2×
  escluse, coppie dose e temperatura troppo vicine, massimi non veri, H2 senza
  soglia, «pronto» diverso da P-009.
- Prova del criterio: i controlli devono cadere al punto 1 (esponenti 0,75 e
  1,75, ritardo 20% poi lineare), al punto 3 (dose senza effetto, esponente
  −1,5) e al punto 4 (temperatura senza effetto); un punto che un controllo supera
  vale no. La retta (esponente 1) dista da H1 al massimo 0,064: la forma non
  può confermare k, e lo si dichiara.

| Punto | Soglia | Esito |
|---|---|---|
| 1 | forma: scarto massimo di V ≤ 0,10 tra 0,25·t2 e t2 in almeno il 75% delle serie ammesse, che sono almeno 4 da almeno 2 fonti, con almeno una riuscita in ciascuna di 2 fonti | no: 1/7 |
| 2 | ora assoluta: t2 previsto (C/dose)^(1/k)/r(T) entro ±25% dell'osservato in almeno il 75% delle serie con dose e temperatura note (almeno 4, da almeno 2 fonti) | no: 1/22 |
| 3 | dose: rapporto dei t2 previsto da dose^(−1/k) entro ±10% in tutte le coppie indipendenti con dose almeno doppia, stessa fonte e temperatura (almeno 2) | no: dati assenti |
| 4 | temperatura: rapporto dei t2 previsto da r(T) entro ±25% in tutte le coppie indipendenti con almeno 10 °C di differenza, stessa fonte e dose (almeno 2) | no: dati assenti |
| 5 | dopo 2×: massimi seguiti da un plateau o da un calo, da almeno 2 fonti; il tetto è il minore dei massimi validi sopra 2× | sì: 4 massimi validi; tetto alla lettera 2,12 |

Controllo del codice, fuori dal verdetto: V integrata a passi sul programma
(frigo, puntata, ambiente) dà «pronto» all'ora di `calcola` entro 1 min sul
banco della tonda. È una coerenza per costruzione (CS9), non un'evidenza.

Verdetto: `confermata` con i punti 1–5 sì; `smentita` se 1 o 2 è no con dati
sufficienti; `non concluso` se mancano i dati per 1 e per 2; `parziale` negli
altri casi. «Dati assenti» vale no.

## Ricerca

Fonti, letture, esclusioni e fonti a pagamento in `ricerca.md` (consultate il
2026-12-26); dati in `serie.csv`: 22 serie da 4 pubblicazioni, 7 da punti
misurati e 15 da un'equazione con coefficienti medi (tesi UC Davis, non
indipendenti). A dosi casalinghe c'è una sola serie: Covino 2023, pizza
napoletana, 0,066% di fresco a 22 °C, https://www.mdpi.com/2304-8158/12/7/1407
(controllata a campione: ricetta, 22 °C, «raddoppiato dopo 16 h»). Le altre
hanno 4–6% di fresco a 28–35 °C, spesso con zucchero.

## Prototipo

Esecuzione: `prototipi/018-curva-volume/run.sh` (uscita intera in `output.txt`)

Scritto ed eseguito da: agente principale, prima di vedere i dati; serie
raccolte da un sottoagente (sonnet). Dopo la prima esecuzione: le figure della
stessa tesi contate come una sola pubblicazione (conteggio), aggiunte H2 (già
nel criterio) e le esplorazioni; nessuna soglia toccata.

Ambiente: Linux, Node v24.22.3, nessuna dipendenza; costanti da `app/modello.js`.

## Risultati

```
punto 1, H1             1/7 serie, 4 fonti: covino 0.161 no; dalvi-secco -0.109 no; ucd-fig17B 0.265 no;
                        ucd-tab11-Bio 0.084 sì; -Ing 0.111 no; -Zen 0.141 no; gally-35 0.105 no
         controlli      0,75: 0/7   1,75: 3/7   ritardo 20%: 3/7   retta: 0/7
punto 2                 covino previsto 17.04 h, rapporto 1.12; dalvi-fresco 1.35; dalvi-secco 0.51;
                        ucd-fig17B 0.14; gally-35 0.16; ... 1/22 (1/7 senza le serie da equazione)
punto 3                 0 coppie
punto 4                 0 coppie
punto 5                 plateau o calo: covino 3.304; dalvi-fresco 4.225; dalvi-secco 3.725; ucd-fig17B 2.121 (un solo punto di calo)
H2 (tarata su UC Davis) r 0.07 m 1.68; verifica covino -0.106; dalvi-secco -0.274; gally -0.102; 3 serie su 4 richieste
esplorazione            forma migliore di covino: r 0, m 1.58, scarto 0.058
                        covino, V osservato - H1 senza normalizzare: 8h -0.10; 12h -0.02; 14h 0.07; 16h 0.17; 18h 0.26
                        barattolo P-009 al forno: 12+6 h 1.76; 24+6 h 1.60; 48+4 h 1.32; 72+6 h 1.32
controllo del codice    176 programmi, scarto massimo 0.25 min
```

## Verdetto

- Verdetto prima della verifica: `smentita`: punti 1 e 2 no con dati
  sufficienti (7 serie e 22, da 4 fonti); 3 e 4 no per dati assenti; 5 sì.
  A dosi casalinghe l'ora del raddoppio regge su una sola serie (+12%), la
  forma no.
- Criterio reinterpretato: no
- Punti falliti: 1 e 2 → H1 sostituita (D24); 1–4 a dosi casalinghe → Q43
- Portata: limitata: 21 serie su 22 hanno il 4–6% di lievito a 28–35 °C, fuori
  dal campo di D4 (0,03–0,4%, 18–26 °C). Limitando ai soli impasti casalinghi
  resterebbe una serie e il verdetto sarebbe `non concluso`. Non dimostra che
  D4 sbagli l'ora in casa (Covino: +12%), né nulla su dose, temperatura e
  frigo (Q43)
- Verdetto: `smentita` — la curva unica senza coefficienti non segue le serie
  pubblicate: né la forma (1/7) né l'ora assoluta fuori dal campo di D4 (1/22)

Alternativa scelta (D24), sostenuta solo in campione da Covino: il volume si
mostra come **fascia** tra 1× e 2×, non come linea: esponente da 1,189 a 1,58 e
ora del raddoppio di D4 ±21% (la dose ±25% di CS1). 15 punti su 17 di Covino
ci stanno (fuori le prime 2 ore, per 0,03–0,05); la fascia è larga fino a 0,54.
Oltre 2× nessun numero: il tetto della regola è 2,12, quindi in pratica il
raddoppio; quel massimo ha un solo punto di calo (senza, il minore è 3,30 di
Covino), ma escluderlo ora sarebbe una scelta a posteriori.

## Verifica indipendente

- Revisori: sottoagente nuovo, modello della sessione (claude-opus-5-6), con
  il criterio e i risultati senza verdetto; Qwen3-4B locale (altra famiglia,
  più debole: vale solo come lettura in più), con il solo testo
- Verdetto dei revisori: `smentita` entrambi — concordi
- Difetti di conteggio: figure della stessa tesi contate come fonti distinte
  (corretto da me prima della verifica). Non corretti perché non cambiano
  l'esito: gally al punto 1 è «incerta», non «no» (al più 2/7); l'esito a
  parte per origine del tempo non è nell'uscita (solo le due Dalvi partono da
  fine impasto; Covino con i 20 min di riposo va a 1,09)
- Difetti di portata: dominio delle dosi, nella riga «Portata» e in Q43

## Impatto sulla specifica

- §0 punto 6: fascia di volume fino a 2×, campo delle dosi, niente oltre 2×
- §10: D24

## Nuove questioni

- Q43 (B): forma e ora a dosi casalinghe, effetto di dose, temperatura, frigo
- Q44 (B): «pronto» = 2× da fine impasto (simulatore) o dall'uscita dal frigo
  (P-009, foglio e stima dell'errore nell'app)? Per il modello un impasto
  puntuale segnerebbe nel barattolo solo 1,32× (48+4 h) – 1,76× (12+6 h)
- Q45 (A): prova dall'inizio alla fine del simulatore (LCA 4 di I5)
