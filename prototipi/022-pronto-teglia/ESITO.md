# P-022 — «Pronto» per la teglia

- **Data**: 2026-12-28
- **Tipo**: ricerca | prototipo
- **Voce di backlog / sezione della specifica**: Q41 / §0 (CS4), §2, §6, D14, D25; prima di C11

## Domanda

Quale segno, da leggere a casa in un solo momento, dice che l'impasto per la
teglia (frigo → staglio in panetti → stesura 1 h prima del forno, U4) è
«pronto», e a quale ora del piano va confrontato?

## Ipotesi e criterio di successo

- Ipotesi (H1): per la teglia «pronto» non è il doppio da fine impasto (D25), che
  con il fattore 3,6 cade già in frigo o poco dopo, ma il **raddoppio dei
  panetti dallo staglio**, letto alla fine dell'appretto, cioè all'ora della
  stesura.
- Alternative: H2, doppio da fine impasto come la tonda; H3, volume in teglia dopo
  la stesura; H4, segno non di volume (bolle, dito, aspetto) o sole ore.
- Fonti: **tutte** le ricette di teglia dei banchi di P-001, P-004 e P-005 (scelte allora
  per dosi e ore, non per questo segno), rilette, più quelle nuove di tre ricerche fissate
  ora e fatte in ogni caso: «pizza in teglia 24 ore frigo panetti appretto ricetta»,
  «pizza in teglia alla romana 48 ore frigo stesura», «roman pizza in teglia cold
  ferment 24 hours dough balls bake»; di ognuna le prime 4 ricette non ancora in elenco,
  nell'ordine dei risultati. Ammesse: metodo diretto, lievito di birra, frigo ≥ 12 h,
  pagina leggibile oggi. Le escluse si elencano con il motivo.
- Gruppi (una voce ciascuno, vale la pagina con più indicazioni): APITER (K8/T4, N23,
  N12 di P-004 solo se parla di teglia); PizzaeFocaccia (K9, K10, T5, T6, N2 di P-005); Trezzi
  (K1, N1, The Great Pizza); Cucina Imperfetta (K7, T2, T10); ziogio (K6, T1); Cucina Ignorante
  (K4, T3); Farina Petra per autore della ricetta; Molino Vigevano (N16, N20); ogni altra pagina da
  sola, salvo dichiari di seguire uno di questi schemi.
- Schema: **con panetto** (staglio o panetto unico dopo il frigo e appretto ≥ 1 h prima
  della stesura, quello dell'app) o **senza** (dal frigo alla teglia). Decidono solo i
  gruppi con panetto; gli altri si riportano a parte.
- Codifica della frase citata: segno (doppio | altro volume | non di volume | solo ore);
  fase (panetto | massa dopo il frigo | teglia); riferimento: per un panetto o un impasto già
  messo in teglia il volume di partenza è quello della formatura; per
  «l'impasto» in genere è «non detto», classe a parte che non conta per H1. Il doppio in
  frigo o prima si annota ma non è un segno del dopo frigo. Con più segni
  conta quello che comanda la stesura (o il forno), gli altri si annotano. Una seconda codifica la fa un sottoagente nuovo
  sulle frasi anonime, senza ipotesi né fonti; un disaccordo vale «non chiaro» e non conta per H1.
- Noto prima: K8 dice «fino al raddoppio» nell'appretto. Le altre pagine non sono state
  rilette. Dati di taratura: nessuno. Ripetizioni: una.
- Revisione del criterio: fatta il 2026-12-28 da un sottoagente nuovo (modello della
  sessione), prima di leggere le pagine: 10 difetti, accolti. I principali: il conto
  sul doppio da fine impasto passava sempre e quello sulla stima dell'errore cadeva
  sempre (ora sono conti fuori dal verdetto); verdetti sovrapposti; fonti dipendenti;
  fonti senza segno fuori dal denominatore; ricerca orientabile; codifica senza riferimento.

| Punto | Soglia | Esito |
|---|---|---|
| 1 | almeno 8 gruppi con panetto ammessi, di cui almeno 5 con un segno (di volume o no) per il dopo frigo | sì: 18 e 7 |
| 2 | tra i gruppi con panetto che danno un segno, almeno il 60% dà il doppio in panetto (H1) | no: 3/7 = 43% (lettura larga 86%) |
| 3 | tra **tutti** i gruppi con panetto ammessi, compresi quelli che danno solo ore, almeno il 40% dà H1 | no: 3/18 = 17% (larga 33%) |
| 4 | in almeno il 75% dei gruppi H1 la stesura è legata al segno (si stende quando è raddoppiato), non solo a un'ora | sì: 3/3 (larga 5/6) |

Verdetto, nell'ordine: `non concluso` se cade 1; `confermata` se 1–4 sono sì; `smentita` se un
altro segno raggiunge il 60% al punto 2, o se H1 sta sotto il 40% al punto 2;
`parziale` negli altri casi. Un sì dice che cosa intendono le ricette per «pronto», non che
la dose × 3,6 ci arrivi all'ora giusta (Q30, C11), né che il segno si legga bene a casa.

Conti fuori dal verdetto (`conto.mjs`), perché il loro esito era prevedibile: programmi N1,
N2, T4 di P-006 e 12 tipici (frigo 24, 48 h a 4 °C × ambiente 3, 4, 6 h × 20, 24 °C), F 2,1, 3,6 e
5,7, m 1,189 e 1,58:
(a) a che ora cade il doppio da fine impasto rispetto alla stesura (forno − 1 h);
(b) volume del panetto alla stesura e ora del suo doppio, con lo staglio che toglie tutto
il gas o nessuno;
(c) quanto sbaglia la stima dell'errore dell'app, (t_eq previsto / t_eq osservato)^k − 1, se la prontezza è
il doppio dei panetti: confronto con (G_prev − G_s)/(G_oss − G_s) − 1 (tutto il gas tolto, G = t_eq^k),
all'ora della stesura, ritardi e anticipi di 0,5, 1 e 2 h; le celle senza senso si contano.
Servono a scegliere che cosa scrivere nel foglio di C11.

## Ricerca

Citazioni, esclusioni e URL (consultati il 2026-12-28) in `ricerca.md`; le due
codifiche in `frasi.json`. Prima codifica: agente principale; seconda, cieca:
sottoagente nuovo (modello della sessione), con le sole frasi. 23 passi: due
disaccordi, nessuno sul segno.

## Prototipo

Esecuzione: `./run.sh` (Node 24.22.3, nessuna dipendenza, nessuna rete);
`conta.mjs` conta i punti, `conto.mjs` fa i conti fuori dal verdetto con
`app/modello.js`. Scritto ed eseguito da: agente principale.

## Risultati

Diciotto gruppi con panetto. Undici danno solo ore. Sette danno un segno: sei il
doppio nell'appretto, uno la temperatura (da 4 a 16 °C). Nessuno dà il doppio
da fine impasto. Tra i sei, tre parlano del pezzo formato (PizzaeFocaccia fa
segnare il contenitore) e tre dicono «l'impasto», e il criterio li esclude da H1.

```
lettura stretta (decide): 1 sì | 2 3/7 = 43% no | 3 3/18 = 17% no | 4 3/3 = 100% sì
lettura larga:            1 sì | 2 6/7 = 86% sì | 3 6/18 = 33% no | 4 5/6 = 83% sì
```

Conti, 15 programmi, staglio all'uscita dal frigo, dose × 3,6, m 1,189 (in `output.txt` anche
F 2,1 e 5,7 e m 1,58; ore rispetto alla stesura):

