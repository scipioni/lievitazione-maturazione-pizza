# Diario dell'affinamento

Una voce per iterazione, in coda. Non si riscrivono le voci precedenti.

<!-- Formato:
## AAAA-MM-GG · iterazione N · P-NNN <questione>
- Tipo / verdetto:
- Specifica: <sezione → modifica>, una riga ciascuna
- Prossima voce consigliata:
-->

## 2026-12-15 · evento · U18 decisa
- Tocca: Q31, D5, §6, I4 · LCA (criteri 1 e 4)
- Aggiornati: U18 decisa dall'utente come raccomandato: la dose con la puntata (ore di puntata come ore ambiente) è un rischio accettato fino al primo impasto reale, fatto con la puntata e con tempi e temperature annotati (C11); riga in «Rischi accettati»; Q31 rinviata; con la puntata l'app dichiarerà la dose indicativa (P6); specifica bozza 44; U18 in `stato-archivio.md`
- Prossima voce consigliata: Q33 (fasi e guida in tempo reale, B)

## 2026-12-15 · iterazione 24 · P-016 fasi e guida in tempo reale
- Tipo / verdetto: ricerca e prototipo / `parziale`: 1, 2, 3, 5, 6 sì (126 esecuzioni e 7 casi a mano; guida in una copia di `app/` offline col service worker del prodotto, confini, sospensione, ricarica, ritardo, fuso, cambio dell'ora; .ics valido; Wake Lock); 4 no: nessun avviso ad app chiusa senza server, calendario del telefono non verificato
- Criterio corretto prima di eseguire dalla revisione (casi, ora legale, banco fedele, casi a mano); verifica indipendente Opus: concorde dopo la correzione di difetti di conteggio del punto 3
- Specifica: bozza 45; §7 puntata dentro le ore di frigo; §8 fasi e guida; D22; §11 Q36, Q37 (orari del programma del prodotto spostati di 1 h al cambio dell'ora)
- Stato: Q33 chiusa; Q36 (C), Q37 (B, Dopo LCA); U19 aperta (rischio della guida per il LCA di I4)
- Deleghe: revisione del criterio → principale: usata; ricerca avvisi, .ics e Wake Lock → intermedio: usata (controllo a campione su tre fonti); verifica indipendente → principale: usata
- Prossima voce consigliata: U19; poi Q32 (schema delle pieghe, B) e la revisione d'impegno di I4

## 2026-12-15 · evento · U19 decisa
- Tocca: D22, §8, I4 · LCA (criterio 4), CS8
- Aggiornati: U19 decisa dall'utente come raccomandato: guida senza avvisi con l'app chiusa (restano calendario .ics e schermo acceso) e provata su una copia dell'app e su desktop sono un rischio accettato fino alla change della guida e alla prova sul telefono (Q17, Q36, Q34); riga in «Rischi accettati»; I4 · LCA criterio 4 sì; specifica bozza 46; U19 in `stato-archivio.md`
- Prossima voce consigliata: Q32 (schema delle pieghe, B); poi la revisione d'impegno di I4

## 2026-12-15 · iterazione 25 · P-017 regola di puntata e pieghe
- Tipo / verdetto: ricerca e prototipo / `non concluso`: 6 dati da 5 fonti contro 12 da 8, nessuno da scuola o manuale (non pubblicano i numeri); tutti fuori dalla regola, con puntate più lunghe (2–3 h a 67–76%); punto 4 no (variante non visibile a passi di 0,5 h; la regola regge sui 23 490 casi della guida); punto 5 no (nessuna misura nuova sulle pieghe; estensibilità sfumata da una misura)
- Criterio corretto prima della ricerca dalla revisione (11 difetti) e congelato con l'impronta; la prova a secco ha mostrato F2 e F3 sovrapposte, lasciate com'erano; verifica indipendente non richiesta
- Specifica: bozza 47; §7 regola proposta dalla guida, modificabile [da verificare]; §8 spiegazioni solo sostenute (Q38); §11
- Stato: Q32 rinviata (U20, C11); Q38 (C); U20 aperta; I4 · LCA criteri 1–4 soddisfatti
- Deleghe: revisione del criterio → principale: usata; ricerca dati → intermedio: usata (oltre 200 passi; controllo a campione su due pagine); ricerca effetti → intermedio: usata (186 passi; controllo a campione su Hamelman)
- Prossima voce consigliata: revisione d'impegno di I4, «proposta LCA» (R07), con U20

## 2026-12-16 · evento · U20 decisa
- Tocca: Q32, §7, I4 · LCA (criterio 2)
- Aggiornati: U20 decisa dall'utente: «tieni la tabella»; la regola di P-017 resta la proposta di partenza della guida, modificabile; Q32 rinviata al primo impasto reale con la puntata (C11); specifica bozza 48; U20 in `stato-archivio.md`
- Prossima voce consigliata: revisione d'impegno di I4, «proposta LCA» (R07)

## 2026-12-16 · iterazione 26 · revisione di coerenza
- Tipo / verdetto: revisione di coerenza (quinta iterazione dalla 21) / —
- Specifica: bozza 49; programma, glossario (puntata, pieghe), §4 con puntata e pieghe, D2 senza «in affinamento»; CS1 e CS8 con U18 e U19; marcatori di P-008, P-016, P-017 con il loro verdetto; Q35 in §6; impasto in corso nell'archivio locale; testo già in `openspec/specs/` e storia ridotti a rimandi (lettura delegata, controllata sulle righe citate)
- Stato: Q33 in archivio; LCA 2 con Q35 e Q38; I3 · IOC al suo posto; diario archiviato per mese (35 → 4 KB); `progetto.md` rivisto (versione 1.14, garanzie con P-013 e I4, scorta del W, scala con D22, prova a secco con la guida)
- Traguardi: I4 · LCA criteri 1–4 sì; R07 «proposta LCA» in attesa: il ciclo si ferma
- Deleghe: lettura della revisione di coerenza → principale: usata
- Prossima voce consigliata: conferma di R07; poi il piano delle change di I4 (Q37 prima della guida)

## 2026-12-16 · evento · R07 confermata, LCA di I4
- Tocca: I4 · LCA (criterio 5), LCA 5, D22
- Aggiornati: R07 confermata dall'utente («confermo R07»); I4 · LCA sì; «Ultima revisione d'impegno confermata: R07»; D22 entra nel piano con le change di I4
- Prossima voce consigliata: piano delle change di I4 (Q37 prima della change della guida, Q38 nella guida)

## 2026-12-16 · iterazione 27 · piano delle change di I4
- Tipo / verdetto: piano delle change (LCA di I4 confermato, R07) / —
- Piano: C15 `orari-cambio-ora` (Q37, prima della guida); C16 `puntata-modello` (D23, Q35: puntata come ingresso facoltativo, contata alla temperatura ambiente dentro le ore di frigo, campo facoltativo di D13); C17 `guida-tempo-reale` (D22, Q38); C18 `prova-guida` (change della prova: P-016 ripetuta sul prodotto, Q36 sul telefono); C11 spostata dopo C17, con CS8 (Q34) e la verifica di Q31 e Q32
- Specifica: bozza 50; §6 la puntata dentro le ore di frigo nel modello; D23 (coperta da P-016, U18, P-017); intestazione con C1–C18
- Stato: riga I4 · IOC; LCA 3 con D1–D23; script di controllo: 23 decisioni coperte, nessuna dipendenza verso change successive
- Prossima voce consigliata: proporre la change C15 con OpenSpec (fuori dalla skill), poi C16 e C17

## 2026-12-16 · evento · Q37 chiusa per evidenza, proposta la change C15
- Tocca: Q37, D21, C15
- Aggiornati: Q37 chiusa con l'evidenza di P-016 (causa: `orario()` e `fine()` sommano le ore sull'ora di casa; correzione con istanti assoluti provata nei casi H4–H6); la implementa la change C15 `orari-cambio-ora`, proposta con OpenSpec

## 2026-12-16 · evento · change C15 `orari-cambio-ora` archiviata
- Tocca: D21, Q37, C15
- Aggiornati: change `orari-cambio-ora` archiviata (`openspec/changes/archive/2026-12-16-orari-cambio-ora`); orari del programma, fine stimata e uscita dal frigo dall'istante dell'impasto più le ore reali; cache `impasto-v10`, versione 10; 67 test verdi; esito del criterio punto per punto nel design; `test/offline.test.mjs` ricava la versione successiva da `sw.js`; specifica bozza 51 (§11 senza il difetto); contatore delle change archiviate a 1
- Provvisorie implementate: nessuna
- Non pubblicata: `main` non pushato
- Prossima voce consigliata: proporre la change C16 `puntata-modello`

## 2026-12-16 · evento · C15 pubblicata
- Tocca: D10 (pubblicazione)
- Aggiornati: su richiesta dell'utente i commit di I4 sono uniti in due (affinamento I4 e C15; storia per iterazione nel ramo locale `affinamento-pre-squash-i4`); `main` portato a f77aa08 e pushato; Action verde; su https://impasto-pizza.pages.dev cache `impasto-v10`, versione 10; prova sul sito vero con il fuso Europe/Rome e l'orologio al 26/3/2027 18:07: forno dopodomani alle 23:07, uscita dal frigo dopodomani alle 19:07, nessun errore nella pagina
- Non verificato: telefono vero (Q17)

## 2026-12-16 · evento · change C16 `puntata-modello` archiviata
- Tocca: D23, D5, D13, D19, Q35, C16
- Aggiornati: change `puntata-modello` archiviata (`openspec/changes/archive/2026-12-16-puntata-modello`); puntata facoltativa nel calcolo, nella pagina («Puntata con pieghe») e nei dati (ultimi valori, preferite, JSON, CSV, sincronizzazione, errore stimato); evento `frigo` «In frigo» per C17; cache `impasto-v11`, versione 11; 78 test verdi; esito del criterio nel design, con il punto 6 reinterpretato dopo la prima esecuzione (tolleranza che non teneva conto del lievito arrotondato); specifica bozza 52 (§6 senza il [da verificare] di Q35, §7 con i limiti e la prima serie, D23 con l'evento `frigo`); contatore delle change archiviate a 2
- Q35 chiusa per annotazione: le ore di puntata pesano nel W come ore ambiente, dentro il rischio U18 (design di C16); in `stato-archivio.md`
- Provvisorie implementate: U18 (dose con la puntata, avviso a ogni uso), U20 (regola delle pieghe come proposta modificabile)
- Prossima voce consigliata: proporre la change C17 `guida-tempo-reale`

## 2026-12-16 · evento · C16 pubblicata
- Tocca: D10 (pubblicazione)
- Aggiornati: su richiesta dell'utente `main` portato a 46525a6 e pushato; Action verde (test e deploy); su https://impasto-pizza.pages.dev cache `impasto-v11`, versione 11; prova sul sito vero con il fuso Europe/Rome e l'orologio al 10/12/2026 18:00, tonda 65%, forno dopodomani alle 00:00 con 6 h di ambiente: accesa la puntata, fresco da 1,1 a 1,0 g, W 303–353, in frigo alle 19:00, uscita e forno agli stessi orari, avviso della dose indicativa, nessun errore nella pagina
- Non verificato: telefono vero (Q17)

## 2026-12-16 · evento · change C17 `guida-tempo-reale` archiviata
- Tocca: D22, D23, Q38, C17
- Aggiornati: change `guida-tempo-reale` archiviata (`openspec/changes/archive/2026-12-16-guida-tempo-reale`), nuova capacità `guida-impasto`; sezione «Guida passo per passo» (`app/guida.js`): avvio, fase corrente con che cosa fare e perché, conto alla rovescia, impasto in corso solo nel dispositivo, .ics con un allarme per passo, «Schermo acceso»; cache `impasto-v12`, versione 12, non pubblicata; 94 test verdi; esito del criterio e tre correzioni del solo banco di prova nel design; specifica bozza 53 (§8 con la guida nel prodotto, D22 con i dettagli del codice); contatore delle change archiviate a 3
- Q38 chiusa per annotazione: testi della puntata e delle pieghe senza le affermazioni non sostenute, parole vietate controllate dai test; in `stato-archivio.md`
- Provvisorie implementate: U20 (passi delle pieghe dalla regola di §7), U19 (nessun avviso con l'app chiusa, rischio accettato)
- Prossima voce consigliata: revisione di coerenza (contatore a 3), poi C18 `prova-guida`
