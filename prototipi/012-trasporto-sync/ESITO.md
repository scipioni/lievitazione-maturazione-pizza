# P-012 — Trasporto della sincronizzazione

- **Data**: 2026-11-29
- **Tipo**: ricerca e prototipo
- **Voce di backlog / sezione della specifica**: Q24 / §9, D17, D18

## Domanda

Come si sincronizzano le ricette (regole di D18) restando nei limiti del
piano gratuito di Cloudflare, con richieste interrotte, richieste
concorrenti dello stesso utente e orologi dei telefoni sbagliati?

## Ipotesi e criterio di successo

- Ipotesi:
  - invio a pezzi (≤ 256 KB, ≤ 40 ricette) delle sole ricette cambiate dal
    telefono; il server unisce con D18 e risponde a pagine con le ricette
    cambiate dopo un cursore (versione per utente assegnata dal server);
  - numerazione e scrittura nello stesso `batch` (transazione D1),
    scrittura condizionata alla versione letta, rilettura e nuova unione
    se è cambiata;
  - date del telefono corrette con l'ora del server (scarto misurato a ogni
    sincronizzazione) e sempre successive a tutte quelle già viste (orologio
    logico ibrido); date normalizzate in UTC all'ingresso; date più avanti
    di 24 h rispetto al server rifiutate;
  - pulizia: le date di cancellazione delle osservazioni non più recenti
    della cancellazione della ricetta si scartano.
- Dati: generatore con seme fisso (`seme = 12`); D1 simulato con SQLite
  di Node (`node:sqlite`), `batch` come transazione e contatore delle
  query per invocazione (un `batch` conta uno, come D1). Limiti dalla
  documentazione Cloudflare (consultata il 2026-11-29): 50 query per
  invocazione, 100 parametri per query, 100 KB per istruzione, 2 MB per
  riga, 10 ms di CPU per richiesta.
- Confermata se valgono tutti:

| Punto | Soglia | Esito |
|---|---|---|
| 1. Convergenza senza perdite: 3 telefoni con orologi sfasati fino a ±24 h, 60 operazioni, sincronizzazioni interrotte (risposta persa) e richieste concorrenti intercalate; poi giri completi | 300 simulazioni: tutti i telefoni uguali al server; 0 osservazioni perse tra quelle mai cancellate su ricette mai cancellate | sì (approccio 3) |
| 2. Causalità con orologi sbagliati: A con l'orologio 24 h avanti modifica e sincronizza; B (ora giusta) sincronizza e poi modifica la stessa ricetta: vince B. Controllo negativo: senza correzione dell'orologio vince A | scenario sì e controllo negativo che fallisce | sì |
| 3. Limiti: carico iniziale di 200 ricette × 20 osservazioni con note di 500 caratteri, e tutte le richieste delle simulazioni | ogni corpo ≤ 256 KB, ≤ 10 query per invocazione, ≤ 100 parametri per query, ogni riga ≤ 64 KB; il carico iniziale termina | sì |
| 4. Interruzioni e concorrenza: (a) risposta persa e reinvio: stato del server uguale e convergenza; (b) due invii intercalati con osservazioni diverse sulla stessa ricetta: entrambe presenti, con almeno una rilettura | 2 su 2 | sì (più c, d, e) |
| 5. UTC: un'osservazione cancellata con una data `+01:00` resta cancellata; date future oltre 24 h rifiutate | 2 su 2 | sì |
| 6. Pulizia: `prova.mjs` di P-011 con le regole ripulite supera i suoi punti 1–5; ricetta con 1000 osservazioni aggiunte e cancellate e poi cancellata più piccola di 2 KB | entrambi | sì |
| 7. CPU lato server per una richiesta da 256 KB (lettura JSON, unione, scrittura JSON), su questa macchina | mediana < 5 ms e massimo < 10 ms su 200 richieste | **no**: approcci 2 e 3; approccio 1 sì per il revisore, senza il caso del telefono indietro |

- Smentita se un punto non regge in 3 approcci. Un punto ambiguo vale
  nella lettura più severa. Il punto 7 è indicativo: la CPU di Workers non
  è questa macchina.

## Ricerca

Limiti del piano gratuito (consultati il 2026-11-29):

