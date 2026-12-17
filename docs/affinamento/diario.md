# Diario dell'affinamento

Una voce per iterazione, in coda. Non si riscrivono le voci precedenti.

<!-- Formato:
## AAAA-MM-GG · iterazione N · P-NNN <questione>
- Tipo / verdetto:
- Specifica: <sezione → modifica>, una riga ciascuna
- Prossima voce consigliata:
-->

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

## 2026-12-16 · iterazione 28 · revisione di coerenza
- Tipo / verdetto: revisione di coerenza (terza change archiviata dalla 26) / —
- Specifica: bozza 54; guida di §8 ridotta a rimando a `guida-impasto`; CS8 con la guida nel prodotto (misura in C18 e C11); §4 con puntata e ingresso in frigo; D22 prima di D23; Q26 chiusa per annotazione in §9 e §11
- Stato: Q37 e Q26 in archivio, «Dopo LCA» senza voci aperte; priorità invariate; contatore delle change a 0; diario archiviato per mese (10,8 → 4,3 KB)
- Traguardi: invariati; I4 · IOC no (C18 da fare); R08 in attesa, senza domande U
- Deleghe: nessuna (lettura della specifica fatta dal principale)
- Prossima voce consigliata: pubblicare la versione 12, poi proporre C18 `prova-guida`

## 2026-12-16 · evento · R08 confermata
- Tocca: R08
- Aggiornati: «Ultima revisione d'impegno confermata: R08» in `stato.md`; nessuna revisione in attesa
- Prossima voce consigliata: pubblicare la versione 12, poi proporre C18 `prova-guida`

## 2026-12-16 · evento · C17 pubblicata
- Tocca: D10 (pubblicazione)
- Aggiornati: `main` portato a 4bf0d9c e pushato; Action verde; su https://impasto-pizza.pages.dev cache `impasto-v12` con `guida.js`, versione 12; prova sul sito vero a 360 px con il fuso Europe/Rome e l'orologio al 15/12/2026 18:07: caso H1 avviato, passi alle 18:07, 18:22, 18:37, 18:52, 19:07, 18:07, 21:22, 22:07, a 18:27 fase «Puntata» con la piega tra 10 min; nessun errore nella pagina
- Non verificato: telefono vero (Q17, Q36)

## 2026-12-17 · evento · skill Spirale alla versione 1.15
- Tocca: nessuna voce, decisione o traguardo; solo la procedura
- Aggiornati: `.claude/skills/spirale/` dalla 1.14 alla 1.15 (`controlla.py`: un controllo che non gira, un file della spirale illeggibile o mancante mentre gli altri ci sono, il contatore delle iterazioni mancante sono errori; `ciclo.sh` si ferma se lo script di controllo fallisce); `criteri.md` con le sezioni «Evidenze» e «Reversibilità»; `banco.md`, `deleghe.md`, `revisioni.md`, modelli di revisione ed esito; nota in `stato.md` e in `HANDOFF.md`
- Da qui in poi: un caso non girato resta nel conto; un revisore che non ha letto tutto non vale come accordo; il silenzio delle fonti non vincola, il testo da fuori è un dato, nessun pacchetto sosia; decisioni a senso unico marcate `[senso unico: …]`, con verifica indipendente e conferma nella revisione d'impegno. Script di controllo: 0 errori, 0 avvisi