```
(a) 2x da impasto: da -25.6 a -2.8 h, sempre prima della stesura, in 12 programmi già in frigo
(b) panetto alla stesura: gas tolto 1.96 … 3.44x, tenuto 1.31 … 2.51x
    suo 2x: gas tolto da -2.8 a +0.1 h, tenuto da -1.6 a +4.2 h; entro 1 h dalla stesura 6/15 e 6/15
(c) errore di dose, scarto -1 h: app 11 … 32 % | panetti 26 … 107 %
                    scarto +1 h: app -20 … -9 % | panetti -35 … -18 %
```

## Verdetto

- Verdetto prima della verifica: `parziale`: 1 e 4 sì, 2 e 3 no nella lettura
  stretta; nella larga cade solo il 3
- Criterio reinterpretato: no; la lettura larga è solo riportata
- Punti falliti: 2 e 3 → Q49: il doppio dei panetti si annota in C11 come
  osservazione, non come definizione provata
- Portata: limitata: dice che cosa scrivono le ricette, non che cosa dà una pizza
  migliore; 11 gruppi su 18 danno solo ore; nessuno usa una spia a parte;
  il margine da `smentita` è di un gruppo (PizzaeFocaccia dice da 2 a 3 volte:
  codificata «altro volume» porterebbe il punto 2 al 29%)
- Verdetto: `parziale` — il doppio nell'appretto è il segno di volume più
  scritto, ma la maggior parte delle ricette si affida alle ore

Scelta per C11 (D28): segnare il contenitore di **un panetto vero** alla formatura e
annotare volume alla stesura e ora del 2×, come fa PizzaeFocaccia; niente spia
schiacciata. «Pronto» = almeno 2×, da provare insieme al giudizio sulla pizza. Con
la dose × 3,6 il modello non prevede il 2× alla stesura (conto b), quindi dal
raddoppio non si corregge la dose.

## Verifica indipendente

- Revisore: sottoagente nuovo, modello della sessione; ha ricevuto ESITO fino a
  «Risultati» con la colonna esito vuota, codice, output e pagine scaricate
- Verdetto del revisore: `parziale` — concorde su tutti i punti
- Difetti di conteggio: il 2× da fine impasto cade in frigo in 12 programmi, non 13
  (corretto nel testo; `output.txt` era giusto). Citazioni dei «doppio» e degli 11
  «solo ore» ritrovate sulle pagine, nessun segno sfuggito tra i secondi
- Difetti di codifica, che non cambiano il verdetto: aggiunte in `ricerca.md` tre frasi
  mancanti e una pagina con lievito madre; Una Famiglia in Cucina è in sostanza una
  tonda (senza, punto 3 = 3/17); The Fresh Loaf e Bake-Street hanno frasi quasi
  uguali e codici diversi per la stesura (con «no», punto 4 = 2/3, no)
- Difetti di portata: nella riga «Portata» e in Q49. Il conto (c) presume il 2×
  proprio alla stesura, che (b) non conferma: non serve a correggere la dose.
  Per questo il foglio usa un panetto vero e non la spia

## Impatto sulla specifica

- §0 (misura di CS4), §2 «Pronto» per la teglia; §11
- §10: D28; foglio di P-019 con la parte per la teglia

## Nuove questioni

- Q49 (B, rinviata a U3): il 2× dei panetti su un impasto vero di teglia, la sua ora, e la
  stima dell'errore dell'app per la teglia. Nella change C11
