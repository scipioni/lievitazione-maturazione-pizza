# Archivio dello stato

Voci chiuse e domande decise, tolte da `stato.md` alla revisione di
coerenza dell'iterazione 16 (2026-11-29) e all'archiviazione della change C10
(2026-12-03: Q28, U12, U13), e alla revisione dell'iterazione 20 (2026-12-03:
Q23, Q24, U8–U11). Le righe sono quelle originali.

## Backlog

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
| Q16 | Fase a temperatura ambiente prima del frigo (impastamento, pieghe: 40 min–6 h nelle fonti): quanto pesa nel modello e se va contata come ambiente (§6, D2) | Prototipo | 2 | 2 | 4 | B | — | chiusa | fuori ambito per D2: il piano dice di mettere in frigo subito dopo l'impasto; nessun termine nel modello |
| Q10 | Forza della farina (W): ingresso, avviso sui programmi lunghi o niente (§11) | Ricerca | 2 | 2 | 4 | B | Q1 | chiusa | avviso sui programmi oltre 48 h: farina forte (W ≈ 300 o più), dalle ricette lunghe del banco (A2, R3, T3, T4) [documentato: P-001] |
| Q6 | Conversioni fresco : secco attivo : istantaneo ≈ 1 : 0,4 : 0,33 (§6) | Ricerca | 1 | 1 | 1 | C | — | chiusa | documentato in P-001 |
| Q7 | Valori predefiniti per tipo: sale, olio, idratazione (§5) | Ricerca | 2 | 1 | 2 | C | — | chiusa | documentato in P-001 |
| Q9 | Arrotondamento della dose di lievito: precisione delle bilance domestiche, come presentare dosi sotto 1 g (§4) | Ricerca | 2 | 1 | 2 | C | — | chiusa | lievito a 0,1 g; sotto 1 g di fresco (o 0,5 g di secco) avviso: bilancia da 0,01 g oppure sciogliere 1 g in 100 g d'acqua e usarne la parte indicata |
| Q11 | PWA statica che funziona offline su telefono, senza backend (§3) | Prototipo | 1 | 2 | 2 | C | — | chiusa | P-007 confermata su Chromium: offline, 2,3 KB, installabile |
| Q12 | Archivio degli ultimi valori e delle ricette preferite in localStorage (§3, D12) | Ricerca | 1 | 1 | 1 | C | — | chiusa | deciso dall'utente: ultimi valori e ricette preferite in localStorage (D12) |
| Q19 | Hosting statico con HTTPS per la PWA, senza funzioni lato server (D9): servizio, costo, dominio, aggiornamento della cache (§3) | Ricerca | 1 | 1 | 1 | C | — | chiusa | decisione dell'utente: Cloudflare Pages via GitHub Actions (D10) |
| Q21 | (I2) Login con Telegram da Pages Functions: protocollo attuale, verifica del token, sessioni (§3). Tocca: P1, P2, D9 | Prototipo | 2 | 3 | 6 | A | — | chiusa | P-010 confermata: OIDC codice + PKCE, RS256 via JWKS, sessioni opache in D1; casi negativi rifiutati |
| Q22 | (I2) Sincronizzazione delle ricette per utente su D1 riusando l'unione di `importa()` (§3). Tocca: D13 | Prototipo | 2 | 2 | 4 | B | Q21 | chiusa | P-010 confermata: idempotente, isolata per utente, unione da due dispositivi |
| Q20 | Registrazione dell'impasto reale nella PWA (orari, temperature, errore calcolato), senza conversione a mano (P-009) | Ricerca | 1 | 1 | 1 | C | — | chiusa | C4: osservazioni nella PWA con stima dell'errore (P-009) |
| Q28 | (I3) W consigliato dal programma e miscela di due farine (§4, §6, §8). Tocca: P4, esito di Q10 | Ricerca | 2 | 2 | 4 | B | — | chiusa | P-013 parziale: regola ±25 W, miscela sì; fonti discordi (Q29) |
| Q23 | (I2) Cancellazioni e rinomine tra dispositivi (§9). Tocca: D13, D17 | Prototipo | 2 | 2 | 4 | A | — | chiusa | P-011 smentita sull'invio unico; regole D18 verificate |
| Q24 | (I2) Trasporto a pezzi, orologio, UTC, pulizia (§9). Tocca: D17 | Prototipo | 2 | 2 | 4 | A | — | chiusa | P-012 parziale: punti 1–6 sì; CPU in Q27 |

## Domande per l'utente

