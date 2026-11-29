# P-011 — Cancellazioni e rinomine sincronizzate

- **Data**: 2026-11-29
- **Tipo**: prototipo
- **Voce di backlog / sezione della specifica**: Q23 / §9, D13, D17

## Domanda

Con quale regola di unione una ricetta o un'osservazione cancellata su un
dispositivo non ricompare da un dispositivo con dati vecchi, mentre un
backup importato da file la riporta, e tutti i dispositivi convergono allo
stesso stato?

## Ipotesi e criterio di successo

- Ipotesi: bastano
  - per la ricetta un registro «vince l'ultimo» sulla data `salvata`, che
    salvataggio, cancellazione (`eliminata: true`) e ripristino da file
    aggiornano;
  - per le osservazioni un insieme con date: `registrata` (o
    `ripristinata`) contro `eliminate[id]`; visibile se la prima è più
    recente; la cancellazione della ricetta cancella le osservazioni che il
    dispositivo conosce; i corpi morti si scartano;
  - la rinomina come salvataggio con il nome nuovo più cancellazione del
    vecchio.
- Dati: generatore pseudocasuale con seme fisso (`seme = 11`), orologio
  globale monotono (lo sfasamento degli orologi è Q24). Nessun dato di
  taratura: le regole non hanno parametri.
- Confermata se valgono tutti:

| Punto | Soglia | Esito |
|---|---|---|
| 1. Unione commutativa, associativa e idempotente sugli stati dei dispositivi presi dalle simulazioni | 3000 coppie e 3000 terne, 0 eccezioni | sì (approccio 3: 6000, anche stati casuali; revisore: 100 000) |
| 2. Convergenza: 3 dispositivi e un server, 40 operazioni casuali con sincronizzazioni parziali, poi due giri completi | 400 simulazioni, tutti gli stati uguali al server | sì |
| 3. Intenzione: ricette visibili, loro ingressi e osservazioni visibili uguali all'oracolo calcolato dal registro globale delle operazioni | 400 simulazioni, 0 differenze | sì dopo la correzione X3 (prima: no, oracolo che ripeteva la regola) |
| 4. Scenari nominati: (a) ricetta cancellata non torna da un dispositivo vecchio; (b) osservazione cancellata non torna; (c) osservazione aggiunta offline dopo la cancellazione resta, quelle vecchie no, quando la ricetta si risalva; (d) backup da file di una ricetta cancellata la riporta con le sue osservazioni su tutti i dispositivi; (e) rinomina: alla fine solo il nome nuovo, con le osservazioni | 5 su 5 | sì (più b2, e2, e3, x3) |
| 5. Compatibilità: liste nel formato attuale (senza i campi nuovi) unite danno le stesse ricette, ingressi e osservazioni di `importa()` di `app/ricette.js` | 500 coppie casuali, 0 differenze | sì (contenuto completo) |
| 6. Dimensione: 200 ricette × 20 osservazioni, 30% cancellate, nel formato di sincronizzazione | sotto 1 MB (limite del corpo della Function) | **no** nella lettura più severa: 2257 KB con note di 500 caratteri (903 KB con 45), in tutti e 3 gli approcci |

- Smentita se un punto non regge in 3 approcci.
- Un punto ambiguo vale nella lettura più severa.

## Prototipo

Esecuzione: `prototipi/011-cancellazioni-sync/run.sh`

Ambiente: Linux (CachyOS), Node 24.22.3, nessuna dipendenza;
`unione.js` (regole, approccio 3), `unione-approccio1.js`, `unione-approccio2.js`,
`prova.mjs` (simulazioni con oracolo, scenari, confronto con `importa()`).

## Risultati

Prima esecuzione: punto 3 con 300 differenze su 400. Nessuna ricetta
differiva davvero dall'oracolo: l'oracolo costruiva l'oggetto con le chiavi
in un altro ordine e il confronto è sul JSON. Corretto l'ordinamento
nell'oracolo (per nome, come la vista); criterio invariato. Seconda
esecuzione:

```
✔ 2 convergenza  [0 simulazioni non convergenti su 400]
✔ 3 intenzione = oracolo  [0 differenze su 400]
✔ 1 commutativa, associativa, idempotente  [0 eccezioni su 3000 coppie e terne, 4842 stati]
✔ 4 scenari a–e  [a✔ b✔ c✔ d✔ e✔]
✔ 5 compatibilità con importa()  [0 differenze su 500]
✔ 6 dimensione  [957 KB]
TUTTI I PUNTI SUPERATI
```


### Approccio 1: verifica indipendente e controesempi

Verdetto prima della verifica: `confermata`. Il revisore (sottoagente
general-purpose, Opus 5.5) ha dato `parziale` con controesempi eseguiti:

