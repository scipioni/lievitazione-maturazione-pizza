# P-015 — Dose con la puntata: ricette con le temperature

- **Data**: 2026-12-15
- **Tipo**: ricerca e prototipo (secondo approccio a Q31 dopo P-014)
- **Voce di backlog / sezione della specifica**: Q31 (incremento I4; §6, §7)

## Domanda

Le ricette di tonda che dichiarano le temperature (libri, manuali, schede di
scuole, resoconti misurati) confermano che la puntata si somma al tempo
equivalente come le altre fasi?

## Ipotesi e criterio di successo

- Ipotesi:
  - H1: la puntata si somma al tempo equivalente come ogni altra fase,
    t_eq = h_p·r(T_p) + h_f·r(T_f) + h_a·r(T_a) (D5 senza termini nuovi);
    le pieghe non cambiano la dose;
  - H2: le fonti autorevoli (mulini, scuole, disciplinari) concordano su una
    puntata di circa 0,5–2 h a temperatura ambiente e su 2–4 serie di pieghe
    a intervalli di 15–30 min, di più con idratazione più alta, e spiegano
    che migliorano la tenuta del glutine e quindi l'alveolatura.
- Dati di taratura: nessuno. Il modello non si ritocca: costanti di
  `app/modello.js` (C, K, r(T)) così come sono. Le righe De Santis su cui è
  tarato C contano la puntata di 30 min dentro le ore ambiente (staglio dopo
  30 min della fase): C non ha assorbito una puntata in più.
- Dati di verifica: **insieme A**, ricette di **tonda** pubblicate trovate
  in questa iterazione, mai entrate nel banco né viste in P-014 (le 28
  righe e le fonti di `../014-puntata-pieghe/ricerca.md` sono escluse); valgono
  anche i resoconti di impasti con le temperature misurate (forum, schede
  di corsi), purché diano dose, ore e temperature: dose e tipo di lievito, ore
  delle tre fasi (puntata ≥ 30 min, frigo, ambiente dopo il frigo),
  temperature delle fasi a temperatura ambiente (un intervallo vale il
  centro; un minimo come «≥ 1 h» esclude la ricetta). Frigo senza
  temperatura: 4 °C. Al più 2 ricette per fonte (le prime due della tabella
  di ricerca). Contano per i punti 2 e 3 solo le ricette in cui la puntata
  vale almeno il 20% di t_eq (con peso 1).
  La teglia non è verifica: il fattore 3,6 è tarato (P-006) con la puntata
  dentro t_eq; le ricette di teglia trovate si riportano e non contano.
  **Insieme B**: R1 del banco (l'unica tonda con puntata e temperature
  complete), solo come controllo di coerenza: le sue distanze dal modello
  sono note da P-008 e dalla revisione del criterio.
- Casi ed esaminatore: casi mai usati per tarare; un solo esaminatore, lo
  script `../014-puntata-pieghe/verifica.mjs`, lo stesso di P-014, scritto prima di leggere i dati di A, che importa
  `app/modello.js` (il percorso del prodotto per il calcolo) e aggiunge
  solo il termine della puntata con il suo peso w.
- Ripetizioni: una, misura deterministica.
- Garanzie sul banco: il calcolo del prodotto (`velocita`, `C`, `K`,
  `TIPI`); l'interfaccia non c'è ancora per la puntata.
- Revisione del criterio: è il criterio di P-014, rivisto prima della sua
  esecuzione da un sottoagente nuovo (difetti e correzioni in
  `../014-puntata-pieghe/ESITO.md`); cambia solo l'origine dell'insieme A.
  P-014 non è arrivato a valutare i punti 2–5, quindi nessun esito ha
  guidato questa copia.
- Prova del criterio: il punto 2 deve fallire con la dose moltiplicata e
  divisa per 1,5.

Errore di una ricetta: ln(previsto/dichiarato) sulla dose di lievito fresco
equivalente (conversioni di P-001). Peso della puntata: t_eq(w) =
w·h_p·r(T_p) + h_f·r(T_f) + h_a·r(T_a); w stimato su una griglia 0–3 (passo
0,05) con una scala libera (il minimo dei quadrati di ln dichiarato −
ln C' + K·ln t_eq(w), C' libero), così la distorsione delle fonti finisce in
C' e non in w.

| Punto | Soglia | Esito |
|---|---|---|
| 1 | A: almeno 10 ricette di tonda complete da almeno 5 fonti (al più 2 per fonte), di cui almeno 5 con la puntata ≥ 20% di t_eq | no |
| 2 | Sulle ricette di A che contano, modello con w = 1 e costanti del prodotto: mediana dell'errore con segno tra −ln 1,25 e +ln 1,25, mediana del valore assoluto ≤ ln 1,25, al più una ricetta fuori da un fattore 2; lo stesso controllo fallisce con la dose × 1,5 e con la dose ÷ 1,5 | no |
| 3 | Sulle stesse ricette, con scala libera: somma dei quadrati con w = 1 minore di quella con w = 0, e w stimato tra 0,5 e 2 | no |
| 4 | Puntata e pieghe: una regola (durata della puntata, numero e intervallo delle pieghe, per tipo e idratazione) scritta dalle fonti dei **mulini**; verificata su almeno 2 altre fonti autorevoli (scuole, manuali, disciplinari), ognuna con valori dentro la regola; le durate di puntata della regola stanno nell'intervallo delle puntate delle ricette che contano al punto 2 | no |
| 5 | Almeno 2 fonti indipendenti spiegano l'effetto di puntata e pieghe sulla struttura (glutine, gas, alveolatura), di cui almeno una primaria (manuale tecnico o articolo con dati) | no |

