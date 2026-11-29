# Stato dell'affinamento

- Iterazioni eseguite: 15
- Iterazioni consecutive senza progressi: 0
- Ultimo prototipo: P-010
- Prossima revisione di coerenza: alla prossima iterazione (16)
- Revisione d'impegno in attesa: —
- Ultima revisione d'impegno confermata: R03, proposta LCA (dall'utente, 2026-11-29): **LCA raggiunto**

## Traguardi

| Traguardo | Criterio | Stato |
|---|---|---|
| LCO | scopo, principi, fuori ambito e condizioni di successo confermati dall'utente | sì: confermati dall'utente il 2026-11-28 (U1) |
| LCA 1 | nessuna voce aperta di priorità A | sì: Q13 chiusa (P-008) |
| LCA 2 | nessun [da verificare] nelle sezioni di architettura senza voce o rischio accettato | sì: ogni [da verificare] ha una voce |
| LCA 3 | ogni decisione D coperta da prototipo, fonte o decisione dell'utente | sì: D9, D10 decisioni dell'utente; D1 da P1/P2, D2 e D3 decisioni dell'utente, D4 da P-002, D5 da P-003, D6 da P-004, D7 da P-007, D8 da P-008 |
| LCA 4 | prova dall'inizio alla fine con il modello di produzione | sì: P-008, con la lettura del min–max confermata in U5 |
| LCA 5 | ultima revisione d'impegno confermata | sì: R03 confermata il 2026-11-29 |
| IOC | ogni change del piano archiviata o rinviata dall'utente; prova dall'inizio alla fine ripetuta sul prodotto; conferma dell'utente | no: C1–C3 archiviate e prova dall'inizio alla fine ripetuta sul prodotto (test/offline.test.mjs); restano C4 (da fare o rinviare) e la conferma dell'utente |
| I1 · LCO | scopo allargato a quaderno di esperienze e analisi (§0) | sì: decisione dell'utente, 2026-11-29 |
| I1 · LCA | nessuna voce A aperta; tecnica nota (localStorage, file), nessuna nuova incertezza | sì: proseguito direttamente con la change C4 |
| I2 · LCO | account facoltativo con Telegram e ricette su Cloudflare Functions + D1 (§0, P1, P2 riformulati) | sì: tecnologia scelta dall'utente e U6 confermata (2026-11-29) |
| I2 · LCA | nessuna voce A aperta dell'incremento; login e unione provati (P-010) | no: Q23 aperta; U7 per la prova con il Telegram vero |

## Backlog

Stati: `aperta`, `in corso`, `chiusa`, `bloccata`, `non conclusa`.
`RE = P × I` (P probabilità che l'ipotesi sia falsa, I impatto sulla specifica,
entrambi da 1 a 3). Priorità: A se blocca altre voci o un criterio LCA, oppure `RE ≥ 6`, B se `RE` 3–4, C se
`RE ≤ 2`.