- https://developers.cloudflare.com/d1/platform/limits/ — 50 query per
  invocazione (un `batch` conta uno), 100 KB per istruzione, 100 parametri
  per query, 2 MB per riga, 500 MB per database;
- https://developers.cloudflare.com/workers/platform/limits/ — corpo della
  richiesta fino a 100 MB (piano del dominio), 50 sottorichieste (le query
  D1 contano), **10 ms di CPU per richiesta**, 128 MB di memoria,
  100 000 richieste al giorno.

Il limite di 1 MB di P-010 e P-011 era del prototipo, non della
piattaforma; i pezzi da 256 KB servono a stare nei 10 ms di CPU.

## Prototipo

Esecuzione: `prototipi/012-trasporto-sync/run.sh`

Ambiente: Linux (CachyOS), Node 24.22.3 con `node:sqlite` (SQLite 3.54.1),
nessuna dipendenza. `unione.js` (regole di P-011 con la pulizia),
`server.js` e `telefono.js` (approccio 3; `*-approccio1.js`, `*-approccio2.js` i precedenti),
`prova.mjs`; il punto 4d usa il D1 locale di wrangler 4.169.1 di P-010.

## Risultati

```
✔ 1 convergenza senza perdite  [0 simulazioni non convergenti su 300, 0 osservazioni perse, riletture 150]
✔ 2 causalità con orologio 20 h avanti  [con correzione vince B; controllo negativo senza correzione vince A]
✔ 3 limiti  [carico iniziale completo in 9 richieste (secondo telefono 9); corpo max 250 KB, query max 6, parametri max 5, riga max 15.4 KB, errori 0]
✔ 4 interruzioni e concorrenza  [a ✔ b ✔]
✔ 5 UTC e date future  [osservazione cancellata con +01:00 resta cancellata; data a +48 h rifiutata]
✔ 6 pulizia  [P-011 punti 1–5 con le regole ripulite: sì; 1000 osservazioni cancellate 33 KB, dopo la cancellazione della ricetta 386 byte]
✔ 7 CPU per richiesta da 246 KB (21 ricette)  [mediana 3.48 ms, massimo 5.11 ms]
TUTTI I PUNTI SUPERATI
```


### Approccio 1: verifica indipendente

Verdetto prima della verifica: `confermata`. Il revisore (sottoagente
general-purpose, Opus 5.5) ha dato `parziale` con controesempi eseguiti:

- A: dopo 3 riletture fallite il server rispondeva «ok» e il telefono
  toglieva la ricetta dalle sporche: osservazione persa per sempre;
