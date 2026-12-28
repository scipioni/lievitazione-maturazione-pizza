# Diario dell'affinamento

Una voce per iterazione, in coda. Non si riscrivono le voci precedenti.

<!-- Formato:
## AAAA-MM-GG · iterazione N · P-NNN <questione>
- Tipo / verdetto:
- Specifica: <sezione → modifica>, una riga ciascuna
- Prossima voce consigliata:
-->

## 2026-12-28 · iterazione 35 · piano delle change di I5
- Tipo / verdetto: piano delle change, senza prototipo / —
- Piano: C19 `grammi-lievito-e-testi` (Q47, Q48, D27 per i grammi, D28), C20 `simulatore-impasto` (D24, D26, D27), C21 `prova-simulatore` (P-021 ripetuta sul prodotto, CS9); C11 dipende ora da C19, non dal simulatore
- Trovato nel codice: i grammi di lievito sono arrotondati a 0,1 g in sei punti di `app/ui.js` e la spec `interfaccia-calcolatore` lo prescrive (cambia con C19); la ricetta li salva già a 0,01 g. Per la teglia l'app mostra la percentuale d'errore che D28 esclude: aggiunto a C19
- Specifica: bozza 62; §0 (misura di CS9), §3, §8, D14, D27, §11 con i rimandi alle change
- Stato: tutte le D coperte da una change; Q47 e Q48 in C19; riga I5 · IOC nei traguardi
- Prossimo passo: change C19 con OpenSpec (`openspec-propose`), poi C20 e C21; dopo C21 la revisione di coerenza

## 2026-12-28 · evento · change C19 archiviata, U23 decisa
- Tocca: D14, D23, D25, D27, D28, CS1, CS5, Q47, Q48, U23, C19
- Nel prodotto (versione 13, non pubblicata): grammi di lievito a 0,01 g sotto 1 g con una sola regola, «Lievito usato» con i centesimi, aiuto di «Pronta», frase del frigo dal programma; per la teglia nessuna stima dell'errore. Dose, orari e dati salvati invariati
- U23: l'utente conferma che CS5 vale per la tonda finché non c'è un impasto reale in teglia
- Verifica: criterio in 11 punti, tutti sì; suite 172 su 172. Esito, limiti e correzioni nel design archiviato (`2026-12-28-grammi-lievito-e-testi`)
- Specifica: bozza 63; CS5, §8, D14, D27, §11; Q47 e Q48 in archivio. Nessuna nuova D
- Scelte provvisorie implementate: «Pronta» della tonda secondo D25, da provare (Q46)
- Deleghe: revisione del criterio → principale: usata, 14 difetti corretti prima del codice; test prima del codice → principale: usata, falliti solo dove dovevano
- Prossimo passo: change C20 `simulatore-impasto`

## 2026-12-28 · evento · change C20 archiviata
- Tocca: D24, D26, D27, D11, D7, D19, CS9, Q40, Q43, C20
- Nel prodotto (versione 14, non pubblicata): sezione «Simulatore dell'impasto» per la tonda, modulo `app/simulatore.js`; `calcola` e i dati salvati invariati. Corretti i due difetti d'uso di P-021 (W e grammi, grammi e cursore)
- Verifica: criterio in 10 punti, tutti sì; 13 guasti messi a mano scoperti dai test; suite 323 su 323. Esito e limiti nel design archiviato (`2026-12-28-simulatore-impasto`)
- Specifica: bozza 64; §0, §3, D27; nuova specifica di comportamento `simulatore-impasto`. Nessuna nuova D
- Scelte provvisorie implementate: fascia del volume (D24, Q43) e cuore (D26, Q40) non tarati, dichiarati nella pagina
- Per C21: `prepara.mjs` di P-021 non parte più sull'app di oggi (cercava la versione 12); si riusano il conto e la lettura della pagina, con gli stessi id
- Deleghe: revisione del criterio → principale: usata, 14 difetti; test prima del codice → principale: usata, falliti solo dove dovevano
- Prossimo passo: change C21 `prova-simulatore`, poi la revisione di coerenza