- A: osservazione registrata offline *prima* della cancellazione, ignota a
  chi cancella, ricompare quando la ricetta si risalva (punto 4c);
- B: ripristino da file e salvataggio concorrente: gli ingressi dipendono
  dall'ordine delle sincronizzazioni;
- C: `quantita` persa nell'unione (punto 5, confronto troppo debole);
- D: rinomina provata con il ripristino da file, non con un'operazione
  propria; idempotenza confrontata con `unisci([], a)` invece che con `a`;
  oracolo che copiava le regole dell'implementazione.

Disaccordo accolto: approccio 1 `parziale`.

### Approccio 2

Regole: la ricetta porta `cancellataIl` (unita col massimo); un'osservazione
è visibile se il suo timbro supera sia `eliminate[id]` sia `cancellataIl`
(una cancellazione vince su tutto ciò che era stato registrato prima, anche
se chi cancella non lo vedeva); il ripristino da file conta come un
salvataggio con gli ingressi del file; l'unione conserva tutti i campi della
versione vincente (`quantita` compresa); `rinomina()` esplicita; `norm()`
tiene un corpo per id.

Prova resa più severa (criterio invariato): oracolo indipendente («l'ultima
azione vince» sul registro globale, senza la conoscenza dei dispositivi);
rinomina tra le operazioni casuali; punto 1 anche su stati casuali con date
uguali, id duplicati e corpi in conflitto, idempotenza contro lo stato
stesso; scenario c con l'osservazione di A; scenario e con `rinomina()`;
scenario b2 (ripristino e salvataggio concorrenti in due ordini); punto 5
sul contenuto completo (quantità, `salvata`, osservazioni, duplicati);
punto 6 con 25 osservazioni per ricetta, 5 cancellate.

Prima esecuzione: punto 1 con 832 eccezioni, dagli id duplicati che
`norm()` non riduceva (le operazioni non li producono, gli stati casuali
sì); corretto in `norm()`. Seconda esecuzione:

```
✔ 2 convergenza  [0 simulazioni non convergenti su 400]
✔ 3 intenzione = oracolo  [0 differenze su 400]
✔ 1 commutativa, associativa, idempotente  [0 eccezioni su 6000 coppie e terne (metà simulate, metà casuali con date uguali), idempotenza contro lo stato stesso]
✔ 4 scenari a–e (+ b2 ordine)  [a✔ b✔ c✔ d✔ e✔ b2✔]
✔ 5 compatibilità con importa()  [0 differenze su 500]
✔ 6 dimensione  [954 KB]
TUTTI I PUNTI SUPERATI
```