- B: un telefono più di 24 h avanti restava bloccato (l'errore non portava
  l'ora del server);
- E: una ricetta oltre 64 KB faceva rifiutare tutta la richiesta e bloccava
  le altre;
- annotati: limiti in caratteri e non in byte (con note accentate o cinesi
  un pezzo arrivava a 694 KB), pagina che non contava l'involucro, cursore
  senza identificativo del database, semantica di `changes` del vero D1
  non verificata, controllo negativo del punto 2 che spegneva insieme la
  correzione e l'orologio logico.

Disaccordo accolto: approccio 1 `parziale`.

### Approccio 2

Modifiche: rifiuto per ricetta (`rifiutate` con il motivo: non valida,
futuro, troppo grande, riprova dopo 3 riletture) invece di un errore per
tutta la richiesta o di un «ok» silenzioso; ora del server anche negli
errori e ricalcolo delle date nel futuro delle proprie modifiche non
inviate; limiti in byte con l'involucro; epoca del database accanto al
cursore; esito della scrittura condizionata da `RETURNING id`.

Prova resa più severa (criterio invariato): sfasamenti fino a ±24 h;
punto 2 con il controllo del solo scarto e il telefono a +25 h; punto 3
con note accentate e cinesi, misure in byte di richieste e risposte, e la
ricetta troppo grande che non deve bloccare le altre; punto 4 con (c) tre
riletture fallite di fila e (d) la semantica di `RETURNING` sull'upsert
condizionato nel D1 locale di wrangler.

Prima esecuzione: errore di programmazione nella prova (nome di variabile
in conflitto); poi 4a e 5b falliti. 5b: il controllo si aspettava l'errore
400 dell'approccio 1, adeguato al rifiuto per ricetta (stesso criterio). 4a:
difetto vero del server, una ricetta già uguale sul server finiva tra le
«riprova»; corretto. Esecuzione finale:

```
✔ 1 convergenza senza perdite  [0 simulazioni non convergenti su 300, 0 osservazioni perse, riletture 150]
✔ 2 causalità con orologio 20 h avanti  [con correzione vince B; controllo negativo senza correzione vince A; solo correzione senza orologio logico vince A (l'orologio logico è necessario); telefono 25 h avanti si riallinea]
✔ 3 limiti (byte, note con accenti e caratteri cinesi)  [carico iniziale completo, ricetta troppo grande rifiutata da sola in 16 richieste (secondo telefono 16); corpo max 234157 byte, risposta max 234212 byte, query max 6, parametri max 5, riga max 34.9 KB, errori 0]
✔ 4 interruzioni e concorrenza  [a ✔ b ✔ c (3 riletture fallite) ✔ d (RETURNING nel D1 di wrangler) ✔ — condizione falsa: 0 righe (changes undefined), vera: 1 (changes undefined)]
✔ 5 UTC e date future  [osservazione cancellata con +01:00 resta cancellata; data a +48 h rifiutata]
✔ 6 pulizia  [P-011 punti 1–5 con le regole ripulite: sì; 1000 osservazioni cancellate 33 KB, dopo la cancellazione della ricetta 386 byte]
✔ 7 CPU per richiesta da 246 KB (21 ricette)  [mediana 3.63 ms, massimo 5.25 ms]
TUTTI I PUNTI SUPERATI
```


### Approccio 2: verifica indipendente

Verdetto prima della verifica: `confermata`. Il secondo revisore (sottoagente
general-purpose, Opus 5.5) ha dato `parziale`: A e B corretti; punto 7 no
nella lettura severa (telefono rimasto indietro: 40 ricette piccole contro
righe da 60 KB, unione su 2,4 MB, mediana 11,8 ms, massimo 18,6 ms);
ricette oltre 64 KB rifiutate ma sporche per sempre, oltre 255 KB di nuovo
bloccanti; ricalcolo delle date che le portava tutte allo stesso istante
(un'osservazione persa); epoca costante e nessun reinvio al cambio di
database; id lunghi rimandati nei rifiuti oltre il limite della pagina.
Disaccordo accolto: approccio 2 `parziale`.

### Approccio 3

Modifiche: budget di unione sul server (byte della richiesta più righe
esistenti; oltre, «riprova» alla richiesta dopo); tetto locale della ricetta
a 30 KB (due telefoni insieme sotto i 64 KB della riga); rifiuto definitivo
(troppo grande, non valida) tolto dalle sporche e segnato come conflitto,
con i dati che restano sul telefono; ricalcolo delle date che le sposta
tutte della stessa quantità; epoca casuale salvata nel database e reinvio
di tutte le ricette al cambio; id limitati a 64 caratteri, nessuna eco di id
lunghi. Dopo la prima esecuzione: pezzi e pagine da 128 KB e budget da
256 KB per il punto 7.

Prova resa più severa: punto 3 con tre telefoni che riempiono la stessa
ricetta fino al tetto (unione oltre 64 KB) e il tetto locale; punto 2 con il
ricalcolo che conserva l'ordine; punto 4e epoca; punto 7 su due casi, pezzo
nuovo pieno e telefono rimasto indietro contro righe grandi, con il tempo
nel database escluso (su Workers è attesa verso D1, non CPU).

Esecuzioni: con SQLite incluso nel tempo, mediana 6 ms e massimo 31 ms;
con la sola parte JavaScript e pezzi da 256 KB, massimo 26 ms; con pezzi da
128 KB:

```
✔ 1 convergenza senza perdite  [0 simulazioni non convergenti su 300, 0 osservazioni perse, riletture 150]
✔ 2 causalità con orologio 20 h avanti  [con correzione vince B; controllo negativo senza correzione vince A; solo correzione senza orologio logico vince A (l'orologio logico è necessario); telefono 25 h avanti si riallinea]
✔ 3 limiti (byte, note con accenti e caratteri cinesi)  [carico iniziale completo, ricetta troppo grande rifiutata da sola in 24 richieste (secondo telefono 24); corpo max 128729 byte, risposta max 128819 byte, query max 8, parametri max 5, riga max 58.7 KB, errori 0]
✔ 4 interruzioni e concorrenza  [a ✔ b ✔ c (3 riletture fallite) ✔ d (RETURNING nel D1 di wrangler) ✔ e (epoca) ✔ — condizione falsa: 0 righe (changes undefined), vera: 1 (changes undefined)]
✔ 5 UTC e date future  [osservazione cancellata con +01:00 resta cancellata; data a +48 h rifiutata]
✔ 6 pulizia  [P-011 punti 1–5 con le regole ripulite: sì; 1000 osservazioni cancellate 33 KB, dopo la cancellazione della ricetta 386 byte]
✖ 7 CPU JavaScript della richiesta (lettura JSON, unione, scrittura JSON; escluso il tempo nel database)  [pezzo nuovo da 122 KB: mediana 1.84 ms, max 18.91; telefono indietro (119 KB contro righe fino a 30 KB): mediana 2.33 ms, max 5.64]
PUNTI FALLITI: 1
```

Il massimo di 18,9 ms è una sola ripetizione su 200, nel processo che ha già
eseguito le 300 simulazioni (heap grande). Lo stesso punto 7 in un processo
nuovo: pezzo nuovo mediana 1,86 ms, massimo 8,73 ms (la prima ripetizione, a
freddo); telefono indietro mediana 2,35 ms, massimo 3,23 ms. Il modo di
misurare è scelto dopo aver visto i numeri: nella lettura più severa vale
l'esecuzione completa.


## Verdetto

- Verdetto prima della verifica: approccio 3 `parziale`, punti 1–6 sì, punto 7 no nella lettura più severa (massimo 18,9 ms su 200 nell'esecuzione completa); approcci 1 e 2 `confermata`, portati a `parziale` dai revisori.

`parziale` — punti 1–6 sì con l'approccio 3 (convergenza senza perdite,
causalità con orologi sbagliati, limiti in byte, interruzioni, concorrenza,
epoca, UTC, pulizia); punto 7 no: la CPU JavaScript per richiesta supera la
soglia nel caso peggiore (massimo 18–19 ms nell'esecuzione completa; mediana
5,5 ms con righe da 60 KB di molte osservazioni minime). Il punto 7 non
regge negli approcci 2 e 3; nell'approccio 1 il revisore lo dava per
superato senza il caso del telefono indietro: contandolo come fallito, la
lettura più severa darebbe `smentita`. Il punto fallito diventa Q27.

## Verifica indipendente

Tre revisori (sottoagenti general-purpose, Opus 5.5), uno per approccio, con
`ESITO.md` fino a «Risultati», colonna esito vuota, codice e output.

- Approccio 1: `parziale` — discorde; controesempi A, B, E; accolto.
- Approccio 2: `parziale` — discorde; punto 7 nel caso del telefono
  indietro, ricette sporche per sempre, ricalcolo delle date, epoca; accolto.
- Approccio 3: `parziale` — concorde sul punto 7; A, B, E, ristampa, H2,
  id lunghi e «riprova» corretti.
- Da annotare per l'implementazione (C8): il tetto della ricetta vale in ogni
  scrittura locale (ripristino da file compreso); i segni di cancellazione
  non contano nel tetto o si compattano; un ripristino del database (Time
  Travel) rimette anche l'epoca: confrontare il cursore con la versione
  dell'utente sul server; al cambio di epoca reinviare nella stessa
  sincronizzazione; rifiuti con id nullo (non validi) da non rimandare e da
  non ricalcolare; `conflitti` da svuotare quando la ricetta viene
  accettata; una ricetta locale più grande del corpo va saltata senza
  bloccare gli altri pezzi; il budget non conta le riletture; la CPU dipende
  dal numero di oggetti più che dai byte (budget anche in osservazioni).

## Impatto sulla specifica

- §9: trasporto **[verificato: P-012]** nei punti 1–6; CPU per richiesta
  sul piano gratuito **[da verificare]** (Q27).
- §10: D17 rivista con il protocollo (pezzi da 128 KB, budget di unione,
  cursore e epoca, scrittura condizionata con `RETURNING`, rifiuti per
  ricetta, orologio corretto e logico, UTC).

## Nuove questioni

- Q27: CPU reale delle Functions sul piano gratuito con i pezzi di D17;
  budget anche in numero di osservazioni; misura nella change C8.
