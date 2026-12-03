# Stato dell'affinamento

- Iterazioni eseguite: 19
- Iterazioni consecutive senza progressi: 0
- Ultimo prototipo: P-013
- Prossima revisione di coerenza: dopo l'iterazione 21 o alla terza change
  archiviata dall'ultima, se arriva prima
- Change archiviate dall'ultima revisione di coerenza: 1 (C10; più C8 del 2026-11-29, registrata con il formato di allora: alla prossima archiviazione la revisione è dovuta)
- Revisione d'impegno in attesa: —
- Ultima revisione d'impegno confermata: R05, proposta LCA di I2 (dall'utente, 2026-11-29): **LCA di I2 raggiunto**

Metodo Spirale 1.2 dal 2026-11-29: i traguardi sono rivalutati con i criteri
nuovi. Skill alla versione 1.5 dal 2026-12-03 (evento nel diario): i criteri
delle versioni 1.3–1.5 si applicano dalla prossima revisione di coerenza. Voci chiuse e domande decise in `stato-archivio.md`.

## Traguardi

| Traguardo | Criterio | Stato |
|---|---|---|
| LCO | scopo, principi, fuori ambito e condizioni di successo confermati dall'utente | sì: 2026-11-28 (U1) |
| LCA 1 | nessuna voce aperta di priorità A | sì per il prodotto base (Q23 è di I2) |
| LCA 2 | nessun [da verificare] nelle sezioni di architettura senza voce o rischio accettato | sì: ognuno ha la sua voce (Q4, Q5, Q17, Q25–Q27) |
| LCA 3 | ogni decisione D coperta da prototipo, fonte o decisione dell'utente; una D nata in una change, dai test della change archiviata | sì: D1–D18 coperte (D15 dai test di C7, D16 da P-010, D17 da P-010–P-012, D18 da P-011) |
| LCA 4 | prova dall'inizio alla fine, `confermata` o `parziale` con i punti falliti tra i rischi accettati; verifica su dati non usati per tarare o prova reale, oppure rischio accettato | sì con rischio accettato (U8, 2026-11-29): P-008 è `parziale` e in campione, il punto 3 fallito e l'assenza di verifica esterna stanno tra i rischi accettati fino all'impasto reale (U3) |
| LCA 5 | ultima revisione d'impegno confermata | sì: R04 confermata il 2026-11-29 |
| IOC | ogni change del piano archiviata o rinviata dall'utente; prova dall'inizio alla fine ripetuta sul prodotto; conferma dell'utente | **sì per il prodotto base** (C1–C7, U10 confermata il 2026-11-29); C8 appartiene a I2 |
| I1 · LCO | scopo allargato a quaderno di esperienze e analisi (§0) | sì: decisione dell'utente, 2026-11-29 |
| I1 · LCA | «nessuna voce A o B» (localStorage, file), confermato dall'utente | sì: U9 confermata il 2026-11-29; C4 archiviata |
| I2 · LCO | account facoltativo con Telegram, Cloudflare Functions + D1; P1, P2 riformulati (§0, §1) | sì: scelta dell'utente e U6, 2026-11-29 |
| I2 · LCA | criteri LCA limitati alle voci di I2 | **sì**: 1–4 (4 con rischio accettato U11), 5 R05 confermata il 2026-11-29 |
| I3 · LCO | scopo allargato al W consigliato e alla miscela di due farine (§0 punto 4, P4) | sì: richiesta dell'utente e U12 decisa il 2026-12-03 (i W si salvano con la ricetta) |
| I3 · LCA | criteri LCA limitati alle voci di I3 | **sì** (2026-12-03): 1 sì (Q28 chiusa, Q29 è C); 2 sì (Q29); 3 sì (D19, D20 da P-013); 4 con rischio accettato (U13): P-013 `parziale`, prova nell'app nella change C10; 5 U12 e U13 decise dall'utente |

## Backlog

Stati: `aperta`, `in corso`, `chiusa`, `bloccata`, `non conclusa`, `rinviata`.
`RE = P × I` (P probabilità che l'ipotesi sia falsa, I impatto sulla specifica,
entrambi da 1 a 3). Priorità: A se blocca altre voci o un criterio LCA, oppure `RE ≥ 6`, B se `RE` 3–4, C se
`RE ≤ 2`. Una riga sta sotto i 200 caratteri: i dettagli stanno in `ESITO.md`.
A ogni revisione di coerenza le voci chiuse e le domande decise passano in
`stato-archivio.md`, con le stesse tabelle.

