# Stato dell'affinamento

- Iterazioni eseguite: 36
- Iterazioni consecutive senza progressi: 0
- Ultimo prototipo: P-022
- Ultima revisione di coerenza: iterazione 36 (2026-12-28)
- Prossima revisione di coerenza: all'iterazione 41 o alla terza change
  archiviata dall'ultima, se arriva prima
- Change archiviate dall'ultima revisione di coerenza: 1 (l'evento di
  archiviazione lo aumenta di uno, la revisione di coerenza lo azzera; alla
  terza la revisione è dovuta)
- Revisione d'impegno in attesa: nessuna
- Ultima revisione d'impegno confermata: R11 (dall'utente, 2026-12-28); R10 il 2026-12-28; R09 il 2026-12-27: **LCA di I5 raggiunto**; R08 e R07 il 2026-12-16 (LCA di I4)

Metodo Spirale 1.15 dal 2026-12-17 (skill copiata dalla versione italiana
del metodo; le regole delle versioni 1.6–1.14 valgono dalla 22ª
iterazione, quelle della 1.15 dalla prossima; nulla di già scritto si riscrive). I criteri delle versioni 1.3–1.5 (condizioni di successo
numerate con la misura e nel piano, contatore delle change, change della
prova) sono applicati dalla revisione dell'iterazione 20; P-011 e P-012
restano nel formato di allora, senza riga «Portata». Voci chiuse e domande
decise in `stato-archivio.md`.

## Traguardi