Verdetto prima della verifica dell'approccio 2: `confermata`. Il secondo
revisore (sottoagente general-purpose, Opus 5.5) ha dato `parziale`:
controesempi A, B, C risolti; D con `rinomina()` vera ancora difettoso
(D1: osservazione registrata offline sul vecchio nome persa; D2: osservazione
registrata dopo la rinomina che ricompare in una ricetta nuova con il vecchio
nome; D3: due rinomine concorrenti duplicano la ricetta; D4: rinomina su un
nome esistente ne sovrascrive gli ingressi). Causa: il nome fa da chiave.
Punto 6 al limite e dipendente dalla lunghezza delle note (2198 KB con note
di 500 caratteri, il massimo dell'app). Disaccordo accolto: approccio 2
`parziale`.

### Approccio 3

Regole: id stabile della ricetta; nome (`nomeIl`), contenuto (ingressi e
quantità, `salvata`) ed esistenza (`eliminata`, `statoIl`) sono tre registri
«vince l'ultimo»; `cancellataIl` e `eliminate` come nell'approccio 2;
la rinomina cambia solo il nome; salvare per nome aggiorna la ricetta
visibile con quel nome, altrimenti fa rivivere la cancellata più recente con
quel nome, altrimenti ne crea una; ripristino da file per id (file vecchi:
per nome); formato attuale senza id letto con id `nome:<nome>` e registri
datati `salvata`.

Prova (criterio invariato): oracolo per id dall'ultima azione, che
confronta anche nomi, quantità e contenuto delle osservazioni; scenari D1
(dentro e), e2 (rinomine concorrenti), e3 (rinomina su nome esistente);
punto 1 anche su stati nel formato vecchio; punto 6 nella lettura più
severa, con note al massimo dell'app (500 caratteri).

Prima esecuzione: scenario c fallito (risalvare il nome di una ricetta
cancellata creava una ricetta nuova e lasciava nascosta l'osservazione
offline); corretto con `daSalvare()` (fa rivivere la cancellata con quel
nome). Seconda esecuzione:

```
✔ 2 convergenza  [0 simulazioni non convergenti su 400]
✔ 3 intenzione = oracolo (nomi, ingressi, quantità, osservazioni con contenuto)  [0 differenze su 400]
✔ 1 commutativa, associativa, idempotente  [0 eccezioni su 6000 coppie e terne (metà simulate, metà casuali), idempotenza contro lo stato stesso]
✔ 4 scenari a–e (+ b2, e2, e3)  [a✔ b✔ c✔ d✔ e✔ b2✔ e2✔ e3✔]
✔ 5 compatibilità con importa() (contenuto completo)  [0 differenze su 500]
✖ 6 dimensione (lettura più severa: note al massimo)  [note di 45 caratteri 903 KB; note di 500 2257 KB]
PUNTI FALLITI: 1
```


Dopo la terza verifica (sotto), correzione X3 e terza esecuzione:

```
✔ 2 convergenza  [0 simulazioni non convergenti su 400]
✔ 3 intenzione = oracolo (nomi, ingressi, quantità, osservazioni con contenuto)  [0 differenze su 400]
✔ 1 commutativa, associativa, idempotente  [0 eccezioni su 6000 coppie e terne (metà simulate, metà casuali), idempotenza contro lo stato stesso]
✔ 4 scenari a–e (+ b2, e2, e3, x3)  [a✔ b✔ c✔ d✔ e✔ b2✔ e2✔ e3✔ x3✔]
✔ 5 compatibilità con importa() (contenuto completo)  [0 differenze su 500]
✖ 6 dimensione (lettura più severa: note al massimo)  [note di 45 caratteri 903 KB; note di 500 2257 KB]
PUNTI FALLITI: 1
```

## Verdetto

- Verdetto prima della verifica: approccio 3 `parziale`, punti 1–5 sì, punto 6 no (scritto prima della terza verifica); approcci 1 e 2 `confermata`, portati a `parziale` dai revisori.

`smentita` — alla lettera del criterio: il punto 6 non regge in nessuno dei
3 approcci nella lettura più severa. Il difetto è del trasporto (l'intera
lista in un solo invio, D17), non delle regole di unione: con l'approccio 3
i punti 1–5 reggono. Le ricette vive da sole superano 1 MB con note lunghe
(revisore: 200 ricette 3181 KB senza alcun segno di cancellazione).

## Verifica indipendente

Tre revisori (sottoagenti general-purpose, Opus 5.5), uno per approccio,
ognuno con `ESITO.md` fino a «Risultati», colonna esito vuota, codice e
output, senza il mio verdetto.

- Approccio 1: `parziale` — discorde dal mio `confermata`; controesempi
  A–D eseguiti; accolto.
- Approccio 2: `parziale` — discorde dal mio `confermata`; controesempi
  D1–D4 sulla rinomina; accolto.
- Approccio 3: `parziale`, «`smentita` per il criterio» — concorde sul
  punto 6; ha trovato X3 (rinomina e cancellazione concorrenti, poi
  risalvataggio) con un oracolo che ripeteva la regola; correzione provata
  dal revisore e applicata; 14 mutazioni delle regole, tutte scoperte dalla
  prova. Verdetto finale `smentita`, concorde.
- Da annotare per l'implementazione (C8, Q24, Q26): nomi doppi da creazioni
  concorrenti e dopo una rinomina su un nome esistente (la UI apre i pannelli
  per nome); riconciliazione per nome alla prima sincronizzazione delle
  ricette nel formato attuale (id `nome:<nome>`) con quelle create con un id
  nuovo; un salvataggio per nome dopo una rinomina concorrente finisce sotto
  il nome nuovo; il ripristino da un file senza id annulla una rinomina
  successiva; date normalizzate in UTC all'ingresso; nessuna raccolta delle
  date di cancellazione delle osservazioni; id nuovi come UUID; osservazioni
  immutabili (una modifica richiederebbe un timbro di modifica).

## Impatto sulla specifica

- §9: sincronizzazione per id stabile con registri «vince l'ultimo» per
  nome, contenuto ed esistenza, date di cancellazione della ricetta e delle
  osservazioni **[verificato: P-011]** (punti 1–5); trasporto dell'intera
  lista in un invio smentito: a pezzi o per differenze **[da verificare]**
  (Q24).
- §10: D13 rivista (formato con id e segni di cancellazione; esportazione
  per l'utente senza; file vecchi letti con id `nome:<nome>`); D17 rivista
  (trasporto non più l'intera esportazione in un invio); nuova D18
  (identità e cancellazioni).

## Nuove questioni

- Q24 rivista: trasporto a pezzi o per differenze, più orologio, UTC,
  pulizia dei segni di cancellazione; diventa A (blocca LCA di I2).
- Q26: nomi doppi e riconciliazione per nome alla prima sincronizzazione.