| # | Questione | Tipo | P | I | RE | Pri. | Dipende da | Stato | Esito |
|---|---|---|---|---|---|---|---|---|---|
| Q4 | Raffreddamento e riscaldamento del panetto in frigo (§6, §7) | Prototipo | 2 | 2 | 4 | B | U3 | rinviata | a U3; per ora l'avviso sul cuore a 15–19 °C |
| Q5 | Correzioni della velocità per sale, idratazione e olio (§6) | Prototipo | 2 | 2 | 4 | B | U3 | rinviata | a U3: nessuna correzione senza errore sistematico |
| Q17 | PWA su telefono vero, Android e iOS: offline, installazione, uso con una mano (§3, §8) | Prototipo | 2 | 1 | 2 | C | — | rinviata | all'utente, `docs/prova-telefono.md` |
| Q23 | (I2) Cancellazioni e rinomine tra dispositivi (§9). Tocca: D13, D17 | Prototipo | 2 | 2 | 4 | A | — | chiusa | P-011 smentita sull'invio unico; regole D18 verificate |
| Q24 | (I2) Trasporto a pezzi, orologio, UTC, pulizia (§9). Tocca: D17 | Prototipo | 2 | 2 | 4 | A | — | chiusa | P-012 parziale: punti 1–6 sì; CPU in Q27 |
| Q27 | (I2) CPU reale delle Functions (10 ms) con i pezzi di D17; budget anche in osservazioni (§9). Tocca: D17 | Prototipo | 2 | 2 | 4 | B | — | aperta | da misurare nella change C8 |
| Q26 | (I2) Nomi doppi (creazioni concorrenti, rinomina su nome esistente) e riconciliazione per nome delle ricette vecchie (§9). Tocca: D18 | Ricerca | 2 | 1 | 2 | C | — | aperta | nella change C8 |
| Q25 | (I2) Accesso con il Telegram vero e interfaccia dell'account sul telefono (§8, §9). Tocca: D16 | Prototipo | 2 | 1 | 2 | C | — | aperta | si prova nella change C8 |
| Q29 | (I3) W consigliato sugli impasti dell'utente: fonti discordi, idratazione alta e temperatura non provate (§6). Tocca: D19 | Prototipo | 2 | 1 | 2 | C | U3 | rinviata | a U3: serve il W annotato negli impasti reali, dopo C10 |

## Implementazione

Dopo LCA: il piano delle change di OpenSpec (`openspec/changes/`), in ordine
di dipendenza. Ogni decisione D sta in almeno una change o è rinviata con il
motivo. Stati: `da fare`, `in corso`, `archiviata`, `rinviata`.

