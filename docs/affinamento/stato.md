# Stato dell'affinamento

- Iterazioni eseguite: 27
- Iterazioni consecutive senza progressi: 0
- Ultimo prototipo: P-017
- Ultima revisione di coerenza: iterazione 26 (2026-12-16)
- Prossima revisione di coerenza: all'iterazione 31 o alla terza change
  archiviata dall'ultima, se arriva prima
- Change archiviate dall'ultima revisione di coerenza: 1 (l'evento di
  archiviazione lo aumenta di uno, la revisione di coerenza lo azzera; alla
  terza la revisione è dovuta)
- Revisione d'impegno in attesa: nessuna
- Ultima revisione d'impegno confermata: R07 (dall'utente, 2026-12-16): **LCA di I4 raggiunto**

Metodo Spirale 1.14 dal 2026-12-15 (skill copiata dalla versione italiana
del metodo; le regole delle versioni 1.6–1.14 valgono dalla 22ª
iterazione, nulla di già scritto si riscrive). I criteri delle versioni 1.3–1.5 (condizioni di successo
numerate con la misura e nel piano, contatore delle change, change della
prova) sono applicati dalla revisione dell'iterazione 20; P-011 e P-012
restano nel formato di allora, senza riga «Portata». Voci chiuse e domande
decise in `stato-archivio.md`.

## Traguardi

| Traguardo | Criterio | Stato |
|---|---|---|
| LCO | scopo, principi, fuori ambito e condizioni di successo confermati dall'utente | sì: 2026-11-28 (U1) |
| LCA 1 | nessuna voce aperta di priorità A | sì per il prodotto base e per I1–I4 (Q31 di I4 rinviata con il rischio accettato U18) |
| LCA 2 | nessun [da verificare] nelle sezioni di architettura senza voce o rischio accettato | sì: ognuno ha la sua voce (Q4, Q5, Q17, Q25–Q27, Q29; di I4: Q31 con il rischio U18, Q32, Q35, Q36, Q38) |
| LCA 3 | ogni decisione D coperta da prototipo, fonte o decisione dell'utente; una D nata in una change, dai test della change archiviata | sì: D1–D23 coperte (D22 da P-016, D23 da P-016, U18 e P-017, D15 dai test di C7, D21 dai test di C13 e C14, D16 da P-010, D17 da P-010–P-012, D18 da P-011, D19 e D20 da P-013) |
| LCA 4 | prova dall'inizio alla fine, `confermata` o `parziale` con i punti falliti tra i rischi accettati; verifica su dati non usati per tarare o prova reale, oppure rischio accettato | sì con rischio accettato (U8, 2026-11-29): P-008 è `parziale` e in campione, il punto 3 fallito e l'assenza di verifica esterna stanno tra i rischi accettati fino all'impasto reale (U3) |
| LCA 5 | ultima revisione d'impegno confermata | sì: R07 confermata il 2026-12-16 (R06 il 2026-12-08) |
| IOC | ogni change del piano archiviata o rinviata dall'utente; nessuna voce A aperta o rischio accettato; prova dall'inizio alla fine ripetuta sul prodotto con lo stesso banco e la stessa soglia; ogni condizione di successo (CS-n) misurata sul prodotto o rischio accettato; conferma dell'utente | **sì per il prodotto base con i criteri 1.2** (C1–C7, U10 confermata il 2026-11-29). Con i criteri 1.5: CS1, CS4 e CS6 con rischio accettato (U8, U14, U11), CS2, CS3, CS5 misurate; CS4 si misura con la change C11 `prova-impasto-reale` |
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
| I4 · IOC | criteri IOC limitati a I4 | no: C15 archiviata, C16–C18 da fare (C18 ripete P-016 sul prodotto); CS8 con Q34 in C11; rischi U18, U19 |

## Backlog

Stati: `aperta`, `in corso`, `chiusa`, `bloccata`, `non conclusa`, `rinviata`.
Priorità riviste alla revisione dell'iterazione 21: invariate (Q17 resta C: con C13 la prova sul telefono comprende slider e selettori nativi di giorno e ora, senza cambiare P o I).
`RE = P × I` (P probabilità che l'ipotesi sia falsa, I impatto sulla specifica,
entrambi da 1 a 3). Priorità: A se blocca altre voci o un criterio LCA, oppure `RE ≥ 6`, B se `RE` 3–4, C se
`RE ≤ 2`. Una riga sta sotto i 200 caratteri: i dettagli stanno in `ESITO.md`.
A ogni revisione di coerenza le voci chiuse e le domande decise passano in
`stato-archivio.md`, con le stesse tabelle.

