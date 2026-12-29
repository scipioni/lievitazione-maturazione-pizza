# Lievitazione e maturazione pizza — Specifica di architettura

> Stato: **bozza 70**, 2026-12-29 (versione 19). Traguardi, piano delle
> change (C1–C23), backlog e domande in `docs/affinamento/stato.md`; il
> comportamento del prodotto in `openspec/specs/`; le evidenze in
> `prototipi/`. Online su https://impasto-pizza.pages.dev con C1–C10 e
> C12–C17 (C9 non archiviata); C19, C20 (simulatore) e C22 dal 2026-12-28,
> versione 15. I punti marcati
> **[da verificare]** sono ipotesi non ancora provate, ognuna con la sua voce.
> Scopo, principi, condizioni di successo e fuori ambito sono confermati
> dall'utente (LCO, 2026-11-28; incrementi I1 e I2 il 2026-11-29, I3 il
> 2026-12-03, I4 il 2026-12-15; I5 il 2026-12-26).

## 0. Scopo

Un calcolatore e un **quaderno di esperienze** per chi fa la pizza in casa.

1. **Calcolo**: dati quanto impasto si vuole e come lo si vuole far
   lievitare, dice **quanta farina, acqua, sale, olio e lievito** usare
   (lievito di birra fresco in panetto, secco attivo, istantaneo) e **a che
   ora** fare staglio e, per la teglia, stesura.
2. **Esperienza** (incremento I1, decisione dell'utente del 2026-11-29): le
   ricette si salvano con le quantità e il lievito usato; per ogni impasto
   fatto si registra un'osservazione (voto, esito, lievito realmente usato,
   anticipo o ritardo); le osservazioni formano una **base di analisi** che
   mostra le ricette migliori e quanto il calcolo sbaglia la dose, e si
   esportano per analizzarle altrove.