| # | Change | Copre (D, Q) | Dipende da | Stato |
|---|---|---|---|---|
| C1 | `modello-calcolo`: modulo JS puro `app/modello.js` (ingressi §4 → dosi, conversioni, sequenza oraria, avvisi §5–§7), test `node:test` con il banco di P-008 | D2, D3, D4, D5, D6, D8, D11; Q4 (avvisi testuali), Q5 (correzioni: nessuna finché non verificate), Q10 (nessun ingresso W; avviso eventuale), Q16 (fuori ambito per D2: solo avviso) | — | archiviata |
| C2 | `interfaccia-mobile`: `app/index.html` + Tailwind mobile-first (§8): modulo, piano, avvisi, ora di inizio, arrotondamento delle dosi, ultimi valori e ricette preferite in localStorage | D3, D9 (interfaccia), D11, D12; Q9, Q12 | C1 | archiviata |
| C3 | `pwa-pubblicazione`: service worker con cache versionata e pulizia, manifest, icone PNG (anche `apple-touch-icon`), workflow che genera il CSS e pubblica `app/` invece del prototipo, prova dall'inizio alla fine di P-008 ripetuta sul prodotto (IOC), prova su telefono vero | D1, D7, D9 (serverless), D10, D11; Q17 | C2 | archiviata |
| C4 | `registro-impasto` (allargata da I1): ricette con lievito e quantità, osservazioni multiple, stima dell'errore della dose, classifica, esportazione JSON e CSV, importazione | D11, D12, D13, D14; Q20 | C1, C2 | archiviata |
| C5 | `ora-inizio-e-fine`: 12 h di frigo predefinite, ora d'inizio attuale, stima della fine sotto l'ora d'inizio (richiesta dell'utente) | D12; §8 | C2 | archiviata |
| C6 | `aggiornamento-immediato`: con la rete la versione pubblicata subito, copia locale solo offline (segnalazione dell'utente) | D7 | C3 | archiviata |
| C7 | `temperatura-forno`: temperatura e modo di cottura per tipo, accensione del forno nel programma (richiesta dell'utente) | D15 | C1, C2 | archiviata |
| C8 | `ricette-con-id` (I2): modello di D18 nell'app (id, cancellazioni con data, tetto), migrazione dei dati salvati, importazione con ripristino, `app/unione.js` condiviso | D18 | C4 | archiviata |
| C9 | `account-telegram` (I2): Functions e migrazioni D1, accesso con Telegram, sincronizzazione D17, uscita e cancellazione dell'account con informativa, difetti annotati in P-011 e P-012; misura della CPU, prova vera dal telefono | D16, D17; Q25, Q26, Q27 | C8 | in corso: implementata e provata in locale (46 test); da pubblicare e provare con il Telegram vero |
| C10 | `farina-w-miscela` (I3): W consigliato nel piano al posto dell'avviso oltre 48 h, sezione facoltativa «Ho due farine» con i grammi di ciascuna, i due W salvati con la ricetta (campo facoltativo di D13, anche in sincronizzazione ed esportazione); funzioni in `app/modello.js`, test con `prototipi/013-w-consigliato-miscela/fonti.csv`; | D19, D20, D13; Q29 | C1, C2, C8 | archiviata |

## Dopo LCA

Questioni emerse dopo il traguardo LCA: non bloccano l'implementazione.
Ogni voce dichiara quali P, D o prove tocca («Tocca: …»); quelle che ne
contraddicono una vanno in un incremento, con i suoi traguardi in testa.

| # | Questione | Tipo | Pri. | Stato |
|---|---|---|---|---|

## Incremento I2

Account facoltativo (§0 punto 3, §9): tocca P1 e P2. Voci nel backlog sopra.

| # | Questione | Tipo | Pri. | Stato |
|---|---|---|---|---|
| Q23 | Cancellazioni e rinomine tra dispositivi | Prototipo | A | chiusa (P-011) |
| Q24 | Trasporto a pezzi o per differenze e robustezza | Prototipo | A | chiusa (P-012) |
| Q27 | CPU reale delle Functions | Prototipo | B | aperta |
| Q26 | Nomi doppi e riconciliazione per nome | Ricerca | C | aperta |
| Q25 | Telegram vero e interfaccia dell'account | Prototipo | C | aperta |

## Incremento I3

W consigliato e miscela di due farine (§0 punto 4, §6): tocca P4 e l'esito
di Q10. Voci nel backlog sopra; Q28 (chiusa da P-013) è in archivio.

| # | Questione | Tipo | Pri. | Stato |
|---|---|---|---|---|
| Q29 | W consigliato sugli impasti dell'utente | Prototipo | C | rinviata |

## Domande per l'utente

Decisioni di prodotto o requisiti che il ciclo non prende da solo. Ognuna con
raccomandazione e scelta provvisoria adottata nel frattempo.

| # | Domanda | Raccomandazione | Scelta provvisoria | Dal |
|---|---|---|---|---|
| U8 | Rischio da accettare (LCA 4, metodo 1.2): il modello è verificato solo in campione (tabelle-formula, P-008 `parziale`) finché manca l'impasto reale (U3) | accettarlo fino a U3 | **decisa dall'utente** (2026-11-29): accettato fino a U3, riga in «Rischi accettati» | 2026-11-29 |
| U9 | Confermare LCA di I1 («nessuna voce A o B»: localStorage e file, tecnica nota), dichiarato senza conferma | confermare | in attesa | 2026-11-29 |
| U10 | Confermare IOC del prodotto base: C1–C7 archiviate, prova dall'inizio alla fine ripetuta sul prodotto | confermare; Q17 e U3 restano aperti | in attesa | 2026-11-29 |
| U11 | (I2, LCA 4) Accettare come prova dall'inizio alla fine di I2 i prototipi con finto Telegram e D1 simulato (P-010–P-012), con il Telegram vero e D1 vero provati solo nella change C8 (Q25, Q27)? | sì: bot, segreti e D1 sono pronti, la prova vera è il primo passo di C8 | in attesa | 2026-11-29 |

## Rischi accettati

Rischi che l'utente ha accettato al posto di una prova (criteri LCA 2 e 4).
La riga si scrive solo dopo la risposta dell'utente: citare il rischio in una
revisione non basta.

| Rischio | Tocca | Accettato dall'utente il |
|---|---|---|
| Dose del lievito verificata solo in campione, contro tabelle che sono a loro volta formule; P-008 `parziale` (punto 3: un controllo min–max fuori, letto con U5). Vale fino alla prova con l'impasto reale (U3) | LCA 4; P-008, §5–§6 | 2026-11-29 (U8) |
| Prova dall'inizio alla fine di I2 solo con finto Telegram e D1 simulato (P-010–P-012); Telegram vero, D1 vero e CPU reale provati nella change C8 (Q25, Q27) | LCA 4 di I2; D16, D17 | 2026-11-29 (U11) |
| Regola del W consigliato `parziale` (P-013 punti 1 e 2: mulini discordi fino a 31 W, 5 ricette su 7 entro 20 W, nessun impasto reale); prova nell'app solo nella change C10. Vale finché Q29 non la tara sugli impasti dell'utente | LCA 4 di I3; P-013, D19, §6 | 2026-12-03 (U13) |