Confermata se 1–5 valgono; smentita se vale 1 e w stimato < 0,25 (la
puntata non conta come le altre fasi); parziale se vale 1 ma non tutti gli
altri (ogni punto fallito diventa una voce Q o un rischio da accettare); non
concluso se il punto 1 fallisce.


## Ricerca

Due sottoagenti `general-purpose` in parallelo (intermedio, `sonnet`):
fonti italiane (libri, scuole, riviste, pizzaioli, forum; circa 80 passi) in
`ricerca-it.md`, fonti inglesi, francesi e tedesche (forum, Reddit, libri,
siti di protocolli; circa 80 passi) in `ricerca-en.md`. Ostacoli dichiarati:
Google Libri bloccato (quota e controllo antirobot), pizzamaking.com e
Reddit con 403, un archivio di Reddit fermato dal limite di richieste (non
aggirato). Controllo a campione mio: Teigformel riaperta, valori come in
tabella e temperatura dopo il frigo n.d. (solo esempi stagionali); Spice
(Concilio) mi risponde 403, non verificata.

## Prototipo

Esaminatore: `../014-puntata-pieghe/verifica.mjs`, non eseguito sui dati:
il punto 1 si decide contando le ricette complete, e non vale.

## Risultati

Punto 1, ricette di tonda con ore e temperature dichiarate in tutte e tre le
fasi, lettura severa:

```
fonte                      esito
Concilio (Spice, utenti)   completa: 2 g secco/1000 g, 3 h @18-19, 18 h @6, 7 h @18-19 (pagina 403 per me)
MaterPro (scheda tecnica)  esclusa: «1/2 ore» ambiguo (30 min o 1-2 h); impasto con miglioratore
Teigformel                 esclusa: dopo il frigo 2,5-3,5 h senza temperatura (solo esempi 18 e 26 °C)
La Cuisine Ensemble        esclusa: dopo il frigo «almeno 4 h» (un minimo) e 30-60 min senza °C
altre 20 righe             escluse: almeno una fase con «temperatura ambiente» senza numero
→ insieme A di tonda: 1 ricetta (soglia 10 da 5 fonti); ammettendo le tre escluse: 4 da 4 fonti
```

Punto 4: nessuna scuola o manuale con lo schema delle pieghe (Dough Academy
misura la puntata sul volume, +20%; le schede dei corsi danno solo il
programma). Punto 5: nessuna fonte primaria nuova.

## Verdetto

- Verdetto prima della verifica: `non concluso`, punto 1 non valido (1
  ricetta contro 10).
- Criterio reinterpretato: no.
- Punti falliti: 1 (Q31), 2 e 3 (non valutabili), 4 e 5 (Q32).
- Portata: limitata: libri e forum principali non leggibili da qui
  (Google Libri, pizzamaking.com, Reddit).
- Verdetto: `non concluso` — dopo due ricerche (P-014, P-015, circa 50
  fonti) le ricette pubblicate con la puntata non dichiarano quasi mai le
  temperature di tutte le fasi: la dose con la puntata si verifica solo con
  un impasto reale misurato.

## Verifica indipendente

- Revisore: sottoagente nuovo, Opus 5.5 (modello della sessione); ha
  ricevuto ESITO fino a «Risultati» e i due file di ricerca, non il verdetto.
  Il modello locale di un'altra famiglia non è stato usato di nuovo: in
  P-014 ha letto male la regola del verdetto, e qui il verdetto è un
  conteggio.
- Verdetto del revisore: `non concluso` — concorde.
- Difetti di conteggio: nessuno (24 righe, 4 nominate, 20 escluse per una
  temperatura senza numero; la regola del frigo a 4 °C non ne recupera
  nessuna). Il miglioratore non è un motivo di esclusione del criterio:
  MaterPro resta fuori per «1/2 ore», ambiguo.
- Difetti di portata: Concilio non ricontrollata (403); il verdetto si
  rovescerebbe solo dando un numero alla «temperatura ambiente», che il
  criterio vieta; le fonti non lette (libri, pizzamaking.com, Reddit) sono
  nella riga «Portata».

## Impatto sulla specifica

- §6: la puntata nel tempo equivalente resta provvisoria; due ricerche non
  bastano: la verifica è l'impasto reale con la puntata (Q31, U18).
- §11: la dose con la puntata si verifica solo con l'impasto dell'utente.

## Nuove questioni

- U18: accettare la scelta provvisoria della puntata come rischio fino
  all'impasto reale, per portare I4 verso LCA.