| # | Questione | Tipo | P | I | RE | Pri. | Dipende da | Stato | Esito |
|---|---|---|---|---|---|---|---|---|---|
| Q1 | Banco di riferimento: tabelle e ricette pubblicate (tonda e teglia) con dose di lievito, temperature, ore di frigo e ambiente; quanto concordano tra loro (§11) | Ricerca | 3 | 3 | 9 | A | — | chiusa | P-001 parziale: tonda abbondante, teglia 1–2 punti; concordanza ≈ ×2 |
| Q2 | Temperatura: legge Q10/Arrhenius e somma frigo + ambiente come tempo equivalente; regge i frigo lunghi 24–72 h? (§6); scegliere anche il k per i programmi lunghi (P-002) | Prototipo | 2 | 3 | 6 | A | Q1 | chiusa | P-003 confermata: tempo equivalente con curva Craig/Gänzle, errore max 12,6% sul frigo della fonte primaria |
| Q3 | Legge di potenza dose × tempo^k ≈ costante a temperatura fissa; stima di k e della costante (§6) | Prototipo | 2 | 3 | 6 | A | Q1 | chiusa | P-002 parziale: k = 1,19 regge nella fonte primaria (5,9%), non si trasferisce ad AVPN/Craig |
| Q8 | Regole per gli orari di staglio (tonda, teglia) e stesura (teglia): fonti e dipendenza dalle ore di frigo (§7) | Ricerca | 3 | 2 | 6 | A | Q1 | chiusa | P-004 parziale: staglio teglia all'uscita regge; tonda e stesura provvisorie, pratica in U4 |
| Q15 | Banco della teglia: servono almeno 4 punti completi (temperature di tutte le fasi), da nuove fonti o da una prova reale dell'utente | Ricerca | 3 | 2 | 6 | A | — | chiusa | P-005 parziale: 3 ricette complete (con i commenti dell'autore), 1 col solo testo; verifica della teglia con impasto reale (U3) |
| Q13 | Prova dall'inizio alla fine (LCA 4): modulo → piano, offline, entro le tolleranze su tutto il banco, per entrambi i tipi (tonda: De Santis ±25%; teglia: min–max delle 3 ricette complete, U2) | Prototipo | 2 | 3 | 6 | A | — | chiusa | P-008 parziale: offline, piano completo, teglia e orari passano (staglio tonda rivisto, D8); 24 h @ 22 °C fuori dal min–max per 10% (U5) |
| Q18 | Foglio di registrazione per l'impasto reale (U3), prima la teglia: cosa annotare (temperature dell'impasto, del locale, del frigo, ore, volume, prontezza) e come confrontarlo col piano | Ricerca | 2 | 2 | 4 | B | — | chiusa | P-009 confermata: foglio A4 (59 righe) + confronto.py, errore = (t_eq prev / t_eq oss)^k − 1 |
| Q14 | Fattore della dose per la teglia rispetto alla tonda a parità di tempi (osservato 1,4–2,9; De Santis dice ×2) (§5) | Ricerca | 2 | 2 | 4 | B | Q15 | chiusa | P-006 smentita: rapporti 2,1–5,7 sul modello della tonda; F = 3,6 provvisorio fino a U3 |
| Q4 | Frigo: transitorio di raffreddamento all'ingresso e riscaldamento all'uscita; temperatura dell'impasto a fine impastamento (§6). Rivista in R01 (C) e in P-004 (di nuovo B): serve il tempo minimo perché il cuore arrivi a 15–19 °C | Prototipo | 2 | 2 | 4 | B | Q2 | rinviata | rinviata a U3: §7 dà già l'avviso sul cuore a 15–19 °C; un termine esplicito solo se l'impasto reale lo richiede |
| Q16 | Fase a temperatura ambiente prima del frigo (impastamento, pieghe: 40 min–6 h nelle fonti): quanto pesa nel modello e se va contata come ambiente (§6, D2) | Prototipo | 2 | 2 | 4 | B | — | chiusa | fuori ambito per D2: il piano dice di mettere in frigo subito dopo l'impasto; nessun termine nel modello |
| Q5 | Correzioni per sale, idratazione e olio sulla velocità; si tolgono se sotto la tolleranza (§6) | Prototipo | 2 | 2 | 4 | B | Q1, Q3 | rinviata | rinviata a U3: nessuna correzione nel modello finché un impasto reale non mostra un errore sistematico (Belz 2017 in P-001 non verificato) |
| Q10 | Forza della farina (W): ingresso, avviso sui programmi lunghi o niente (§11) | Ricerca | 2 | 2 | 4 | B | Q1 | chiusa | avviso sui programmi oltre 48 h: farina forte (W ≈ 300 o più), dalle ricette lunghe del banco (A2, R3, T3, T4) [documentato: P-001] |
| Q6 | Conversioni fresco : secco attivo : istantaneo ≈ 1 : 0,4 : 0,33 (§6) | Ricerca | 1 | 1 | 1 | C | — | chiusa | documentato in P-001 |
| Q7 | Valori predefiniti per tipo: sale, olio, idratazione (§5) | Ricerca | 2 | 1 | 2 | C | — | chiusa | documentato in P-001 |
| Q9 | Arrotondamento della dose di lievito: precisione delle bilance domestiche, come presentare dosi sotto 1 g (§4) | Ricerca | 2 | 1 | 2 | C | — | chiusa | lievito a 0,1 g; sotto 1 g di fresco (o 0,5 g di secco) avviso: bilancia da 0,01 g oppure sciogliere 1 g in 100 g d'acqua e usarne la parte indicata |
| Q11 | PWA statica che funziona offline su telefono, senza backend (§3) | Prototipo | 1 | 2 | 2 | C | — | chiusa | P-007 confermata su Chromium: offline, 2,3 KB, installabile |
| Q17 | PWA su telefono vero (Android e iOS Safari): avvio a freddo offline, installazione, apple-touch-icon, uso con una mano (layout mobile-first, tastierino numerico, aree di tocco, §8) (§3) | Prototipo | 2 | 1 | 2 | C | Q11 | rinviata | rinviata all'utente: prova manuale su Android e iPhone con la lista di controllo di C3; i test automatici coprono Chromium |
| Q12 | Archivio degli ultimi valori e delle ricette preferite in localStorage (§3, D12) | Ricerca | 1 | 1 | 1 | C | — | chiusa | deciso dall'utente: ultimi valori e ricette preferite in localStorage (D12) |
| Q19 | Hosting statico con HTTPS per la PWA, senza funzioni lato server (D9): servizio, costo, dominio, aggiornamento della cache (§3) | Ricerca | 1 | 1 | 1 | C | — | chiusa | decisione dell'utente: Cloudflare Pages via GitHub Actions (D10) |
| Q21 | (I2) Login con Telegram da Pages Functions: protocollo attuale, verifica del token, sessioni (§3). Tocca: P1, P2, D9 | Prototipo | 2 | 3 | 6 | A | — | chiusa | P-010 confermata: OIDC codice + PKCE, RS256 via JWKS, sessioni opache in D1; casi negativi rifiutati |
| Q22 | (I2) Sincronizzazione delle ricette per utente su D1 riusando l'unione di `importa()` (§3). Tocca: D13 | Prototipo | 2 | 2 | 4 | B | Q21 | chiusa | P-010 confermata: idempotente, isolata per utente, unione da due dispositivi |
| Q23 | (I2) Cancellazioni e rinomine sincronizzate: oggi l'unione somma soltanto, una ricetta eliminata ricompare dal dispositivo con dati vecchi (marcatori di cancellazione con data). Tocca: D13, D17 | Prototipo | 3 | 2 | 6 | A | Q22 | aperta | — |
| Q24 | (I2) Robustezza: PUT concorrenti dello stesso utente, data `salvata` decisa dall'orologio del client, nomi troncati a 40 caratteri, limiti per utente e per invocazione D1 al primo invio di molte ricette. Tocca: D17 | Prototipo | 2 | 2 | 4 | B | Q22 | aperta | — |
| Q20 | Registrazione dell'impasto reale nella PWA (orari, temperature, errore calcolato), senza conversione a mano (P-009) | Ricerca | 1 | 1 | 1 | C | — | chiusa | C4: osservazioni nella PWA con stima dell'errore (P-009) |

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