## 2026-12-28 · evento · change C21 archiviata, U24 decisa
- Tocca: CS9, D24, D26, D27, D7, D17, U22, U24, Q17, C21
- Sola prova, prodotto congelato a cef87ca (versione 14): P-021 ripetuta con 36 casi nuovi, valori digitati e account con il finto Telegram. Verdetto `parziale`, nessun difetto del prodotto: CS9 misurata, 980 su 999 entro un'ora e 19 spiegati
- U24: l'utente accetta la lettura di «cookie» al punto 7, nata dopo aver visto i dati; il rischio di U22 si chiude, il telefono passa a Q17. Esito e limiti nel design archiviato (`2026-12-28-prova-simulatore`)
- Specifica: bozza 65; §0 (CS9), §3, §6, §11. Nessuna nuova D
- Scelte provvisorie implementate: nessuna nuova; fascia del volume e cuore restano non tarati (Q43, Q40)
- Per la revisione di coerenza: nessun test controlla l'etichetta del lievito nel simulatore
- Deleghe: revisione del criterio → principale: usata, 16 difetti; script → principale: usati; verifica indipendente → principale: usata, primo giro `non concluso`, due controlli aggiunti e prova ripetuta
- Prossimo passo: revisione di coerenza (terza change dall'ultima)

## 2026-12-28 · iterazione 36 · revisione di coerenza
- Tipo / verdetto: revisione di coerenza (terza change dalla 33) / —
- Trovato nel prodotto: il server salva lo username Telegram contro P2 (Q50); la guida per la teglia fa preriscaldare con la teglia dentro (Q51); testi minori e test mancanti (Q52). Vanno nella nuova change C22, prima delle prove dell'utente
- Specifica: bozza 66; «pronto» per la teglia a giudizio, provvisorio (U25; D28 e glossario); D25 con le pieghe, come in P-019; marcatori di P-002, P-008, P-011, P-012 e P-016 con i loro limiti; §6–§8 accorciate con il rimando alle spec
- Piano: C11 divisa (più di cinque voci Q): C11 teglia senza puntata, C23 tonda con puntata e guida (U26)
- Stato: Q41 in archivio; Q34 e Q46 rinviate a U3; altre priorità invariate
- Riallineati: README, HANDOFF, `progetto.md`, `docs/prova-telefono.md` (tonda e versione nella guida, nuova lista dell'account), foglio di P-019 (temperatura in puntata, voto, guida)
- Traguardi: invariati; R11 in attesa
- Deleghe: lettura della specifica → principale: usata (32 punti; quelli gravi ricontrollati sul codice)
- Prossima voce consigliata: conferma di R11, poi C22 con OpenSpec

## 2026-12-28 · evento · R11 confermata, U25 e U26 decise
- Tocca: R11, U25, U26, U18, CS4, D28, C11, C23
- U25: per la teglia «pronto» è a giudizio di chi impasta, il doppio del panetto si annota. U26: prima la teglia senza puntata (C11), poi la tonda con puntata e guida (C23); il rischio U18 vale fino a quest'ultima
- Specifica: bozza 67; tolti i due marcatori provvisori (§0, §2). Nessuna revisione in attesa
- Prossimo passo: change C22 `correzioni-username-e-teglia` con OpenSpec

## 2026-12-28 · evento · change C22 archiviata
- Tocca: P2, D15, D16, D22, D25, D27, Q50, Q51, Q52, Q53, C22, C9
- Nel prodotto (versione 15, non pubblicata): lo username Telegram non si salva né si restituisce, con la migrazione 0002 che toglie la colonna; guida della teglia con panetti e forno scaldato vuoto; avviso della dose piccola sul lievito scelto, con i grammi di soluzione; aiuto di «Pronta» con le pieghe. Dose e orari invariati
- Verifica: criterio in 11 punti, tutti sì; 82.944 programmi identici a prima, tolto l'avviso; suite 364 su 364. Esito e limiti nel design archiviato (`2026-12-28-correzioni-username-e-teglia`)
- Q51 e Q52 chiuse. Q50 rinviata: resta la cancellazione nel database online, dopo il push e con l'autorizzazione dell'utente (attività 4.5 di C9). Nuova Q53 (C)
- Specifica: bozza 68; §1 (P2), §7, §8, §11. Nuova specifica `account-sincronizzazione` con il solo requisito sui dati salvati. Nessuna nuova D
- Scelte provvisorie implementate: nessuna; D25 resta da provare su un impasto vero (Q46)
- Deleghe: revisione del criterio → principale: usata, 5 difetti veri, corretti prima del codice
- Prossimo passo: prova della guida sul telefono (C18), poi il push di C19–C22 su richiesta

## 2026-12-28 · evento · versione 15 pubblicata, migrazione 0002 applicata
- Tocca: P2, D16, Q50, Q17, Q36, C9, C18, C19, C20, C22
- Push di I5 e C19–C22 in un solo commit (a5a5ccd), su richiesta dell'utente; GitHub Action verde, 364 test su 364; il sito serve la versione 15
- Migrazione 0002 sul D1 online, autorizzata dall'utente: colonna `username` tolta, 2 utenti, 2 sessioni e 1 ricetta come prima; senza sessione le rotte rispondono 401, il login rimanda a Telegram. Accesso completo non provato (Q25). Q50 chiusa
- La prova di C18 sul telefono si fa sulla versione 15; `test/prova-guida/run.sh` resta legata alla 12
- Specifica: bozza 69; P2, §11
- Prossimo passo: liste sul telefono (C18, Q17, Q25), poi l'impasto in teglia (C11)