| # | Domanda | Raccomandazione | Scelta provvisoria | Dal |
|---|---|---|---|---|
| U1 | Principi P1–P6, fuori ambito e condizioni di successo | confermare come scritti | **confermata dall'utente** 2026-11-28 | 2026-11-28 |
| U2 | Riferimento per il ±25% | tonda: tabella De Santis + min–max fonti complete; teglia: 3 ricette complete + impasto reale | **confermata dall'utente** 2026-11-28 | 2026-11-28 |
| U3 | Impasto reale per tipo seguendo il piano, annotando ore e temperature | sì, prima la teglia, con foglio di registrazione | **sì, confermata dall'utente** 2026-11-28; impasto da fare: serve il foglio di registrazione | 2026-11-28 |
| U4 | Pratica di lavorazione | tonda: staglio dopo il frigo; teglia: panetto, stesura 1 h prima del forno | **confermata dall'utente** 2026-11-28 | 2026-11-28 |
| U5 | Il controllo «dose dentro il min–max delle altre fonti complete» (U2) si applica con la stessa tolleranza ±25%? Senza, a 24 h @ 22 °C solo ambiente il modello dà 0,044% e il massimo è 0,04%, cioè proprio De Santis: il controllo è più stretto del ±25% quando la fonte primaria sta al bordo (P-008) | sì, allargare il min–max del ±25% | **confermata dall'utente** 2026-11-29 | 2026-11-28 |
| U6 | (I2) Chi può accedere, condivisione e privacy: chiunque abbia Telegram o solo invitati? ognuno vede solo le sue ricette? cancellazione dell'account e dei dati dall'app? | chiunque abbia Telegram; solo le proprie ricette; pulsante «cancella account e dati»; informativa breve | **confermata dall'utente** 2026-11-29 | 2026-11-29 |
| U7 | (I2) Azioni dell'utente per la produzione: bot con @BotFather, Login Widget → OpenID Connect con Allowed URL `https://impasto-pizza.pages.dev` e `…/api/auth/callback`, firma RS256; client id e segreto come segreti cifrati del progetto Pages; database D1 creato e legato al progetto (o permesso D1 al token API) | farle prima della change di I2: servono anche alla prova con il Telegram vero | **fatta** 2026-11-29: bot con OpenID Connect e redirect `/api/auth/callback`, RS256; `TG_CLIENT_ID` (testo) e `TG_CLIENT_SECRET` (cifrato) nel progetto Pages, Production; D1 `impasto` (WEUR, id 82d234ac-…) legato come `DB` in Production, ancora senza tabelle | 2026-11-29 |
| U12 | (I3, LCO) Confermare lo scopo allargato: W consigliato nel piano come intervallo indicativo; miscela come sezione facoltativa con due campi W (P4: gli ingressi del piano non cambiano); la ricetta salvata non ricorda i W | confermare; in alternativa salvare i W nella ricetta | **decisa dall'utente** (2026-12-03): scopo confermato, e i due W si salvano con la ricetta | 2026-12-03 |
| U13 | (I3, LCA 4) Accettare come rischio che la regola del W sia `parziale` (mulini discordi fino a 31 W, 5 ricette su 7 entro 20 W, nessun impasto reale) e che la prova nell'app si faccia nella change C10 (Q29)? | sì: il piano lo presenta come indicativo, e le osservazioni lo correggeranno | **decisa dall'utente** (2026-12-03): accettato, riga in «Rischi accettati» | 2026-12-03 |
| U8 | Rischio da accettare (LCA 4, metodo 1.2): il modello è verificato solo in campione (tabelle-formula, P-008 `parziale`) finché manca l'impasto reale (U3) | accettarlo fino a U3 | **decisa dall'utente** (2026-11-29): accettato fino a U3, riga in «Rischi accettati» | 2026-11-29 |
| U9 | Confermare LCA di I1 («nessuna voce A o B»: localStorage e file, tecnica nota), dichiarato senza conferma | confermare | **confermata dall'utente** 2026-11-29 | 2026-11-29 |
| U10 | Confermare IOC del prodotto base: C1–C7 archiviate, prova dall'inizio alla fine ripetuta sul prodotto | confermare; Q17 e U3 restano aperti | **confermata dall'utente** 2026-11-29 | 2026-11-29 |
| U11 | (I2, LCA 4) Accettare come prova dall'inizio alla fine di I2 i prototipi con finto Telegram e D1 simulato (P-010–P-012), con il Telegram vero e D1 vero provati solo nella change C8 (Q25, Q27)? | sì: bot, segreti e D1 sono pronti, la prova vera è il primo passo di C8 | **confermata dall'utente** 2026-11-29: riga in «Rischi accettati» | 2026-11-29 |