## Dopo LCA

Questioni emerse dopo il traguardo LCA: non bloccano l'implementazione.
Ogni voce dichiara quali P, D o prove tocca («Tocca: …»); quelle che ne
contraddicono una vanno in un incremento, con i suoi traguardi in testa.

| # | Questione | Tipo | Pri. | Stato |
|---|---|---|---|---|

## Domande per l'utente

Decisioni di prodotto o requisiti che il ciclo non prende da solo. Ognuna con
raccomandazione e scelta provvisoria adottata nel frattempo.

| # | Domanda | Raccomandazione | Scelta provvisoria | Dal |
|---|---|---|---|---|
| U1 | Principi P1–P6, fuori ambito e condizioni di successo | confermare come scritti | **confermata dall'utente** 2026-11-28 | 2026-11-28 |
| U2 | Riferimento per il ±25% | tonda: tabella De Santis + min–max fonti complete; teglia: 3 ricette complete + impasto reale | **confermata dall'utente** 2026-11-28 | 2026-11-28 |
| U3 | Impasto reale per tipo seguendo il piano, annotando ore e temperature | sì, prima la teglia, con foglio di registrazione | **sì, confermata dall'utente** 2026-11-28; impasto da fare: serve il foglio di registrazione | 2026-11-28 |
| U4 | Pratica di lavorazione | tonda: staglio dopo il frigo; teglia: panetto, stesura 1 h prima del forno | **confermata dall'utente** 2026-11-28 | 2026-11-28 |
| U5 | Il controllo «dose dentro il min–max delle altre fonti complete» (U2) si applica con la stessa tolleranza ±25%? Senza, a 24 h @ 22 °C solo ambiente il modello dà 0,044% e il massimo è 0,04%, cioè proprio De Santis: il controllo è più stretto del ±25% quando la fonte primaria sta al bordo (P-008) | sì, allargare il min–max del ±25% | **confermata dall'utente** 2026-11-29 | 2026-11-28 |
| U6 | (I2) Chi può accedere, condivisione e privacy: chiunque abbia Telegram o solo invitati? ognuno vede solo le sue ricette? cancellazione dell'account e dei dati dall'app? | chiunque abbia Telegram; solo le proprie ricette; pulsante «cancella account e dati»; informativa breve | **confermata dall'utente** 2026-11-29 | 2026-11-29 |
| U7 | (I2) Azioni dell'utente per la produzione: bot con @BotFather, Login Widget → OpenID Connect con Allowed URL `https://impasto-pizza.pages.dev` e `…/api/auth/callback`, firma RS256; client id e segreto come segreti cifrati del progetto Pages; database D1 creato e legato al progetto (o permesso D1 al token API) | farle prima della change di I2: servono anche alla prova con il Telegram vero | **fatta** 2026-11-29: bot con OpenID Connect e redirect `/api/auth/callback`, RS256; `TG_CLIENT_ID` (testo) e `TG_CLIENT_SECRET` (cifrato) nel progetto Pages, Production; D1 `impasto` (WEUR, id 82d234ac-…) legato come `DB` in Production, ancora senza tabelle | 2026-11-29 |