3. **Account facoltativo** (incremento I2, decisione dell'utente del
   2026-11-29): chi vuole accede con **Telegram** e le sue ricette con le
   osservazioni si salvano anche su un server (Cloudflare Pages Functions +
   D1), così le ritrova su un altro dispositivo. Senza accesso l'app resta
   com'è: offline, dati solo nel browser. Accede chiunque abbia Telegram;
   ognuno vede solo le sue ricette; dall'app si cancellano account e dati,
   con una breve informativa (U6, confermata dall'utente il 2026-11-29).
4. **Farina** (incremento I3, richiesta dell'utente del 2026-12-03): il piano
   dice che **forza della farina (W)** conviene per quel programma, come
   intervallo indicativo; chi ha **due farine** di W diverso indica i due W
   e ottiene i grammi di ciascuna per avvicinarsi al W consigliato; la
   ricetta salvata ricorda i due W (U12, decisa dall'utente il 2026-12-03).
5. **Puntata, pieghe e guida** (incremento I4, richiesta dell'utente del
   2026-12-15): prima del frigo un **riposo a temperatura ambiente
   (puntata)** con le eventuali **pieghe**, per una migliore alveolatura; il
   piano mostra le **fasi da fare** con la **fase corrente**, e una sezione
   **in tempo reale** segue chi impasta fase per fase con le spiegazioni,
   mentre l'app è aperta (U17, decisa dall'utente il 2026-12-15).
6. **Simulatore dell'impasto** (incremento I5, richiesta dell'utente del
   2026-12-26; nel prodotto con C20, misurato con C21): dai grammi di lievito che si pesano e
   dalle temperature stima l'ora di **«pronto»** e il **volume** nel tempo, con
   la **temperatura al cuore** a parte e un **avviso qualitativo sulla tenuta**
   (§6, §8; D24–D27). Dalla versione 16 anche per la teglia, con una fascia più
   larga (richiesta dell'utente del 2026-12-29; D29). La
   taratura su impasti reali è rimandata dall'utente: fino ad allora il
   simulatore si dichiara non tarato (P6).

Il programma è **impasto → (puntata con pieghe) → frigo → temperatura
ambiente → forno**; la puntata è facoltativa (I4, U17). L'utente sceglie quando la pizza va in forno e come
dividere il tempo tra frigo (maturazione) e temperatura ambiente
(lievitazione) (richiesta dell'utente del 2026-12-08, C13; D21).

Si usa dal **telefono**: un'interfaccia web pensata per lo smartphone,
servita come file statici; il server serve solo all'account facoltativo
(I2). Da 1024 px in su la stessa pagina si dispone in colonne e aggiunge i
grafici (richiesta dell'utente del 2026-12-29; D30).

Due tipi di pizza, con regole diverse:

- **tonda, alla napoletana**, in forno: staglio in panielli;
- **in teglia**: staglio e stesura in teglia.

**Condizioni di successo** (confermate dall'utente il 2026-11-28, CS5–CS9
con gli incrementi). Lo stakeholder è chi impasta a casa.

| # | Per chi | Condizione | Misura (test, banco, prova P-NNN) o rischio accettato |
|---|---|---|---|
| CS1 | chi impasta | la dose di lievito calcolata sta entro **±25%** del riferimento, per frigo da 0 a 72 ore e ambiente da 2 a 24 ore | banco De Santis e teglia in `test/modello.test.mjs` (`modello-calcolo`), P-008 `parziale` e in campione: rischio accettato U8 fino all'impasto reale (`prova-impasto-reale`, Q30); con la puntata rischio accettato U18 |
| CS2 | chi impasta | il piano si ottiene in meno di un minuto dal telefono, senza rete e senza registrarsi | `test/offline.test.mjs` su Chromium (`pwa-pubblicazione`), P-008; sul telefono vero Q17 |
| CS3 | chi impasta | gli orari di staglio e stesura corrispondono a quelli delle ricette di riferimento dello stesso tipo, entro un'ora | P-008 (27 casi su 28), sequenza oraria in `test/modello.test.mjs` (`modello-calcolo`) |
| CS4 | chi impasta | almeno un impasto reale per tipo, fatto seguendo il piano, è pronto entro un'ora dall'ora prevista | non misurata: `prova-impasto-reale` (teglia) e `prova-impasto-tonda` (Q30), impasti dell'utente (U3) con il foglio di P-019 e le osservazioni dell'app; per la teglia «pronto» è a giudizio di chi impasta (U25, decisa dall'utente il 2026-12-28); rischio accettato U14 fino ad allora |
| CS5 | chi impasta (I1) | con le osservazioni registrate vede, senza uscire dall'app, la ricetta con il voto medio più alto per tipo e, per la tonda, di quanto il calcolo sbaglia la dose (per la teglia non finché non c'è un impasto reale: D28, U23); con un file esporta tutto e lo reimporta su un altro dispositivo senza perdite né duplicati | `test/ricette.test.mjs` e `test/interfaccia.test.mjs` (`registro-impasto`, `grammi-lievito-e-testi`) |
| CS6 | chi impasta (I2) | dopo l'accesso con Telegram su due dispositivi, una ricetta o un'osservazione registrata su uno compare sull'altro senza perdite né duplicati; senza accesso nessun dato lascia il browser | `test/sync.test.mjs` e `test/account.test.mjs` con finto Telegram e D1 locale (`account-telegram`): rischio accettato U11 fino al Telegram vero (Q25) |
| CS7 | chi impasta (I3) | il W consigliato comprende il W della farina degli impasti dell'utente riusciti (voto ≥ 4) | non misurata: Q29 nella change `prova-impasto-reale`, con il W annotato nelle osservazioni; rischio accettato U13 fino ad allora |
| CS8 | chi impasta (I4) | durante un impasto vero vede dal telefono in quale fase è, che cosa fare adesso e quando comincia la fase dopo, e fa puntata e pieghe senza altre fonti (U17, 2026-12-15) | guida nel prodotto con C17 (`guida-impasto`, `test/guida.test.mjs`, `test/guida-pagina.test.mjs`), su Chromium desktop; prova sul prodotto in C18 (punti 0–4 sì sul sito, manca il telefono), prova d'uso durante un impasto vero (Q34) in C23; rischio accettato U19 fino ad allora |
| CS9 | chi impasta (I5) | sulla tonda, a parità di ricetta, l'ora di «pronto» del simulatore sta entro un'ora da quella del calcolatore, o la differenza è spiegata (U21, 2026-12-26) | `test/prova-simulatore/run.sh` sul prodotto (C21, 2026-12-28): 980 programmi su 999 entro un'ora, 19 oltre e spiegati (arrotondamento del lievito secco e istantaneo); su 36 casi nuovi 35 entro un'ora e 1 spiegato; è coerenza tra i due calcoli, non una verifica sull'impasto reale: rischio accettato della taratura rimandata (2026-12-26) |

Riferimento di CS1: le fonti pubblicate concordano tra loro solo entro un
fattore ≈ 2 [documentato: P-001], quindi vale una **fonte primaria**: per la
tonda la tabella De Santis (stesso schema frigo 4 °C → ambiente), con il
risultato dentro l'intervallo min–max delle altre fonti complete allargato
della stessa tolleranza ±25% (U5: senza allargamento 24 h @ 22 °C esce
0,044% contro 0,04%, P-008); per la teglia l'intervallo delle tre sole
ricette complete trovate (P-005). La verifica definitiva è un impasto reale
dell'utente, prima la teglia (U2, U3; non ancora fatto): per la tonda «pronto»
= volume doppio **da fine impasto**, gas del frigo compreso, misurato in due
letture (D25): la massa in un contenitore a pareti dritte fino all'uscita dal
frigo, poi una spia schiacciata accanto ai panielli. Un barattolo piccolo in
frigo non misura l'impasto **[smentita: P-019]**, il solo segno all'uscita
ignora il gas del frigo; le due letture sono **[da verificare]** (Q46). Il foglio
è `prototipi/019-segno-raddoppio/foglio.md`; per la **teglia** segna un
panetto vero alla formatura e annota il volume alla stesura e l'ora del doppio
(D28): un'osservazione accanto al giudizio sulla pizza, da cui non si corregge
la dose **[da verificare]** (Q49). Errore sulla dose, per la tonda,
(t_eq previsto / t_eq osservato)^k − 1 [documentato: P-009].

## 1. Principi

| # | Principio | Conseguenza |
|---|---|---|
| P1 | Funziona offline e senza account | tutto il calcolo nel browser; il server (I2) serve solo a chi accede, e l'app non ne dipende |
| P2 | Nessun dato raccolto oltre a quelli che l'utente sceglie di salvare | nessuna telemetria; senza accesso tutto resta sul dispositivo; con l'accesso solo identificativo Telegram, nome, ricette e osservazioni, cancellabili dall'utente (I2, U6). Lo username, salvato fino alla versione 12, è stato tolto da codice e database (C22, Q50) |
| P3 | Modello trasparente e con fonti | ogni coefficiente cita la fonte o il prototipo che lo stima; il piano mostra le ipotesi usate |
| P4 | Pochi ingressi | solo quelli di §4; tutto il resto ha un valore predefinito per tipo di pizza; i due W della miscela (I3) sono facoltativi e non cambiano dosi né orari (U12, decisa dall'utente il 2026-12-03) |
| P5 | Unità metriche, in italiano | grammi, °C, ore; percentuali sul peso della farina |
| P6 | Onesto sull'incertezza | fuori dall'intervallo coperto dal banco (temperature estreme, tempi lunghissimi) lo dice invece di dare un numero preciso |

## 2. Glossario

- **Percentuali del panettiere**: ogni ingrediente in % sul peso della farina.
- **Idratazione**: acqua / farina.
- **Maturazione**: qui, la fase in frigo dopo l'impasto (o dopo la puntata).
- **Puntata**: riposo in massa a temperatura ambiente fra impasto e frigo
  (I4), con le eventuali **pieghe** di rinforzo a serie.
- **Lievitazione**: qui, la fase a temperatura ambiente dopo il frigo.
- **Staglio**: divisione dell'impasto in panielli (tonda) o in porzioni per
  teglia.
- **Stesura**: distensione della porzione nella teglia unta, seguita da
  un'ultima lievitazione in teglia.
- **Tempo equivalente**: durata di una fase riportata a una temperatura di
  riferimento, per sommare frigo e ambiente.

- **Pronto** (tonda): volume doppio da fine impasto, gas del frigo compreso
  (D25). Per la teglia: panetti pronti da stendere, a giudizio di chi
  impasta (U25, decisa dall'utente il 2026-12-28); il doppio del
  panetto dallo staglio si annota soltanto **[da verificare]** (D28, Q49).
- **Temperatura nominale**: quella impostata per il frigo o l'ambiente, non
  quella misurata nell'impasto; è l'unica che entra nel tempo equivalente (D26).
- **Fascia**: intervallo tra il valore minimo e il massimo che il simulatore
  mostra al posto di un numero solo (D24, D26).

## 3. Architettura generale

- **Modello di calcolo**: una libreria pura, senza dipendenze, che da
  ingressi di §4 restituisce dosi, orari, W consigliato e miscela: modulo ES `app/modello.js`,
  provato con `node:test` sul banco di P-008 (D11).
- **Struttura del prodotto** (D11): file statici in `app/` (pagina,
  modello, service worker, manifest, icone); un solo passo di build, il CSS
  generato da Tailwind (scelta dell'utente, 2026-11-29), eseguito in locale e
  nella GitHub Action prima del deploy; test in `test/`. I prototipi restano
  evidenze e non si importano.
- **Simulatore** (I5, C20): un secondo modulo puro, `app/simulatore.js`, che usa
  costanti e velocità di `modello.js` e il risultato di `calcola` senza
  cambiarlo, e una sezione della pagina; nessun dato nuovo salvato
  **[verificato: C21, parziale]** sul prodotto, con l'account e un finto Telegram
  (limite accettato, U24); prima P-021, su una copia dell'app.
- **Interfaccia**: applicazione web statica installabile come PWA, con
  service worker (con la rete la versione pubblicata, senza rete la copia locale) e manifest; dopo la prima visita calcola senza
  rete, 2,3 KB nel prototipo, nessun host esterno
  **[verificato: P-007]** su Chromium. Da provare su telefono vero, Android e
  iOS (Q17). Cache e icone in `uso-offline`. La prova
  dall'inizio alla fine (modulo completo → piano, offline, 49 casi del banco)
  passa **[verificato: P-008, parziale e in campione]**, con la lettura del
  min–max di U5 (rischio accettato U8).
- **Distribuzione serverless**: solo file statici (HTML, JS, manifest,
  service worker) su un hosting statico con HTTPS, necessario al service
  worker (D9); con I2 anche le Pages Functions e D1 dello stesso progetto, usate solo dall'account. Hosting:
  Cloudflare Pages, piano gratuito, pubblicato da GitHub Actions
  (`cloudflare/wrangler-action@v4`) a ogni push su `main` (decisione
  dell'utente, 2026-11-29; D10). Pubblicato all'indirizzo
  https://impasto-pizza.pages.dev dopo build e test (C3).
- **Archivio locale** (D12): ultimi valori inseriti e **ricette preferite**
  salvate dall'utente con un nome, con lievito e quantità, e le loro
  **osservazioni**, nel localStorage del browser; nessun invio altrove (P2).
  Si perdono se l'utente cancella i dati del sito: per conservarle si
  esportano. Con I4 anche l'impasto in corso della guida (D22), non
  sincronizzato.
- **Account e sincronizzazione** (I2): server descritto in §9.
- **Analisi e scambio** (D13, D14): classifica delle ricette per voto medio
  ponderato e stima dell'errore della dose (formula di P-009 con il lievito
  usato), calcolate nel browser; esportazione JSON (reimportabile) e CSV
  (una riga per osservazione).

## 4. Ingressi e uscite

Ingressi del modello. Le ore di frigo e di ambiente l'utente non le scrive:
l'interfaccia le ricava dall'ora dell'impasto, dal giorno e dall'ora del
forno e dallo slider che divide il tempo tra le due fasi (D21, §8).

| Ingresso | Unità | Note |
|---|---|---|
| Quantità di impasto | g | peso totale dell'impasto (scelta dell'utente) |
| Idratazione | % sulla farina | predefinita per tipo |
| Temperatura ambiente | °C | |
| Ore in frigo | h | dopo l'impasto, puntata compresa (I4); 0 ammesso; dall'interfaccia (D21) |
| Temperatura frigo | °C | predefinita 4, impostabile |
| Ore a temperatura ambiente | h | dopo il frigo, fino al forno; dall'interfaccia (D21) |
| Tipo di pizza | tonda napoletana / teglia | |
| Tipo di lievito | fresco, secco attivo, istantaneo | o tutti e tre in uscita |
| W delle due farine a disposizione | W | facoltativi, solo per la miscela; salvati con la ricetta (I3, D20) |
| Grammi di lievito pesati (I5) | g | facoltativi, solo per il simulatore; proposti dalla dose, modificabili; non cambiano il piano e non si salvano (D27) |
| Puntata e pieghe (I4) | h, serie, min | facoltative, solo con il frigo; proposte dall'idratazione (§7), modificabili; non cambiano gli altri ingressi |

Uscite: farina, acqua, sale, olio, lievito in grammi (lievito con
l'arrotondamento che si pesa in casa, con equivalenze tra i tipi), e una
sequenza oraria: impasto, puntata con le pieghe e ingresso in frigo (I4,
D23), frigo, uscita dal frigo, staglio, stesura (solo
teglia), accensione del forno, forno, con la temperatura e il modo di
cottura del forno di casa (D15); gli orari sono assoluti, dall'ora
dell'impasto. Con I3 anche il W consigliato
(intervallo) e, se l'utente indica i W di due farine, i grammi di ciascuna
(§6, D19, D20). Con I5 (tonda) l'ora di «pronto» con la sua fascia, il volume
a un'ora scelta e il cuore allo staglio e al forno (§6, D24–D27).

Ricavati dalle percentuali: farina = impasto / (1 + idratazione + sale +
olio + lievito), poi ogni ingrediente come % della farina.

## 5. Valori predefiniti per tipo

| Parametro | Tonda napoletana | Teglia |
|---|---|---|
| Sale (% farina) | predefinito 2,8 (fonti 2,5–3,3) **[documentato: P-001]** | predefinito 2,2 (fonti 1,9–2,5) **[documentato: P-001]** |
| Olio (% farina) | 0 **[documentato: P-001]** | predefinito 3 (fonti 2–4) **[documentato: P-001]** |
| Idratazione predefinita | 65% (fonti 60–70%) **[documentato: P-001]** | 80% (fonti 75–85%) **[documentato: P-001]** |
| Dose di lievito | riferimento | modello della tonda × **3,6**, provvisorio fino all'impasto reale (U3). Le tre ricette complete (0,5–1,0% di fresco, P-005) stanno da 2,1 a 5,7 volte il modello della tonda: un fattore unico non regge (P-006, smentita); 3,6 è la loro media geometrica **[da verificare]** (Q30). Il piano dichiara l'incertezza (P6) |
| Staglio | regola in §7 | regola in §7 |
| Stesura | — | regola in §7 |

## 6. Modello di lievitazione

- Frigo e ambiente si sommano come **tempo equivalente a 20 °C**:
  t_eq = Σ ore_i · r(T_i) / r(20), e la dose è C · t_eq^−k. La velocità
  relativa r(T) segue la curva di Gänzle 1998 nella forma di Craig
  (r = a·x^b·e^(c·x), x = 45 − T; r(4)/r(20) ≈ 0,11, r(26)/r(20) ≈ 1,9).
  Senza tarare nulla sulle righe con frigo, predice la fonte primaria entro
  il 12,6% su programmi 18–64 h @ 4 °C + 6–8 h @ 18–22 °C
  **[verificato: P-003]**. Un Q10 unico non va bene: estrapolato a 4 °C
  sopravvaluta il frigo di 2 volte (errore fino al 49%).
- A temperatura fissa, dose di lievito e tempo sono legati da una legge di
  potenza dose × tempo^k ≈ costante, con **k = 1,19** dalla fonte primaria
  (errore massimo 5,9% su 12 punti da 6 a 24 h, 18–26 °C)
  **[verificato: P-002, parziale]**. Altre fonti hanno k 1,44–1,62: il k non si
  trasferisce tra fonti, quindi vale quello della fonte primaria (De Santis,
  U2 confermata). Con il
  tempo equivalente di D5 lo stesso k regge anche sui programmi con frigo
  fino a 64 h della fonte primaria [verificato: P-003]; con un'altra fonte
  primaria a 72 h la dose cambierebbe di ≈ 1,6 volte.
- La temperatura del frigo è un ingresso (predefinita 4 °C). Il modello non
  simula il raffreddamento del panetto in frigo né il riscaldamento
  all'uscita, e riproduce comunque la fonte primaria (P-003); con il
  calore della massa nel conto, C e k ristimati, le righe con frigo tornano
  peggio in tutte le 162 varianti provate (P-020). Non prova che il calore non
  conti: la tabella può essere a sua volta una formula. C e k sono tarati su
  temperature nominali e vogliono in ingresso temperature nominali (D26); un
  termine esplicito serve solo se la prova reale lo richiede **[da verificare]**
  (Q4, Q40).
- **Puntata** (I4): le ore di puntata si sommano al tempo equivalente alla
  temperatura ambiente, come le altre fasi (D5 senza termini nuovi); le
  pieghe non cambiano la dose. Scelta provvisoria **[da verificare]** (Q31),
  rischio accettato U18 fino al primo impasto reale con la puntata (C23):
  P-014 e P-015 `non concluso` (le ricette non danno le temperature; R1 al
  −54%). La puntata sta dentro le ore di frigo dello slider: il modello
  conta p ore alla temperatura ambiente e F − p in frigo (D23). Con la
  puntata l'app dichiara la dose indicativa (P6). Nel W consigliato (D19)
  le ore di puntata contano come ore ambiente, dentro il rischio U18
  **[documentato: C16, Q35 chiusa per annotazione]**.
- Sale, idratazione e olio non correggono la velocità: nessuna correzione
  finché un impasto reale non mostra un errore sistematico
  **[da verificare]** (Q5, rinviata a U3).
- Conversioni tra lieviti: fresco : secco attivo : istantaneo
  ≈ 1 : 0,4 : 0,33 **[documentato: P-001]** (AVPN, Lesaffre, King Arthur;
  le ricette usano rapporti da 1:0,25 a 1:0,5).

### Forza della farina (W) e miscela (I3)

- **W consigliato** (D19): un intervallo, W = 132 + 73·ln(h) ± 25, con
  h = ore a temperatura ambiente + ore di frigo / 3, limitato a 180–400. Per
  la farina un'ora di frigo pesa circa un terzo di un'ora a temperatura
  ambiente (per il lievito, D5, circa un nono): le schede dei mulini danno
  per la stessa farina ore diverse nei due casi. Costanti stimate su 20
  fasce (Dallagiovanna, Casillo, Molino Vigevano, AVPN 2022, tre ricette
  lunghe del banco), scarto quadratico medio 23,5 W (esempi e casi limite in
  `openspec/specs/calcolo-impasto`).
  È **indicativo**: le fonti si scostano dalla regola fino a 31 W, e sul
  banco 5 ricette su 7 mai usate per la stima stanno entro 20 W (massimo 22),
  con la regola più prudente delle ricette **[verificato: P-013, parziale]**.
  Il piano lo dice (P6) e non blocca chi usa una farina poco più debole.
- **Oltre la scala**: quando la curva supera W 390 (la farina più forte
  delle schede lette) l'intervallo resta 350–400 e il piano avvisa di
  accorciare il programma o di usare la farina più forte disponibile.
  Oltre 48 h il minimo è almeno 317 **[verificato: P-013]**.
- **Idratazione alta**: il centro ha un minimo che cresce dal 70% all'80%
  (`calcolo-impasto`); viene da una sola scheda e due ricette e non agisce su nessuna
  riga con dati. Temperatura ambiente e tipo di pizza non entrano nella
  regola **[da verificare]** (Q29).
- **Miscela di due farine** (D20): il W di una miscela si stima con la media
  pesata sulle masse; la quota della prima farina è
  (W obiettivo − W2) / (W1 − W2), con obiettivo il centro dell'intervallo
  consigliato, grammi arrotondati al grammo. Se l'obiettivo sta fuori dai
  due W non si estrapola: tutta la farina più vicina, con il W che si
  ottiene. I W inseriti non cambiano dosi né orari
  (limiti e casi in `openspec/specs/calcolo-impasto`). La linearità di W è indicata da una fonte tecnica (corso IAOM
  2023) e da tre guide; due la chiamano una stima, e vale per le farine 0 e
  00, non per le integrali **[documentato: P-013]**.

### Simulatore dell'impasto (I5)

Regole provate sul prodotto, per coerenza con il calcolatore e non su
impasti reali **[verificato: P-021 e C21, parziale]** (taratura: rischio
accettato; telefono: Q17).

- **Pronto** (D26, D27): t_eq,2 = (C / dose)^(1/k), con la dose ricavata dai
  grammi pesati e il tempo equivalente sulle temperature nominali; la puntata
  a temperatura ambiente, e dopo l'ora del forno si prosegue a temperatura
  ambiente. L'ora ha una fascia, da 0,79 a 1,21 · t_eq,2. Se dista dal forno più di 15 min
  il simulatore dice di quanto e perché (`simulatore-impasto`).
- **Volume** (D24): V = 1 + (t_eq / t_eq,2)^m, m da 1,189 a 1,58, come fascia
  tra 1× e 2×; sopra 2× «più del doppio», senza numero. Una curva unica non
  regge **[smentita: P-018]**; a dosi casalinghe la fascia poggia su una sola
  serie pubblicata **[da verificare]** (Q43).
- **Cuore** (D26): cilindro 2D da 24 °C, massa intera larga il doppio dell'altezza
  fino allo staglio, poi panielli da 250 g alti 4 cm; fascia sui coefficienti di
  scambio di D26. Si mostra a parte e non entra in «pronto», volume o avvisi
  **[da verificare]** (Q40, rinviata alla taratura).
- **Tenuta**: il W di D19 con l'avviso che una farina più debole può cedere
  prima; nessun numero.
- **Teglia** (D29) **[da verificare]** (Q30, Q49): «pronto» è l'ora in cui il
  tempo equivalente arriva a (3,6 · C / dose)^(1/k), cioè la regola della dose
  del piano letta al contrario, non un raddoppio; la fascia viene dai fattori
  2,1 e 5,7 delle ricette complete (P-006), da 0,64 a 1,47 volte quel tempo. Il
  volume usa la curva di D24 con il raddoppio della tonda: la massa da fine
  impasto fino allo staglio, poi il panetto dallo staglio, con il gas tolto del
  tutto o tenuto del tutto (P-022); il gas tolto dalla stesura non è contato.
  Cuore alla stesura, su panetti fino a 600 g alti 5 cm (misure assunte).

## 7. Orari di staglio e stesura

A = ore a temperatura ambiente dopo il frigo. Regole da 41 ricette
pubblicate (P-004, parziale); poche fonti mettono in frigo davvero subito.

- **Tonda**: staglio all'uscita dal frigo, appretto dei panielli per tutta
  la fase ambiente (pratica dell'utente, U4; 10 fonti su 17); senza frigo,
  staglio 30 min dopo l'impasto. Entro 1 h in 27 casi su 28 (De Santis e
  P-004) **[verificato: P-008, parziale, in campione]** (D8).
- **Teglia, staglio**: all'uscita dal frigo; con una sola teglia
  lo staglio non serve **[documentato: P-004]**, ma il programma lo mostra
  comunque.
- **Teglia, stesura**: panetto con appretto, stesura **1 h** prima del
  forno (pratica dell'utente, U4; le fonti dicono 0–1 h). La variante con
  l'impasto messo in teglia subito dopo il frigo non è supportata.
- **Avvisi**: A sotto 3 h per la tonda o sotto 2 h per la teglia è più corto
  di ogni fonte; per le fonti l'impasto deve
  essere a 15–19 °C al cuore prima di stesura o forno **[documentato: P-004]**: l'app
  non dà questa soglia, perché il tempo di riscaldamento non è provato (Q4, Q40);
  il simulatore mostra una stima del cuore non tarata (D26).
- **Puntata e pieghe** (I4): la pagina propone, secondo l'idratazione, una
  puntata con serie di pieghe che l'utente può cambiare; fasce, limiti e
  accorciamento con poco frigo in `openspec/specs/calcolo-impasto`. Regola
  scritta dai mulini e dai siti di P-014 **[da verificare]** (Q32; tenuta
  dall'utente, U20): P-017 `non concluso`, scuole e manuali non pubblicano i
  numeri; i 6 dati di professionisti trovati, sotto la soglia, indicano
  puntate più lunghe (2–3 h a 67–76%) e 2–4 serie ogni 30 min.
  La puntata sta dentro le ore di frigo scelte con lo slider: il frigo
  comincia alla fine della puntata e uscita e forno restano dove li mette
  l'utente (D23) **[verificato: P-016, parziale]**.
- **Forno di casa** (richiesta dell'utente, 2026-11-29; D15): temperature, tempi e
  preriscaldo per tipo in `openspec/specs/calcolo-impasto`; il programma
  indica quando accendere il forno. La teglia è già stesa quando si accende:
  il forno si scalda vuoto (così dice anche la guida, dal C22).
  Valori di pratica comune **[da verificare]** (Q30).

## 8. Interfaccia

Il comportamento della pagina è definito dalle specifiche di
`openspec/specs/` (`calcolo-impasto`, `interfaccia-calcolatore`, `ricette-preferite`,
`registro-osservazioni`, `analisi-ricette`, `scambio-dati`,
`uso-offline`, `guida-impasto`, `simulatore-impasto`; di quella dell'account,
`account-sincronizzazione`, c'è solo il requisito sui dati salvati, il resto è ancora nella
change C9, `account-telegram`); qui restano le scelte che le vincolano.

- Web per **smartphone**, mobile-first (D9), una pagina con modulo e piano;
  misure e tocchi in `interfaccia-calcolatore`.
- Orari (D21): giorno e ora del forno e uno slider fra frigo e ambiente; il
  comportamento in `interfaccia-calcolatore`.
- Installabile sulla schermata home (PWA, D7) e utilizzabile offline in
  cucina; da provare su telefono vero (Q17) **[da verificare]**.
- Farina (I3, U12): i due W stanno tra gli ultimi valori (D12) e nella
  ricetta salvata (D20); il comportamento in `interfaccia-calcolatore`.
- Fasi e guida (I4, D22): sezione «Guida passo per passo»
  (`app/guida.js`), passi dagli eventi del modello con istanti assoluti,
  un solo impasto in corso nel dispositivo; il comportamento in
  `guida-impasto` **[verificato: P-016, parziale; test di C17]** su
  Chromium desktop (ripetuta sul sito con C18, punti 0–4; restano il telefono, Q36, e l'uso
  vero, Q34).
  Con l'app chiusa una
  PWA non può avvisare a un'ora fissa senza un server **[documentato:
  P-016]**, rischio accettato U19: restano «Aggiungi al calendario» (.ics
  con un allarme per passo) e «Schermo acceso» (Wake Lock); che il
  calendario del telefono importi il file con gli allarmi è **[da
  verificare]** (Q36). Le spiegazioni dei passi
  dicono solo ciò che le fonti sostengono: le pieghe danno forza
  all'impasto (manuali); che lo rendano più estensibile e l'alveolatura più
  regolare non è sostenuto da misure **[documentato: P-017]**, e la guida
  non lo dice.
- Simulatore (I5, D27, D29): una sezione della stessa pagina, con gli stessi
  grammi del piano (una sola funzione, `grammiDaPesare` in
  `modello.js`); il comportamento in `simulatore-impasto`.
- Desktop (D30): da 1024 px due colonne, da 1280 px tre (ingressi, simulatore,
  piano), con i grafici di `app/grafici.js`; il comportamento in
  `interfaccia-calcolatore`.
- Account (I2, U6): pulsante «Accedi con Telegram», facoltativo; da
  collegato, sincronizzazione automatica delle ricette, nome dell'utente,
  «Esci» e «Cancella account e dati» con una breve informativa su cosa si
  salva **[da verificare]** (Q25).

## 9. Server dell'account (I2)

Solo per chi accede: l'app senza accesso non lo usa (P1). Implementato in
C9 `account-telegram`: `server/` (accesso e sincronizzazione),
`functions/api/` (rotte), `migrations/` (schema D1), `wrangler.toml`
(binding `DB`, id del client Telegram), `app/sincronia.js` (lato
telefono); provato dall'inizio alla fine con `wrangler pages dev`, D1
locale e un finto Telegram (`test/account.test.mjs`).

- **Accesso** (D16): Telegram OpenID Connect, codice + PKCE, segreto solo
  nella Function; `state` legato al browser con un cookie; token RS256
  verificato con le chiavi JWKS di Telegram (`iss`, `aud` = id del bot,
  `exp`); `sub` come chiave dell'utente **[verificato: P-010]** con un
  finto Telegram; con il Telegram vero **[da verificare]** (Q25).
- **Sessione**: cookie opaco `HttpOnly; Secure; SameSite=Lax`, 30 giorni,
  nel database solo il suo hash **[verificato: P-010]**.
- **Dati**: Pages Functions in `functions/`, D1 `impasto` (WEUR) con
  tabelle utenti, sessioni, accessi in corso, `meta` (l'epoca di D17), ricette
  (una riga per ricetta, JSON nel formato D13); schema con le migrazioni di D1.
- **Identità e cancellazioni** (D18): ogni ricetta ha un id stabile; nome,
  contenuto (ingressi e quantità) ed esistenza sono tre valori «vince
  l'ultimo», ciascuno con la sua data; la cancellazione della ricetta ha una
  data che nasconde tutte le osservazioni registrate prima, anche su altri
  dispositivi; ogni osservazione cancellata ha la sua data; un'osservazione
  è visibile se aggiunta o ripristinata dopo entrambe. La rinomina cambia
  solo il nome; salvare per nome aggiorna, o fa rivivere, la ricetta con
  quel nome. Importazione con ripristino delle
  cancellate in `scambio-dati`. Nell'app dalla change C8 `ricette-con-id` (`app/unione.js`,
  condiviso con il server). Unione
  commutativa, associativa, idempotente, convergente, nessuna cancellazione
  che torna, compatibile con `importa()` sul formato attuale
  **[verificato: P-011]** per le regole di unione (il suo invio unico è
  smentito, D17). Nomi doppi e riconciliazione per nome delle
  ricette nel formato attuale: due ricette con lo stesso nome restano
  entrambe visibili, senza perdite, e l'utente ne rinomina o cancella una
  **[documentato: design di C9; Q26 chiusa per annotazione]**.
- **Sincronizzazione** (D17): il telefono manda a pezzi (≤ 128 KB) solo le
  ricette cambiate; il server unisce con D18 entro un budget di lettura
  (≤ 256 KB tra richiesta e righe esistenti, il resto «riprova»), scrive
  con versione per utente nello stesso `batch` e condizionata alla
  versione letta (`RETURNING id`, rilettura fino a 3 volte), rifiuta la
  singola ricetta non valida, troppo grande (riga ≤ 64 KB; tetto di 30 KB
  sul telefono) o con date oltre 24 h nel futuro, e risponde a pagine
  (≤ 128 KB) con le ricette dopo il cursore, l'epoca del database e l'ora
  del server. Il telefono corregge l'orologio con l'ora del server e dà a
  ogni modifica una data successiva a tutte quelle viste; date in UTC.
  Convergenza senza perdite con orologi sfasati di ±24 h, risposte perse e
  richieste concorrenti **[verificato: P-012, parziale: punti 1–6]**; CPU per richiesta sul piano
  gratuito (10 ms) **[da verificare]** (Q27).
- **Cancellazione dell'account** (U6): elimina utente, sessioni e ricette;
  i dati nel browser restano.

## 10. Registro delle decisioni

| # | Decisione | Perché |
|---|---|---|
| D1 | Nessun backend per il calcolo, le ricette e le osservazioni; il solo server è quello dell'account facoltativo (D16), da cui l'app non dipende | P1, P2 |
| D2 | Programma fisso: impasto → (puntata con pieghe, facoltativa) → frigo → ambiente → forno | scelta dell'utente, 2026-11-28; la puntata con I4 (richiesta dell'utente del 2026-12-15, U17) |
| D3 | Quantità di impasto come totale in grammi; temperatura frigo impostabile, predefinita 4 °C | scelta dell'utente, 2026-11-28 |
| D4 | Dose ∝ ore^−k a temperatura fissa, k = 1,19 dalla fonte primaria | regge entro il 5,9% sulla fonte primaria; il k delle altre fonti non è trasferibile (P-002) |
| D5 | Tempo equivalente a 20 °C con r(T) di Craig/Gänzle, applicato a t_eq nella legge di D4 | predice le righe con frigo della fonte primaria entro il 12,6% senza tarature; un Q10 unico sbaglia fino al 49% (P-003) |
| D6 | Teglia: staglio all'uscita dal frigo | 8 fonti su 9 con il dato, entro 1 h (P-004) |
| D7 | Interfaccia: PWA statica (un HTML, service worker: con la rete la versione pubblicata, senza rete o dopo 4 s la copia locale; manifest), nessun framework | funziona offline e risulta installabile su Chromium con 2,3 KB (P-007); criteri: nessun componente in più |
| D8 | Tonda: staglio all'uscita dal frigo, senza frigo dopo 30 min; tolta la regola A − 6 h | la regola A − 6 h sbagliava 15 righe De Santis su 21; la nuova sta entro 1 h in 27 casi su 28, ricavata sugli stessi dati (P-004, P-008) |
| D9 | Interfaccia web per smartphone, mobile-first, distribuita come file statici; nessun server applicativo oltre alle Functions dell'account (D16) | decisione dell'utente, 2026-11-29; coerente con P1, D1, D7 |
| D10 | Hosting su Cloudflare Pages (gratuito, HTTPS), deploy con GitHub Actions e wrangler-action v4 | decisione dell'utente, 2026-11-29; procedura dalla documentazione Cloudflare (direct upload con CI, consultata il 2026-11-29) |
| D11 | Prodotto in `app/` come file statici; unico passo di build il CSS di Tailwind 4 (CLI, versione fissata in `package.json`), in locale e nella GitHub Action; `modello.js` modulo ES puro; test in `test/` con `node:test` e Playwright ; con I2 anche `server/`, `functions/`, `migrations/` e test con `wrangler pages dev` (C9) | scelta dell'utente per Tailwind (2026-11-29); il modello isolato si prova senza browser e regge le correzioni future (Q5, Q16) |
| D12 | Ricette preferite e ultimi valori nel localStorage del browser | richiesta dell'utente, 2026-11-29; coerente con P1, P2 |
| D13 | Formato di scambio: JSON `{formato: "impasto-pizza", versione, esportato, ricette}`; le ricette hanno id stabile e, nella sincronizzazione, i segni di cancellazione di D18; l'esportazione per l'utente ha solo ricette e osservazioni visibili; i file senza id si leggono con id `nome:<nome>` e si uniscono per nome come prima; CSV UTF-8 con BOM, una riga per osservazione | richiesta dell'utente (2026-11-29): analisi esterna e passaggio tra dispositivi senza server (P1, P2); rivista con P-011 |
| D14 | Classifica per voto medio ponderato con 2 voti fittizi da 3; errore della dose stimato con P-009 dal lievito realmente usato | una sola prova non deve vincere; il lievito usato può differire dalla ricetta. Per la tonda l'ora «pronta» è quella di D25, e il modulo lo dice. Per la teglia la stima non si fa (D28, U23): né percentuale né CSV; test della change C19 archiviata |
| D15 | Temperatura del forno e preriscaldo fissi per tipo, come indicazione testuale, senza campo nel modulo | richiesta dell'utente (2026-11-29); la dose non dipende dalla temperatura del forno, e il forno di casa ha poco margine (250–300 °C) |
| D16 | Account facoltativo con login Telegram OpenID Connect (codice + PKCE, segreto solo nella Function, verifica RS256 via JWKS), sessioni opache con hash in D1 | scelta dell'utente (Cloudflare Functions + D1, Telegram), 2026-11-29; il widget con hash è archiviato come legacy; P-010 |
| D17 | Sincronizzazione: pezzi delle sole ricette cambiate, unione D18 sul server con budget, versione per utente e scrittura condizionata in un `batch`, rifiuti per ricetta, pagine dopo un cursore con epoca, orologio corretto con l'ora del server e logico | P-010; P-011 `smentita` sull'invio unico; P-012 `parziale`: punti 1–6 sì, CPU da misurare su Workers (Q27) |
| D18 | Identità e cancellazioni: id stabile; nome, contenuto ed esistenza «vince l'ultimo»; date di cancellazione della ricetta e delle osservazioni; rinomina come cambio del nome; importazione che unisce le visibili e ripristina le cancellate | P-011: unione convergente e senza cancellazioni che tornano in 400 simulazioni, 3 revisori |
| D19 | W consigliato come intervallo, dalle ore equivalenti per la farina (ambiente + frigo/3) con una curva logaritmica stimata sulle schede dei mulini, ±25 W, limitato a 180–400; sostituisce l'avviso oltre 48 h; calcolato in `app/modello.js` | richiesta dell'utente (2026-12-03); P-013 `parziale`: una somma semplice delle ore non regge le schede, le fonti discordano di ±25–30 W, quindi un intervallo e non un numero (Q29) |
| D20 | Miscela di due farine con la media pesata dei W sulle masse, obiettivo il centro dell'intervallo di D19, senza estrapolare fuori dai due W; i due W sono ingressi facoltativi della ricetta salvata, quindi anche del formato D13 e della sincronizzazione (le ricette senza W restano valide) | richiesta dell'utente e U12 (2026-12-03); P-013: fonte tecnica (IAOM 2023) e tre guide, formula inversa provata su 1000 casi; nessun componente nuovo |
| D21 | Orari solo nell'interfaccia: l'utente fissa ora dell'impasto e del forno e divide il tempo con uno slider; modello, ricette, formato D13 e sincronizzazione restano in ore di frigo e di ambiente; alla riapertura tornano le ore, non gli orari | richiesta dell'utente (2026-12-08); C13 e C14 archiviate con i loro test (`test/interfaccia.test.mjs`); nessun cambio a D13, D17, D18 |
| D22 | Guida (I4): i passi si ricavano dagli eventi di `calcola` più puntata e pieghe, senza cambiare il modello; istanti assoluti (ms UTC: le ore sono reali anche al cambio dell'ora); un solo impasto in corso, salvato nel dispositivo (istante d'inizio e ingressi del modulo, puntata compresa) e non sincronizzato né esportato; avvio non disponibile con un calcolo o una puntata non validi; aggiornamento con un timer e `visibilitychange` (che chiede di nuovo il Wake Lock); con l'app chiusa nessun avviso, solo calendario (.ics) e Wake Lock | P-016 `parziale`: 126 esecuzioni e 7 casi a mano, pagina offline con il service worker del prodotto; P1 e D1 (nessun server per gli avvisi); estende D21 (gli orari restano dell'interfaccia); nel prodotto con C17 (`app/guida.js`), dai test della change archiviata |
| D23 | Puntata (I4): ingresso facoltativo del modello e della ricetta (ore, serie di pieghe, intervallo), solo con il frigo; le ore di puntata stanno dentro le ore di frigo dello slider e `calcola` le conta alla temperatura ambiente (D5), il frigo per il resto; la proposta di partenza viene dalla regola di §7; campo facoltativo del formato D13, della sincronizzazione e dell'esportazione, come i W di D20 (le ricette senza puntata restano valide); il programma ha l'evento `frigo` «In frigo» alla fine della puntata, da cui C17 ricava l'ingresso in frigo; limiti in §7, una puntata non valida si ignora con un avviso | P-016 (puntata dentro le ore di frigo, uscita e forno fermi); U18 (le ore di puntata come ore ambiente, rischio accettato); P-017 (regola, U20); precedente di D20 per i campi facoltativi; test della change C16 archiviata |
| D24 | Volume nel simulatore (I5, tonda): fascia V = 1 + (t_eq/t_eq,2)^m con m da 1,189 a 1,58 e raddoppio all'ora di D4 ±21% (dose ±25%); solo tra 1× e 2×, oltre «più del doppio» senza numero; fuori dal campo di D4 (dose 0,03–0,4%, 18–26 °C) lo dice (P6) | P-018 `smentita`: la curva unica cade su 6 serie pubblicate su 7 e a dosi del 4–6% sbaglia l'ora fino a 9 volte; a 0,066% e 22 °C (Covino 2023) l'ora regge (+12%) e 15 punti su 17 stanno nella fascia, in campione (Q43) |
| D25 | «Pronto» nell'impasto reale (tonda): 2× da fine impasto o, con le pieghe, dall'ultima serie (la crescita precedente non si conta), Vu + Vspia − 1 = 2, con Vu letto sulla massa all'uscita dal frigo e Vspia su un pezzo preso all'uscita, schiacciato, accanto ai panielli; l'ora che ne esce è quella della stima dell'errore (D14) | P-019 `smentita` (conto sul modello, nessuna misura): 30 g in vetro tenuti in frigo stanno entro 30 min dall'impasto solo nel 26% dei casi, il solo segno all'uscita (P-009) legge di solito meno di 2×; le due letture sono da provare (Q46) |
| D26 | Simulatore (I5): t_eq, volume e «pronto» sulle temperature nominali, come `calcola`; la temperatura al cuore si calcola a parte (cilindro 2D, λ 0,33 W/m·K, h 4,5–8,5 W/m²·K in frigo e 6–12 in aria), si mostra come fascia «non tarata» e non decide «pronto» né avvisi | P-020 `non concluso`: nessuna serie pubblicata per verificare il cuore (h del frigo da due pagnotte con forma assunta, h in aria di seconda mano); su De Santis il conto nominale batte quello con il calore in tutte le varianti; C e k sono tarati su valori nominali; rischio accettato della taratura rimandata (Q40) |
| D27 | Simulatore (I5): l'ora di «pronto» viene dai grammi pesati, proposti dalla dose a 0,1 g e a 0,01 g sotto 1 g, modificabili; oltre 15 min dal forno la pagina dice di quanto e perché (arrotondamento o lievito cambiato). Piano e simulatore mostrano gli stessi grammi. Tenuta: il W di D19 con un avviso a parole. Teglia: vedi D29 (fino alla versione 15 non disponibile). Sostituisce lo 0,1 g fisso di Q9 | P-021 `parziale`: con i grammi proposti 980 casi su 999 entro un'ora; con quelli che il piano mostrava prima di C19 (0,1 g sempre) 372 oltre un'ora e 47 «0,0 g»; `calcola` non cambia, ricalcolo entro 100 ms con la CPU 4 volte più lenta |
| D28 | Segno del raddoppio nell'impasto reale (teglia), da annotare accanto al giudizio di «pronto» (U25): almeno 2× del panetto dallo staglio, letto alla stesura su un panetto vero in un contenitore segnato, senza spia; si stende all'ora del piano e il raddoppio resta un'osservazione: niente correzione della dose né percentuale d'errore dell'app (D14) finché non c'è un impasto reale (Q49) | P-022 `parziale`: su 18 gruppi di ricette 11 danno solo ore, 6 il doppio nell'appretto (3 detto del panetto), nessuno il doppio da fine impasto. Con la dose × 3,6 il modello mette il panetto alla stesura tra 1,3 e 3,4×, e il doppio da fine impasto prima, in 12 programmi su 15 già in frigo |
| D29 | Simulatore per la teglia: «pronto per il forno» = regola della dose × 3,6 letta al contrario, fascia dai fattori 2,1–5,7; volume della massa fino allo staglio, poi del panetto dallo staglio (gas tolto o tenuto); cuore alla stesura; dichiarato più incerto della tonda. Non corregge la dose (D28 resta) | richiesta dell'utente, 2026-12-29, che supera il «non disponibile» di D27; P-006 (fattori), P-022 (conto del panetto), D24; nessun impasto reale: Q30, Q49, change C11; test in `test/simulatore.test.mjs` |
| D30 | Desktop: stessa pagina e stesso ordine del documento, disposta in colonne con CSS grid da 1024 e 1280 px; grafici SVG scritti a mano in `app/grafici.js` (crescita, cuore, composizione, programma in scala con il lavoro del lievito), senza librerie; sotto 1024 px c'è solo il programma in scala, gli altri non si disegnano né si calcolano | richiesta dell'utente, 2026-12-29; D7 (nessun componente in più), P1; test in `test/desktop.test.mjs` |

## 11. Questioni aperte

Il backlog completo, con il rischio di ciascuna voce, è in
`docs/affinamento/stato.md`.

- Il modello è verificato contro tabelle che sono a loro volta formule, e
  il banco della teglia ha solo 3 ricette complete (P-005): solo un impasto
  reale per tipo lo valida (U3, Q30, change `prova-impasto-reale` e
  `prova-impasto-tonda`), ed è
  anche l'unica misura di CS4. Da lì dipendono le correzioni per sale,
  idratazione e olio (Q5), il riscaldamento dopo il frigo (Q4) e la taratura
  del W consigliato, che oggi viene dalle schede dei mulini (Q29).
- La PWA funziona offline anche su un telefono vero, in particolare iOS, ed è
  comoda da usare con una mano? (Q17)
- (I4) Quanto lievito con la puntata prima del frigo (Q31: le fonti
  pubblicate non bastano; rischio accettato, U18, fino all'impasto reale), quale schema
  di pieghe (Q32: scuole e manuali senza numeri, P-017; regola tenuta
  dall'utente, U20, fino al primo impasto con la puntata), se il calendario del telefono prende gli allarmi della
  guida (Q36) e se la guida basta durante un impasto vero (Q34, misura di CS8).
- (I5) La fascia del volume a dosi casalinghe (Q43), la temperatura al cuore
  (Q40, da misurare con una sonda), il doppio dei
  panetti della teglia (Q49), le due letture del raddoppio su un impasto vero (Q46), la prova
  d'uso del simulatore sul telefono (Q17).
- (I2) L'accesso con il Telegram vero e la CPU reale delle Functions sul
  piano gratuito (Q25, Q27).

- (I4) Nella guida, con la teglia e poco ambiente, un solo passo dice di far
  lievitare e di stendere (Q53).

## 12. Fuori ambito (per ora)

- Lievito madre, biga, poolish.
- Programmi diversi da impasto → (puntata, I4) → frigo → ambiente (per
  esempio più fasi in frigo o in ambiente alternate).
- Teglia stesa subito dopo il frigo con lunga lievitazione in teglia (U4).
- Nel simulatore (I5): effetto delle pieghe sul volume, alveolatura e
  sviluppo del glutine come numeri (nessuna misura per le pieghe a mano,
  P-017).
- Sensori, camere di lievitazione, integrazioni domotiche.
- Uso professionale; condivisione di ricette tra utenti (U6). Account e
  sincronizzazione sono entrati con I2.
- Altri prodotti da forno (pane, dolci).
- Altri indici della farina (P/L, proteine, stabilità), farine integrali
  nella miscela, miscele di tre o più farine (I3).
