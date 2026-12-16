# P-014 — Puntata e pieghe prima del frigo

- **Data**: 2026-12-15
- **Tipo**: ricerca e prototipo
- **Voce di backlog / sezione della specifica**: Q31 (incremento I4; §0, §6, §7, §12; rivede D2 e l'esito di Q16)

## Domanda

Se prima del frigo l'impasto riposa a temperatura ambiente (puntata) con
eventuali pieghe, il modello di D4–D5 con la puntata sommata al tempo
equivalente dà ancora la dose di lievito delle ricette pubblicate, e quali
durate di puntata e quali pieghe indicano le fonti?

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
  in questa iterazione, mai entrate nel banco: dose e tipo di lievito, ore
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
  script `verifica.mjs`, scritto prima di leggere i dati di A, che importa
  `app/modello.js` (il percorso del prodotto per il calcolo) e aggiunge
  solo il termine della puntata con il suo peso w.
- Ripetizioni: una, misura deterministica.
- Garanzie sul banco: il calcolo del prodotto (`velocita`, `C`, `K`,
  `TIPI`); l'interfaccia non c'è ancora per la puntata.
- Revisione del criterio: fatta prima di eseguire (sottoagente nuovo, stesso
  modello della sessione). Ha trovato: (a) il confronto con e senza
  puntata non prova H1, perché la puntata abbassa sempre la dose e vince
  chi compensa la distorsione delle fonti; (b) la teglia è tarata con la
  puntata; (c) B è fatto di un modello (Craig K2, K3), di una tabella
  americana e di dosi già note; (d) con 8 ricette la soglia è lasca e il
  controllo con la dose doppia non può che fallire; (e) una puntata breve
  con frigo lungo non sposta la dose oltre la dispersione delle fonti;
  (f) la regola delle pieghe verificata sulle stesse fonti non può fallire.
  Corretto: verifica solo sulla tonda, peso w stimato con scala libera,
  soglia di quota della puntata, al più 2 ricette per fonte, controllo a
  ±50%, regola delle pieghe da una parte delle fonti e verificata sulle
  altre, una fonte primaria per il punto 5.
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

Delegata a un sottoagente `general-purpose` (intermedio, `sonnet`): 28
ricette con puntata prima del frigo (13 tonde, 13 teglie, 2 incerte) da 27
fonti, e 17 fonti su puntata e pieghe. Tabelle, citazioni e URL (consultati
il 2026-12-15) in `ricerca.md`; controllo a campione mio su tre pagine
riaperte (The Great Pizza tonda, RicettaSprint, Molino Rachello): valori e
citazioni corrispondono; The Great Pizza tonda ha gli stessi numeri di R1.

## Prototipo

Esecuzione: `./run.sh` (Node 24, nessuna dipendenza; importa
`app/modello.js`). Scritto ed eseguito da: agente principale. L'esaminatore
è stato provato prima dei dati su 10 ricette sintetiche generate dal modello
con w = 1 e rumore ±10%: punti 1–3 sì, w stimato 0,9, controlli ±50% falliti
come devono. Non è stato eseguito sui dati: il punto 1 si decide prima,
contando le ricette complete, e non vale.

## Risultati

Punto 1, ricette di tonda della ricerca secondo la definizione dell'insieme A:

```
riga  fonte                         esclusa perché
 2    The Great Pizza (Trezzi)      completa, ma è la stessa ricetta di R1 (Dissapore, Trezzi:
                                    2 g/kg, 4 h @20-24, 24 h @4-6, 6-8 h @20-22): non è nuova
 3    RicettaSprint                 °C della fase dopo il frigo n.d.
 4    Brigandi                      frigo «fino a 24 ore» (un massimo); °C dopo il frigo n.d.
 5    Peronaci                      °C di puntata e dopo il frigo n.d.
 6    Caputo                        °C n.d. (riposo, non puntata)
 7    Taste of Artisan              °C n.d.
 8    GuacaMau                      °C n.d.; fase dopo il frigo diversa per stagione
 9    Dallagiovanna N Blu           tipo n.d.; °C ambiente n.d.
10    Pala Pizza                    frigo «overnight o fino a 48 h»; °C dopo il frigo n.d.
11    Forkish                       frigo «fino alla sera dopo»; °C n.d.
12    Home Cooking Collective       °C ambiente n.d.
13    Fond NY                       °C ambiente n.d.
14    King Arthur / Baking Steel    ore come minimi (≥ 48 h, ≥ 1 h); °C n.d.
15    Mani in Pasta                 puntata < 30 min
→ insieme A di tonda: 0 ricette complete (soglia 10 da 5 fonti)
  anche ammettendo 21 °C per le temperature n.d. (righe 3, 5, 6, 7, 8, 12, 13): 7 da 7 fonti
```

Punto 4, fonti dei mulini (regola) e altre fonti autorevoli (verifica):

```
mulini       Dallagiovanna (57%): 30 min + 3 pieghe + 30 min prima delle palline
             Rachello: pizza 1-2 pieghe in puntata (pane 2-3 a 20-30 min)
             Vigevano: puntata 30 min al 50%, 3 h al 60%, 6-12 h al 70-80% (senza frigo)
             Grassi, Petra: solo da sintesi di ricerca o con biga
altre        nessuna scuola, manuale o disciplinare con durata e pieghe; ci sono
             PizzaDose, Cookist, Galbani, Domson (pane), PizzaBlab: siti divulgativi
ricette che contano al punto 2: nessuna
```

Punto 5:

```
Rachello (scheda di mulino): pieghe → maglia glutinica più estensibile e coesa,
  più volume e alveolatura; Domson (tecnologia del pane): riallineano il glutine,
  ridistribuiscono la CO2; PizzaBlab, PizzaDose, Cookist: divulgativi concordi.
MDPI Foods 12(7):1407 solo da sintesi (pagina bloccata), non tratta le pieghe.
Nessuna fonte primaria (manuale tecnico o articolo con dati) letta sulle pieghe.
```

Controllo di coerenza (insieme B, non conta), `./run.sh`, output completo in
`output.txt`:

```
id      ins tipo    dichiarata prevista(w=1) errore  w=0 errore  quota puntata
R1      B   tonda        0.200           0.093    -54%        -27%     31%
```

## Verdetto

- Verdetto prima della verifica: `non concluso`, punto 1 non valido (0
  ricette nuove complete). Scritto dopo il lancio dei due revisori, prima
  della risposta del revisore principale; quella del modello locale (Qwen3
  4B) l'avevo già letta: lo annoto.
- Criterio reinterpretato: no. Il criterio è stato corretto prima di
  eseguire, dopo la revisione del criterio; dopo i dati nessuna modifica.
- Punti falliti: 1 (voce Q31, che resta aperta), 2 e 3 (non valutabili), 4
  (Q32), 5 (Q32).
- Portata: limitata. La ricerca non ha guardato libri, manuali e schede di
  scuole (Q31); R1, l'unica ricetta completa con puntata, sta al −54% con
  la puntata contata e al −27% senza: un caso solo, già noto, ma va nella
  direzione opposta a H1.
- Verdetto: `non concluso` — le ricette pubblicate con puntata quasi mai
  dichiarano le temperature delle fasi: nessuna verifica della dose con la
  puntata è possibile su questi dati.

## Verifica indipendente

- Revisori: sottoagente nuovo con il modello della sessione (Opus 5.5) e,
  come modello di un'altra famiglia indicato da `progetto.md`, Qwen3 4B
  locale via Ollama; entrambi hanno ricevuto ESITO fino a «Risultati» con la
  colonna esito vuota (Opus anche `ricerca.md` e lo script).
- Verdetto dei revisori: Opus `non concluso` (concorde); Qwen3 `smentita`
  (discorde). Il disaccordo si risolve col testo del criterio: «smentita»
  richiede il punto 1 valido e w stimato < 0,25; con il punto 1 non valido
  il criterio dice «non concluso». Qwen3 non indica un difetto che lo
  rovesci.
- Difetti di conteggio: la prova a secco dell'esaminatore non lasciava
  traccia (Opus): ora `sintetiche.mjs` e `run.sh` la rieseguono e
  l'output è in `output.txt`; il controllo su R1 non era eseguito: fatto.
  L'etichetta «smentita» dello script compariva anche con il punto 1 non
  valido: corretta (solo stampa).
- Difetti di portata: ricerca fermata ai siti (niente libri, video con
  termometro, schede di scuole) → riga «Portata» e Q31; regola delle
  pieghe solo da mulini e siti divulgativi → Q32. Il verdetto non dice
  nulla su H1 né su H2: non è un assenso al modello di oggi.

## Impatto sulla specifica

- §0: incremento I4 (puntata, pieghe, fasi e guida), richiesta dell'utente
  del 2026-12-15; scopo e CS8 **[provvisorio: in attesa di decisione]** (U17).
- §6: la puntata si somma al tempo equivalente a temperatura ambiente come
  scelta provvisoria **[da verificare]** (Q31, P-014 `non concluso`).
- §7: schema provvisorio di puntata e pieghe dai mulini **[da verificare]**
  (Q32).
- §8: fasi e guida in tempo reale **[da verificare]** (Q33).
- §12: la puntata prima del frigo esce dal fuori ambito con I4.

## Nuove questioni

- Q32: regola di puntata e pieghe per tipo e idratazione da scuole o
  manuali, non solo mulini e siti.
- Q33: guida in tempo reale nella PWA (fase corrente, spiegazioni; avvisi
  con l'app chiusa senza server?).
- Q34: prova d'uso della guida (CS8).
- Q35: la puntata nel W consigliato (D19 conta le ore ambiente).