| # | Questione | Tipo | P | I | RE | Pri. | Dipende da | Stato | Esito |
|---|---|---|---|---|---|---|---|---|---|
| Q4 | Raffreddamento e riscaldamento del panetto in frigo (§6, §7) | Prototipo | 2 | 2 | 4 | B | U3 | rinviata | a U3; per ora l'avviso sul cuore a 15–19 °C |
| Q5 | Correzioni della velocità per sale, idratazione e olio (§6) | Prototipo | 2 | 2 | 4 | B | U3 | rinviata | a U3: nessuna correzione senza errore sistematico |
| Q17 | PWA su telefono vero, Android e iOS: offline, installazione, uso con una mano, slider e selettori di giorno e ora (§3, §8) | Prototipo | 2 | 1 | 2 | C | — | rinviata | all'utente, `docs/prova-telefono.md` |
| Q27 | (I2) CPU reale delle Functions (10 ms) con i pezzi di D17; budget anche in osservazioni (§9). Tocca: D17 | Prototipo | 2 | 2 | 4 | B | — | aperta | nelle analitiche di Cloudflare, attività 4.4 della change C9 |
| Q26 | (I2) Nomi doppi (creazioni concorrenti, rinomina su nome esistente) e riconciliazione per nome delle ricette vecchie (§9). Tocca: D18 | Ricerca | 2 | 1 | 2 | C | — | aperta | C9: due ricette con lo stesso nome restano entrambe visibili (design); da decidere se basta |
| Q25 | (I2) Accesso con il Telegram vero e interfaccia dell'account sul telefono (§8, §9). Tocca: D16 | Prototipo | 2 | 1 | 2 | C | — | aperta | attività 4.3 della change C9: primo accesso dal telefono dell'utente |
| Q29 | (I3) W consigliato sugli impasti dell'utente: fonti discordi, idratazione alta e temperatura non provate (§6); misura di CS7. Tocca: D19 | Prototipo | 2 | 1 | 2 | C | U3 | rinviata | a U3: serve il W annotato negli impasti reali, dopo C10 |
| Q31 | (I4) Dose di lievito con la puntata prima del frigo: somma al tempo equivalente (H1) da verificare (§6). Tocca: D2, D5, P-008 | Ricerca+Prototipo | 2 | 3 | 6 | A | U3 | rinviata | P-014, P-015 `non concluso`: le fonti pubblicate non danno le temperature; rischio accettato (U18, 2026-12-15) fino al primo impasto reale, fatto con la puntata (C11) |
| Q32 | (I4) Regola di puntata e pieghe per tipo e idratazione, verificata su scuole o manuali (§7). Tocca: D8 | Ricerca | 2 | 2 | 4 | B | U3 | rinviata | P-014, P-017 `non concluso`: scuole e manuali non pubblicano i numeri (6 dati da professionisti, tutti fuori dalla regola: puntate più lunghe); la guida propone la regola modificabile; l'utente tiene la regola (U20, 2026-12-16); verifica al primo impasto reale con la puntata (C11) |
| Q38 | (I4) Testi della guida (`testi.mjs` di P-016): togliere «più estensibile» e «alveolatura più regolare», non sostenuti da misure; le pieghe «danno forza all'impasto» (§8, P6). Tocca: D22. Nella change C17 | Ricerca | 1 | 1 | 1 | C | — | aperta | P-017: testi proposti in ESITO |
| Q36 | (I4) Calendario del telefono con il .ics della guida: iPhone (anche da PWA) e Android, allarmi compresi (§8). Tocca: D22. Nella change C18 | Prototipo | 2 | 1 | 2 | C | Q17 | aperta | P-016: Google Calendar importa solo dal computer; iOS solo fonti secondarie |
| Q37 | Orari del programma spostati di 1 h dopo un cambio dell'ora: `orario()` somma sull'ora di casa (§8). Tocca: D21. Prima della change 17; è la change C15 | Prototipo | 3 | 1 | 3 | B | — | chiusa | P-016: forno scelto alle 23:07, mostrato alle 22:07; causa (`orario()` e `fine()` sommano sull'ora di casa) e correzione (istanti assoluti, casi H4–H6) provate in P-016; la implementa C15 |
| Q34 | (I4) Prova d'uso della guida durante un impasto vero (misura di CS8). Nella change C11 | Prototipo | 2 | 1 | 2 | C | Q33, U17 | aperta | — |
| Q35 | (I4) La puntata nel W consigliato: ore ambiente di D19 con o senza la puntata (§6: provvisoriamente sì, come ore ambiente). Tocca: D19. Nella change C16 | Ricerca | 2 | 1 | 2 | C | Q31 | aperta | — |
| Q30 | Impasto reale per tipo seguendo il piano (U3): misura di CS4, verifica fuori campione di CS1 (§0, §6). Tocca: P-008, D4, D5. Prima della change 11 | Prototipo | 2 | 2 | 4 | B | U3 | bloccata | serve l'impasto dell'utente, prima la teglia; si registra con le osservazioni dell'app |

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
| C16 | `puntata-modello` (I4): puntata facoltativa (ore, serie, intervallo) come ingresso del modello e della ricetta; `calcola` conta le ore di puntata alla temperatura ambiente dentro le ore di frigo (il frigo comincia dopo), dose dichiarata indicativa con la puntata (P6, U18); proposta di partenza dalla regola di P-017 per idratazione; campo facoltativo in D13, sincronizzazione ed esportazione (come i W di D20); W consigliato con la puntata come ore ambiente | D23, D5, D13, D19; Q35 | C10, C14 | da fare |
| C17 | `guida-tempo-reale` (I4): sezione della guida nel prodotto (D22): fasi dagli eventi del modello, «Avvia l'impasto adesso», fase corrente con che cosa fare, perché e conto alla rovescia, impasto in corso nel dispositivo, calendario .ics e «Schermo acceso»; testi senza le affermazioni non sostenute (Q38); service worker con i file nuovi | D22, D7, D12; Q38 | C15, C16 | da fare |
| C18 | `prova-guida` (I4, change della prova per l'IOC di I4): la prova di P-016 ripetuta sul prodotto (eventi, stato ogni minuto, pagina offline, ricarica, cambio dell'ora, .ics, Wake Lock), più calendario e schermo sul telefono dell'utente; nessuna correzione al prodotto | D22; Q36 | C17 | da fare |
| C11 | `prova-impasto-reale`: sola prova (change della prova, per l'IOC con i criteri 1.5): un impasto reale per tipo seguendo il piano, almeno uno con la puntata e la guida, registrato con le osservazioni dell'app; criterio «pronto entro un'ora» scritto a prodotto congelato; nessuna correzione al prodotto | CS4, CS1 (verifica fuori campione), CS7, CS8; Q30, Q29, Q34 (prova d'uso della guida), Q31 e Q32 (verifica di dose e pieghe con la puntata) | C4, C10, C17 | da fare: serve l'impasto dell'utente (U3) |

Change di I4 (C15–C18) nel piano dall'iterazione 27, dopo il LCA di I4 (R07); C11 dopo la guida.

## Dopo LCA

Questioni emerse dopo il traguardo LCA: non bloccano l'implementazione.
Ogni voce dichiara quali P, D o prove tocca («Tocca: …»); quelle che ne
contraddicono una vanno in un incremento, con i suoi traguardi in testa.

| # | Questione | Tipo | Pri. | Stato |
|---|---|---|---|---|
| Q37 | Orari del programma al cambio dell'ora (Tocca: D21) | Prototipo | B | chiusa (P-016; change C15) |

## Incremento I2

Account facoltativo (§0 punto 3, §9): tocca P1 e P2. Voci nel backlog sopra;
Q21–Q24 (chiuse) in archivio.

| # | Questione | Tipo | Pri. | Stato |
|---|---|---|---|---|
| Q27 | CPU reale delle Functions | Prototipo | B | aperta |
| Q26 | Nomi doppi e riconciliazione per nome | Ricerca | C | aperta |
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
| Q38 | Testi della guida | Ricerca | C | aperta |
| Q36 | Calendario del telefono con il .ics | Prototipo | C | aperta |
| Q34 | Prova d'uso della guida (misura di CS8) | Prototipo | C | aperta |
| Q35 | Puntata nel W consigliato | Ricerca | C | aperta |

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
| Dose di lievito con la puntata prima del frigo: le ore di puntata contano come quelle a temperatura ambiente (D5), senza verifica (P-014, P-015 `non concluso`; R1 del banco al −54%). Con la puntata l'app dichiara la dose indicativa; vale fino al primo impasto reale, fatto con la puntata e con tempi e temperature annotati (C11) | LCA 1 e 4 di I4; Q31, D5, §6 | 2026-12-15 (U18) |
| Guida (I4) senza avvisi con l'app chiusa: una PWA non può avvisare a un'ora fissa senza un server (P1, U17); restano «Aggiungi al calendario» (.ics, Q36) e «Schermo acceso». P-016 `parziale`, provata su una copia dell'app e Chromium desktop: vale fino alla change della guida, che ripete la prova sul prodotto, e alla prova sul telefono (Q17, Q36, Q34); copre CS8 | LCA 4 di I4; P-016, D22, §8 | 2026-12-15 (U19) |