| Traguardo | Criterio | Stato |
|---|---|---|
| LCO | scopo, principi, fuori ambito e condizioni di successo confermati dall'utente | sì: 2026-11-28 (U1) |
| LCA 1 | nessuna voce aperta di priorità A | sì per il prodotto base e per I1–I5 (Q31 di I4 rinviata con il rischio accettato U18, Q40 di I5 con quello della taratura) |
| LCA 2 | nessun [da verificare] nelle sezioni di architettura senza voce o rischio accettato | sì: ognuno ha la sua voce (Q4, Q5, Q17, Q25, Q27, Q29; Q26 chiusa alla revisione dell'iterazione 28; di I4: Q31 con il rischio U18, Q32, Q36; Q35 chiusa da C16, Q38 da C17; di I5 in §6 e §8: Q40, Q43, Q46, Q49, e Q47 chiusa da C19; fattore della teglia e forno di casa: Q30) |
| LCA 3 | ogni decisione D coperta da prototipo, fonte o decisione dell'utente; una D nata in una change, dai test della change archiviata | sì: D1–D30 coperte (D29 e D30 da richiesta dell'utente e test, D29 con il rischio accettato U27; D22 da P-016, D23 da P-016, U18 e P-017, D15 dai test di C7, D21 dai test di C13 e C14, D16 da P-010, D17 da P-010–P-012, D18 da P-011, D19 e D20 da P-013, D24 da P-018 e D25 da P-019 con portata limitata, D26 da P-020 `non concluso` con il rischio accettato della taratura, D27 da P-021 `parziale`, D28 da P-022 `parziale` con Q49) |
| LCA 4 | prova dall'inizio alla fine, `confermata` o `parziale` con i punti falliti tra i rischi accettati; verifica su dati non usati per tarare o prova reale, oppure rischio accettato | sì con rischio accettato (U8, 2026-11-29): P-008 è `parziale` e in campione, il punto 3 fallito e l'assenza di verifica esterna stanno tra i rischi accettati fino all'impasto reale (U3) |
| LCA 5 | ultima revisione d'impegno confermata | sì: R11 confermata il 2026-12-28 (R09 il 2026-12-27, LCA di I5) |
| IOC | ogni change del piano archiviata o rinviata dall'utente; nessuna voce A aperta o rischio accettato; prova dall'inizio alla fine ripetuta sul prodotto con lo stesso banco e la stessa soglia; ogni condizione di successo (CS-n) misurata sul prodotto o rischio accettato; conferma dell'utente | **sì per il prodotto base con i criteri 1.2** (C1–C7, U10 confermata il 2026-11-29). Con i criteri 1.5: CS1, CS4 e CS6 con rischio accettato (U8, U14, U11), CS2, CS3, CS5 misurate; CS4 si misura con C11 (teglia) e C23 (tonda) |
| I1 · LCO | scopo allargato a quaderno di esperienze e analisi (§0) | sì: decisione dell'utente, 2026-11-29 |
| I1 · LCA | «nessuna voce A o B» (localStorage, file), confermato dall'utente | sì: U9 confermata il 2026-11-29; C4 archiviata |
| I2 · LCO | account facoltativo con Telegram, Cloudflare Functions + D1; P1, P2 riformulati (§0, §1) | sì: scelta dell'utente e U6, 2026-11-29 |
| I2 · LCA | criteri LCA limitati alle voci di I2 | **sì**: 1–4 (4 con rischio accettato U11), 5 R05 confermata il 2026-11-29 |
| I2 · IOC | criteri IOC limitati a I2 | no: C8 archiviata, C9 pubblicata ma non archiviata (Q25 Telegram vero, Q27 CPU reale); CS6 con rischio accettato U11 |
| I3 · LCO | scopo allargato al W consigliato e alla miscela di due farine (§0 punto 4, P4) | sì: richiesta dell'utente e U12 decisa il 2026-12-03 (i W si salvano con la ricetta) |
| I3 · LCA | criteri LCA limitati alle voci di I3 | **sì** (2026-12-03): 1 sì (Q28 chiusa, Q29 è C); 2 sì (Q29); 3 sì (D19, D20 da P-013); 4 con rischio accettato (U13): P-013 `parziale`, prova nell'app nella change C10; 5 U12 e U13 decise dall'utente |
| I3 · IOC | criteri IOC limitati a I3 | **sì** (U16, confermata dall'utente il 2026-12-08): C10 e C12 archiviate e pubblicate; nessuna voce A; la regola riprovata sul prodotto con il banco di P-013 (`test/modello.test.mjs`); CS7 (U15) con rischio accettato U13 fino a C11 |
| I4 · LCO | scopo allargato a puntata con pieghe prima del frigo, fasi e guida in tempo reale (§0 punto 5, CS8); tocca D2 e il fuori ambito di §12 | sì: richiesta dell'utente e U17 decisa il 2026-12-15 (scopo e CS8 confermati; guida con l'app aperta) |
| I4 · LCA | criteri LCA limitati alle voci di I4 | **sì** (2026-12-16): 1 sì (Q31 rinviata con il rischio U18); 2 sì (Q31, Q32 rinviata con la regola tenuta, U20; Q35, Q36, Q38); 3 sì (D22 da P-016); 4 sì con rischio accettato (U19); 5 R07 confermata dall'utente |
| I4 · IOC | criteri IOC limitati a I4 | no: C15–C17 archiviate e pubblicate (versione 12); C18 applicata, punti 0–4 sì sul sito, manca il telefono (punto 5); CS8 con Q34 in C23; rischi U18, U19 |
| I5 · LCO | scopo allargato al simulatore dell'impasto: temperatura al cuore, volume, avviso sulla tenuta (§0 punto 6); toglie il calcolo al contrario dal fuori ambito di §12 | sì: scopo e condizione di successo CS9 (U21) confermati dall'utente il 2026-12-26 |
| I5 · LCA | criteri LCA limitati alle voci di I5 | **sì** (2026-12-27): 1 sì (Q45 chiusa, Q40 rinviata con il rischio accettato); 2 sì (Q40, Q43 e, dalla revisione dell'iterazione 33 che ha portato I5 in §3–§8, Q47); 3 sì (D24 da P-018, D25 da P-019, D26 da P-020 con il rischio accettato, D27 da P-021); 4 sì con rischi accettati (P-021 `parziale`, U22; taratura rimandata); 5 R09 confermata dall'utente |
| I5 · IOC | criteri IOC limitati a I5 | no: C19–C21 archiviate, prova ripetuta sul prodotto (C21 `parziale`, lettura del punto 7 accettata con U24), CS9 misurata; mancano la prova d'uso sul telefono (Q17, sulla versione 15, pubblicata) e la conferma dell'utente; taratura rimandata (Q40, Q43, rischio accettato) |

## Backlog

Stati: `aperta`, `in corso`, `chiusa`, `bloccata`, `non conclusa`, `rinviata`.
Priorità riviste alla revisione dell'iterazione 36: invariate; Q50, Q51 (B) e Q52 (C) nella change C22, archiviata (tutte in archivio); nuova Q53 (C); Q41 in archivio; Q34 e Q46 `rinviata` come le altre che aspettano l'impasto (U3). Q36 aspetta C18, Q25 e Q27 le attività 4.3 e 4.4 di C9.
`RE = P × I` (P probabilità che l'ipotesi sia falsa, I impatto sulla specifica,
entrambi da 1 a 3). Priorità: A se blocca altre voci o un criterio LCA, oppure `RE ≥ 6`, B se `RE` 3–4, C se
`RE ≤ 2`. Una riga sta sotto i 200 caratteri: i dettagli stanno in `ESITO.md`.
A ogni revisione di coerenza le voci chiuse e le domande decise passano in
`stato-archivio.md`, con le stesse tabelle.

| # | Questione | Tipo | P | I | RE | Pri. | Dipende da | Stato | Esito |
|---|---|---|---|---|---|---|---|---|---|
| Q4 | Raffreddamento e riscaldamento del panetto in frigo (§6, §7) | Prototipo | 2 | 2 | 4 | B | U3 | rinviata | a U3; i 15–19 °C al cuore sono un dato delle fonti; il simulatore mostra solo una stima non tarata (D26) |
| Q5 | Correzioni della velocità per sale, idratazione e olio (§6) | Prototipo | 2 | 2 | 4 | B | U3 | rinviata | a U3: nessuna correzione senza errore sistematico |
| Q17 | PWA su telefono vero, Android e iOS: offline, installazione, uso con una mano, slider e selettori di giorno e ora (§3, §8) | Prototipo | 2 | 1 | 2 | C | — | rinviata | all'utente, `docs/prova-telefono.md`; comprende la prova d'uso del simulatore (sezione «Simulatore», dopo la pubblicazione della versione 14), che serve all'IOC di I5 |
| Q27 | (I2) CPU reale delle Functions (10 ms) con i pezzi di D17; budget anche in osservazioni (§9). Tocca: D17 | Prototipo | 2 | 2 | 4 | B | — | aperta | nelle analitiche di Cloudflare, attività 4.4 della change C9 |
| Q25 | (I2) Accesso con il Telegram vero e interfaccia dell'account sul telefono (§8, §9). Tocca: D16 | Prototipo | 2 | 1 | 2 | C | — | aperta | attività 4.3 della change C9: primo accesso dal telefono dell'utente |
| Q29 | (I3) W consigliato sugli impasti dell'utente: fonti discordi, idratazione alta e temperatura non provate (§6); misura di CS7. Tocca: D19 | Prototipo | 2 | 1 | 2 | C | U3 | rinviata | a U3: serve il W annotato negli impasti reali, dopo C10 |
| Q31 | (I4) Dose di lievito con la puntata prima del frigo: somma al tempo equivalente (H1) da verificare (§6). Tocca: D2, D5, P-008 | Ricerca+Prototipo | 2 | 3 | 6 | A | U3 | rinviata | P-014, P-015 `non concluso`: le fonti pubblicate non danno le temperature; rischio accettato (U18, 2026-12-15) fino al primo impasto reale, fatto con la puntata (C23) |
| Q32 | (I4) Regola di puntata e pieghe per tipo e idratazione, verificata su scuole o manuali (§7). Tocca: D8 | Ricerca | 2 | 2 | 4 | B | U3 | rinviata | P-014, P-017 `non concluso`: scuole e manuali non pubblicano i numeri (6 dati da professionisti, tutti fuori dalla regola: puntate più lunghe); la guida propone la regola modificabile; l'utente tiene la regola (U20, 2026-12-16); verifica al primo impasto reale con la puntata (C23) |
| Q36 | (I4) Calendario del telefono con il .ics della guida: iPhone (anche da PWA) e Android, allarmi compresi (§8). Tocca: D22. Nella change C18 | Prototipo | 2 | 1 | 2 | C | Q17 | aperta | P-016: Google Calendar importa solo dal computer; iOS solo fonti secondarie |
| Q34 | (I4) Prova d'uso della guida durante un impasto vero (misura di CS8). Nella change C23 | Prototipo | 2 | 1 | 2 | C | Q33, U17 | rinviata | a U3: serve l'impasto dell'utente (C23) |
| Q30 | Impasto reale per tipo seguendo il piano (U3): misura di CS4, verifica fuori campione di CS1 (§0, §6). Tocca: P-008, D4, D5. Prima della change 23 | Prototipo | 2 | 2 | 4 | B | U3 | bloccata | serve l'impasto dell'utente, prima la teglia; si registra con le osservazioni dell'app |
| Q40 | (I5) Temperatura al cuore per peso e contenitore, senza doppio conteggio con la fonte primaria (§0, §6). Tocca: D5, Q4, D25 | Ricerca+Prototipo | 3 | 2 | 6 | A | U3 | rinviata | alla taratura rimandata dall'utente (rischio accettato 2026-12-26); P-020 `non concluso`: nessuna serie pubblicata con le dimensioni, nessuna in aria; intanto temperature nominali nel conto e cuore a parte come fascia (D26) |
| Q43 | (I5) Fascia di D24 a dosi casalinghe: forma, ora, effetto di dose, temperatura e frigo (§0). Tocca: D24, D4 | Prototipo | 2 | 2 | 4 | B | U3 | rinviata | alla taratura rimandata dall'utente (2026-12-26): una sola serie pubblicata (P-018) |
| Q49 | (I5) Teglia: il 2× dei panetti su un impasto vero, la sua ora, e la stima dell'errore dell'app per la teglia. Nella change C11. Tocca: D28, D14, Q30 | Prototipo | 2 | 2 | 4 | B | U3 | rinviata | a U3: serve l'impasto dell'utente; foglio di P-019, parte 5b |
| Q46 | (I5) Le due letture di D25 su un impasto vero: Vu sulla massa, spia schiacciata, freddo e CO₂. Nella change C23. Tocca: D25, D14 | Prototipo | 2 | 1 | 2 | C | U3 | rinviata | a U3: serve l'impasto dell'utente (C23) |
| Q53 | Guida, teglia con al massimo 1 h di ambiente: staglio e stesura cadono nello stesso passo, che dice «mettili coperti a lievitare» e subito dopo «Stendi l'impasto» (§7). Tocca: D22 | Annotazione | 2 | 1 | 2 | C | — | aperta | revisione del criterio di C22; oggi c'è solo l'avviso `ambiente-corto` |

## Implementazione

Dopo LCA: il piano delle change di OpenSpec (`openspec/changes/`), in ordine
di dipendenza. Ogni decisione D sta in almeno una change o è rinviata con il
motivo; ogni condizione di successo sta nella change che la misura sul
prodotto, o è un rischio accettato. La change che porta la prova di un
traguardo contiene solo la prova. Stati: `da fare`, `in corso`, `archiviata`, `rinviata`.

| # | Change | Copre (D, Q, CS) | Dipende da | Stato |
|---|---|---|---|---|
| C1 | `modello-calcolo`: modulo JS puro `app/modello.js` (ingressi §4 → dosi, conversioni, sequenza oraria, avvisi §5–§7), test `node:test` con il banco di P-008 | D2, D3, D4, D5, D6, D8, D11; Q4 (avvisi testuali), Q5 (correzioni: nessuna finché non verificate), Q10 (nessun ingresso W; avviso eventuale), Q16 (fuori ambito per D2: solo avviso); CS1, CS3 | — | archiviata |
| C2 | `interfaccia-mobile`: `app/index.html` + Tailwind mobile-first (§8): modulo, piano, avvisi, ora di inizio, arrotondamento delle dosi, ultimi valori e ricette preferite in localStorage | D3, D9 (interfaccia), D11, D12; Q9, Q12 | C1 | archiviata |
| C3 | `pwa-pubblicazione`: service worker con cache versionata e pulizia, manifest, icone PNG (anche `apple-touch-icon`), workflow che genera il CSS e pubblica `app/` invece del prototipo, prova dall'inizio alla fine di P-008 ripetuta sul prodotto (IOC), prova su telefono vero | D1, D7, D9 (serverless), D10, D11; Q17; CS2 | C2 | archiviata |
| C4 | `registro-impasto` (allargata da I1): ricette con lievito e quantità, osservazioni multiple, stima dell'errore della dose, classifica, esportazione JSON e CSV, importazione | D11, D12, D13, D14; Q20; CS5 | C1, C2 | archiviata |
| C5 | `ora-inizio-e-fine`: 12 h di frigo predefinite, ora d'inizio attuale, stima della fine sotto l'ora d'inizio (richiesta dell'utente) | D12; §8 | C2 | archiviata |
| C6 | `aggiornamento-immediato`: con la rete la versione pubblicata subito, copia locale solo offline (segnalazione dell'utente) | D7 | C3 | archiviata |
| C7 | `temperatura-forno`: temperatura e modo di cottura per tipo, accensione del forno nel programma (richiesta dell'utente) | D15 | C1, C2 | archiviata |
| C8 | `ricette-con-id` (I2): modello di D18 nell'app (id, cancellazioni con data, tetto), migrazione dei dati salvati, importazione con ripristino, `app/unione.js` condiviso | D18 | C4 | archiviata |
| C9 | `account-telegram` (I2): Functions e migrazioni D1, accesso con Telegram, sincronizzazione D17, uscita e cancellazione dell'account con informativa, difetti annotati in P-011 e P-012; misura della CPU, prova vera dal telefono | D16, D17; Q25, Q26, Q27; CS6 | C8 | in corso: pubblicata il 2026-11-29 (migrazione sul D1 vero, Action verde); restano le attività 4.3 e 4.4 (Q25, Q27) |
| C10 | `farina-w-miscela` (I3): W consigliato nel piano al posto dell'avviso oltre 48 h, sezione facoltativa «Ho due farine» con i grammi di ciascuna, i due W salvati con la ricetta (campo facoltativo di D13, anche in sincronizzazione ed esportazione); funzioni in `app/modello.js`, test con `prototipi/013-w-consigliato-miscela/fonti.csv` | D19, D20, D13; Q29 | C1, C2, C8 | archiviata |
| C12 | `miscela-sempre-grammi` (I3, segnalazione dell'utente): la sezione «Ho due farine» mostra sempre i grammi di entrambe le farine e il W ottenuto, con la spiegazione sotto quando l'obiettivo è fuori dai due W; con un solo campo chiede l'altro; versione dell'app in fondo alla pagina; solo interfaccia, il calcolo di D20 non cambia | D20 | C10 | archiviata |
| C13 | `ora-forno-maturazione` (richiesta dell'utente, come C5): giorno e ora del forno al posto delle ore di frigo e di ambiente, slider della maturazione con l'ora d'uscita dal frigo accanto; ore ricavate dall'interfaccia, il calcolo non cambia | D2, D12, D21 | C5, C12 | archiviata |
| C14 | `riapertura-stessa-ricetta` (richiesta dell'utente): all'apertura l'ultima ricetta con le sue ore di frigo e di ambiente, impasto adesso e forno spostato delle stesse ore; tolta l'ora del forno salvata da C13 | D12, D21 | C13 | archiviata |
| C15 | `orari-cambio-ora` (correzione, Q37): gli orari del programma dagli istanti assoluti (ms) invece che dall'ora di casa, così restano giusti attraverso il cambio dell'ora; test con i casi H4–H6 di P-016; solo interfaccia | D21; Q37 | C13, C14 | archiviata |
| C16 | `puntata-modello` (I4): puntata facoltativa (ore, serie, intervallo) come ingresso del modello e della ricetta; `calcola` conta le ore di puntata alla temperatura ambiente dentro le ore di frigo (il frigo comincia dopo), dose dichiarata indicativa con la puntata (P6, U18); proposta di partenza dalla regola di P-017 per idratazione; campo facoltativo in D13, sincronizzazione ed esportazione (come i W di D20); W consigliato con la puntata come ore ambiente | D23, D5, D13, D19; Q35 | C10, C14 | archiviata |
| C17 | `guida-tempo-reale` (I4): sezione della guida nel prodotto (D22): fasi dagli eventi del modello, «Avvia l'impasto adesso», fase corrente con che cosa fare, perché e conto alla rovescia, impasto in corso nel dispositivo, calendario .ics e «Schermo acceso»; testi senza le affermazioni non sostenute (Q38); service worker con i file nuovi | D22, D7, D12; Q38 | C15, C16 | archiviata |
| C18 | `prova-guida` (I4, change della prova per l'IOC di I4): la prova di P-016 ripetuta sul prodotto (eventi, stato ogni minuto, pagina offline, ricarica, cambio dell'ora, .ics, Wake Lock), più calendario e schermo sul telefono dell'utente; nessuna correzione al prodotto | D22; Q36 | C17 | in corso |
| C19 | `grammi-lievito-e-testi` (I5, correzioni): una sola funzione in `app/modello.js` per i grammi che si pesano (0,1 g, 0,01 g sotto 1 g nel tipo scelto), usata nei sei punti di `app/ui.js` che li mostrano; «Lievito usato» accetta i centesimi; «Pronta» dice come si misura (tonda D25), e per la teglia la percentuale d'errore non si mostra (D28); «va in frigo subito» solo senza puntata; testi di `ricette-preferite` e `openspec/config.yaml` con la sincronizzazione. Dose e orari non cambiano | D27 (grammi), D14, D23, D25, D28; Q47, Q48 | C4, C16 | archiviata |
| C20 | `simulatore-impasto` (I5): modulo puro `app/simulatore.js` e sezione della pagina, solo tonda, dai grammi di C19; ora di «pronto» con la fascia e la causa dello scarto, volume a un'ora scelta, cuore a parte, tenuta a parole, «non tarato»; file nuovi nel service worker; scrivere il W di una farina non azzera i grammi, cambiare i grammi non sposta il cursore dell'ora. `calcola` non cambia, niente di nuovo si salva | D24, D26, D27, D11, D7, D19; Q40, Q43 (rinviate, rischio accettato della taratura) | C19 | archiviata |
| C21 | `prova-simulatore` (I5, change della prova per l'IOC di I5): la prova di P-021 ripetuta sul prodotto con gli stessi casi, soglie e varianti sbagliate, più i casi aggiunti dal revisore, i valori digitati e l'accesso con il finto Telegram (niente del simulatore nei dati salvati o inviati); prova d'uso del simulatore dal telefono in `docs/prova-telefono.md`; nessuna correzione al prodotto | CS9; D27; Q17 (la parte sul simulatore); rischio accettato U22 | C20 | archiviata |
| C22 | `correzioni-username-e-teglia` (correzioni, prima delle prove dell'utente): lo username Telegram non si salva più, con migrazione che lo cancella; testi della guida per la teglia; testi minori e test mancanti. Dose, orari e formato dei dati non cambiano | P2, D16, D22, D15, D25, D27; Q50, Q51, Q52 | C17, C19, C20 | archiviata |
| C11 | `prova-impasto-reale`: sola prova: il primo impasto reale, in **teglia senza puntata**, seguendo il piano, registrato con le osservazioni dell'app (voto compreso) e con il foglio di P-019; criterio scritto a prodotto congelato; nessuna correzione al prodotto | CS4, CS1 (verifica fuori campione), CS7; Q30, Q29, Q49 e D28 | C4, C10, C19, C22 | da fare: serve l'impasto dell'utente (U3), con la versione di C22 pubblicata |
| C23 | `prova-impasto-tonda`: sola prova: un impasto reale di **tonda con la puntata e la guida**, registrato come in C11; criterio scritto a prodotto congelato; nessuna correzione al prodotto | CS4, CS1, CS7, CS8; Q31 e Q32 (dose e pieghe con la puntata), Q34 (prova d'uso della guida), Q46 e D25 | C11, C17, C20 | da fare: serve l'impasto dell'utente (U3) |
| C24 | `teglia-e-desktop` (richiesta dell'utente, fatta senza change OpenSpec): simulatore anche per la teglia (`app/simulatore.js`), pagina in colonne e grafici da 1024 px (`app/grafici.js`), versioni 16 e 17; dose, orari e dati salvati non cambiano | D29, D30, D7; Q30 e Q49 restano a C11 | C20, C22 | in corso |

Change di I4 (C15–C18) nel piano dall'iterazione 27, di I5 (C19–C21) dall'iterazione 35. Dall'iterazione 36:
C22 raccoglie i difetti trovati alla revisione e precede le prove dell'utente; C11 è divisa in due (più
di cinque voci Q), prima la teglia senza puntata e poi la tonda con la puntata e la guida (C23), così il
fattore della teglia e la puntata non si confondono (U26). C19–C22 sono pubblicate insieme (versione 15,
2026-12-28): la prova di C18 sul telefono annota la versione.

## Dopo LCA

Questioni emerse dopo il traguardo LCA: non bloccano l'implementazione.
Ogni voce dichiara quali P, D o prove tocca («Tocca: …»); quelle che ne
contraddicono una vanno in un incremento, con i suoi traguardi in testa.

| # | Questione | Tipo | Pri. | Stato |
|---|---|---|---|---|
| Q53 | Guida, teglia con poco ambiente: lievitare e stendere nello stesso passo | Annotazione | C | aperta |

## Incremento I2

Account facoltativo (§0 punto 3, §9): tocca P1 e P2. Voci nel backlog sopra;
Q21–Q24 e Q26 (chiuse) in archivio.

| # | Questione | Tipo | Pri. | Stato |
|---|---|---|---|---|
| Q27 | CPU reale delle Functions | Prototipo | B | aperta |
| Q25 | Telegram vero e interfaccia dell'account | Prototipo | C | aperta |

## Incremento I3

W consigliato e miscela di due farine (§0 punto 4, §6): tocca P4 e l'esito
di Q10. Voci nel backlog sopra; Q28 (chiusa da P-013) è in archivio.

| # | Questione | Tipo | Pri. | Stato |
|---|---|---|---|---|
| Q29 | W consigliato sugli impasti dell'utente | Prototipo | C | rinviata |

## Incremento I4

Puntata con pieghe prima del frigo, fasi e guida in tempo reale (§0 punto
5, CS8; richiesta dell'utente del 2026-12-15): tocca D2, D5, il fuori ambito
di §12 e la prova P-008. Voci nel backlog sopra.

| # | Questione | Tipo | Pri. | Stato |
|---|---|---|---|---|
| Q31 | Dose con la puntata | Ricerca+Prototipo | A | rinviata (rischio U18) |
| Q32 | Regola di puntata e pieghe | Ricerca | B | rinviata (P-017, U20: regola tenuta) |
| Q36 | Calendario del telefono con il .ics | Prototipo | C | aperta |
| Q34 | Prova d'uso della guida (misura di CS8) | Prototipo | C | rinviata (C23) |

## Incremento I5

Simulatore dell'impasto (§0 punto 6; richiesta dell'utente del 2026-12-26):
tocca D4, D5 e il fuori ambito di §12 (calcolo al contrario). Voci nel
backlog sopra; Q39, Q42, Q44, Q45, Q41, Q47 e Q48 (chiuse) in archivio.

| # | Questione | Tipo | Pri. | Stato |
|---|---|---|---|---|
| Q40 | Temperatura al cuore | Ricerca+Prototipo | A | rinviata (taratura; P-020, D26) |
| Q43 | Fascia del volume a dosi casalinghe | Prototipo | B | rinviata (taratura) |
| Q46 | Due letture su un impasto vero | Prototipo | C | rinviata (C23) |
| Q49 | Doppio dei panetti della teglia su un impasto vero | Prototipo | B | rinviata (C11) |

## Domande per l'utente

Decisioni di prodotto o requisiti che il ciclo non prende da solo. Ognuna con
raccomandazione e scelta provvisoria adottata nel frattempo.

| # | Domanda | Raccomandazione | Scelta provvisoria | Dal |
|---|---|---|---|---|

## Rischi accettati

Rischi che l'utente ha accettato al posto di una prova (criteri LCA 2 e 4).
La riga si scrive solo dopo la risposta dell'utente: citare il rischio in una
revisione non basta.

| Rischio | Tocca | Accettato dall'utente il |
|---|---|---|
| Dose del lievito verificata solo in campione, contro tabelle che sono a loro volta formule; P-008 `parziale` (punto 3: un controllo min–max fuori, letto con U5). Vale fino alla prova con l'impasto reale (U3, C11); copre CS1 | LCA 4; P-008, §5–§6 | 2026-11-29 (U8) |
| Prova dall'inizio alla fine di I2 solo con finto Telegram e D1 simulato (P-010–P-012); Telegram vero, D1 vero e CPU reale provati nella change dell'account (oggi C9; Q25, Q27); copre CS6 | LCA 4 di I2; D16, D17 | 2026-11-29 (U11) |
| Regola del W consigliato `parziale` (P-013 punti 1 e 2: mulini discordi fino a 31 W, 5 ricette su 7 entro 20 W, nessun impasto reale); prova nell'app solo nella change C10. Vale finché Q29 non la tara sugli impasti dell'utente; copre CS7 (U15) fino a C11 | LCA 4 di I3; P-013, D19, §6 | 2026-12-03 (U13) |
| CS4 «un impasto reale per tipo pronto entro un'ora» non misurata finché l'impasto non si fa (C11, Q30); l'app resta pubblicata com'è | IOC con i criteri 1.5; CS4 | 2026-12-08 (U14) |
| Dose di lievito con la puntata prima del frigo: le ore di puntata contano come quelle a temperatura ambiente (D5), senza verifica (P-014, P-015 `non concluso`; R1 del banco al −54%). Con la puntata l'app dichiara la dose indicativa; vale fino al primo impasto reale con la puntata, la tonda di C23, con tempi e temperature annotati | LCA 1 e 4 di I4; Q31, D5, §6 | 2026-12-15 (U18); termine precisato con U26, 2026-12-28 |
| Guida (I4) senza avvisi con l'app chiusa: una PWA non può avvisare a un'ora fissa senza un server (P1, U17); restano «Aggiungi al calendario» (.ics, Q36) e «Schermo acceso». P-016 `parziale`, provata su una copia dell'app e Chromium desktop: vale fino alla change della guida, che ripete la prova sul prodotto, e alla prova sul telefono (Q17, Q36, Q34); copre CS8 | LCA 4 di I4; P-016, D22, §8 | 2026-12-15 (U19) |
| Simulatore (I5) senza taratura su impasti reali: curve da letteratura e dalle costanti di D4 e D5, dichiarate non tarate nell'app; CS9 misura solo la coerenza con il calcolatore; vale fino alle prove con le due letture del raddoppio (D25, al posto del barattolo scartato da P-019) e il termometro a sonda, rimandate dall'utente | LCA 4 di I5; Q40, Q43, D24, §0; CS9 | 2026-12-26 (richiesta dell'utente); mezzi di misura aggiornati con R10, 2026-12-28 |
| Simulatore della teglia (D29) pubblicato senza prova su impasto reale né banco come P-021: fattore 3,6 provvisorio, volume del panetto dal solo conto di P-022, misure dei panetti assunte; l'app lo dichiara più incerto. Vale fino all'impasto in teglia (C11) | D29; Q30, Q49 | 2026-12-29 (U27) |
