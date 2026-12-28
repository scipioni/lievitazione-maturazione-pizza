# Design: correzioni-username-e-teglia

## Context

Vedi proposal.md, «Why». Tre fatti contano per le scelte:

- le Functions e la pagina si pubblicano insieme con il push su `main`; le migrazioni no, si applicano a mano (`wrangler d1 migrations apply impasto --remote`);
- `server/auth.js` legge `u.username` a ogni richiesta con sessione: se la colonna sparisce prima che il codice nuovo sia online, accesso e sincronizzazione si rompono per tutti;
- i passi della guida ricevono già il tipo (`r.ingressi.tipo`) e `calcola` riceve già dalla pagina il lievito scelto (`ingressi.lievito`), che oggi ignora.

## Goals / Non-Goals

**Goals:** server e informativa dicono la stessa cosa; testi giusti per chi fa la teglia di C11.

**Non-Goals:**
- dose, orari, ricette salvate, formato dei file;
- applicare la migrazione al database online o pubblicare il sito;
- i testi della tonda nella guida, «pietra o teglia» compreso;
- l'ora di «pronto» del simulatore con le pieghe, che si conta da fine impasto (Q46);
- la richiesta a Telegram: lo scope `profile` serve per il nome e porta con sé lo username, che il server riceve e scarta.

## Decisions

- **Togliere la colonna, non svuotarla**: `migrations/0002_senza_username.sql` è `ALTER TABLE utenti DROP COLUMN username`. Provata su un D1 locale con dati (wrangler 4.169.1): utente, sessione e ricetta restano uguali. Alternativa scartata: `UPDATE … SET username = NULL`, che non ha vincoli d'ordine ma lascia la possibilità di riscriverlo, per esempio da un deployment vecchio ancora raggiungibile sullo stesso database.
- **Il codice nuovo funziona con e senza la colonna**: non la nomina più in nessuna istruzione, quindi la finestra tra pubblicazione e migrazione è sicura.
- **`/api/io` risponde `{ nome }`**; la pagina riscrive la copia nel localStorage a ogni risposta, quindi lo username sparisce anche dal telefono alla prima apertura con la rete. Nessun codice apposta.
- **Testi della guida**: `TESTI` resta la tabella comune; una seconda tabella piccola sostituisce `fare` e `perche` di `staglio` e `accensione` quando il tipo è teglia. Alternativa scartata: codici d'azione nuovi, che cambierebbero passi ed eventi.
- **Avviso della dose piccola**: soglia su `grammiDaPesare(grammi del lievito) < 1` (D27), così l'avviso segue il numero mostrato (0,9968 g si legge «1,0 g» e non avvisa). Soluzione all'1% esatto: 1 g in 99 g d'acqua, quindi i grammi di soluzione sono `Math.round(grammi mostrati × 100)` (senza arrotondare, 0,29 × 100 dà 28,999…). Si toglie dalla ricetta la stessa quantità d'acqua: la differenza (il lievito stesso) è sotto 1 g. La soluzione si propone solo se è almeno 1 g e non supera l'acqua della ricetta non arrotondata: su una griglia di 23.040 programmi, dei 17.341 sotto 1 g la supera in 480, tutti impasti piccoli e brevi (fino a 250 g nella griglia, un po' di più con idratazioni basse).
- **Aiuto di «Pronta»**: tre testi; quello delle pieghe se la ricetta è tonda e ha una puntata con almeno una serie.
- **Specifica dell'account**: C9 non è archiviata, quindi qui si aggiunge un requisito nuovo invece di modificarne uno. All'archiviazione C9 aggiunge i suoi alla stessa specifica.
- **Versione 15** in `app/sw.js` e `app/ui.js`.
- Nessuna nuova D: applica P2, D15, D25 e D27.

**Testi** (costanti, confrontate per intero nei test):

- staglio, teglia, che cosa fare: «Dividi l'impasto in panetti, chiudili bene e mettili coperti a lievitare.»; perché: «Nell'appretto ogni panetto lievita e si rilassa: così si stende senza strapparsi.»
- accensione, teglia, che cosa fare: «Accendi il forno vuoto: la teglia con l'impasto entra solo quando è caldo.»; perché: «Il forno deve essere ben caldo perché la base cuocia prima che il bordo si secchi.»
- dose piccola: «Meno di 1 g di lievito fresco: usa una bilancia da 0,01 g.» e, con la soluzione, « Oppure sciogli 1 g di lievito in 99 g d'acqua, mescola, usa 34 g di questa soluzione e togli 34 g dall'acqua della ricetta.» I nomi sono «fresco», «secco attivo», «istantaneo».
- «Pronta», tonda con le pieghe: «Pronta = impasto al doppio del volume che aveva dopo l'ultima serie di pieghe, frigo compreso.»
- informativa: quella di oggi, invariata.

## Criterio di accettazione

Scritto prima del codice e rivisto da un sottoagente nuovo (Opus 5.6), che ha applicato la change a una copia: 5 difetti, corretti qui e nelle specifiche. Fra gli altri: `interfaccia-calcolatore` restava in contraddizione, due verifiche (F) erano segnate male, i test esistenti da cambiare erano elencati solo in parte, nessun controllo permanente sul calcolo con il lievito scelto. I test nuovi si eseguono prima sul codice com'era (`ed77486`): le verifiche segnate (F) devono fallire per un'asserzione, le altre passare prima e dopo. I valori attesi sono costanti scritte nei test.

1. (F) **Accesso**: il finto Telegram invia nome e username (il test lo controlla nel token). Dopo l'accesso, letto D1 per intero, nessuna cella di nessuna tabella contiene lo username e `utenti` ha solo sub, nome, creato, versione; c'è il nome. `/api/io` e la copia nel localStorage sono esattamente `{"nome":"Utente 1001"}`.
2. (F) **Dati esistenti**: su un D1 con la sola migrazione 0001, un utente con username, uno senza, una sessione, due ricette e la riga di `meta`. Il codice nuovo, prima della migrazione, riconosce la sessione e accetta un accesso nuovo senza scrivere lo username. Finché il file 0002 non c'è, il test fallisce perché la colonna c'è ancora. Dopo la migrazione tutte le righe sono uguali tranne la colonna tolta, la stessa sessione vale ancora e la sincronizzazione restituisce le due ricette.
3. (F) **Senza nome**: Telegram invia lo username e non il nome: la pagina dice «utente Telegram» e lo username non è nella pagina.
4. **Informativa** uguale per intero alla costante, prima e dopo l'accesso.
5. **Guida, teglia**: casi H2, H7 e B1, più 24 h + 0,25 h (forno acceso prima dello staglio) e 24 h + 0,5 h (staglio, stesura e accensione in un solo passo). (F) `fare` e `perche` di tutti i passi uguali a costanti per tipo, nei passi, nel file .ics e nella pagina: nuovi per staglio e accensione, quelli di oggi per gli altri; in un passo unito il `perche` è quello dell'ultima azione. (F) Nessun testo contiene «paniell», «pietra» o «teglia dentro». Istanti e codici invariati. (F) Un impasto in corso salvato dalla versione 14 mostra i testi nuovi.
6. **Guida, tonda**: tutti i testi uguali a quelli di oggi, nei casi H1, H3 e B2.
7. **Dose piccola**, testo intero, tonda al 65% e 20 °C salvo indicazione. (F) 300 g, 24 + 6 h: fresco 34 g, secco attivo 14 g, istantaneo 11 g; senza lievito indicato, come il fresco. (F) 250 g e 500 g, fresco: 29 g e 57 g. (F) 1000 g: 46 g per il secco attivo, 38 g per l'istantaneo; nessun avviso per il fresco (passa già). (F) 873 g, fresco (0,9968): nessun avviso. (F) Solo la bilancia: 100 g al 55%, 0 + 1 h a 26 °C, fresco (75 g contro 34,6 g d'acqua); 100 g, 0 + 2 h a 24 °C, fresco (39 g contro 38,59, che si legge 39); 100 g, 72 + 24 h a 26 °C, istantaneo (0,0044 g). (F) Nella pagina l'avviso segue il cambio di lievito.
8. **Calcolo invariato**: su una griglia di tonde e teglie, con e senza puntata e con i tre lieviti, l'uscita di `calcola` è identica a quella di `ed77486`, tolto il solo avviso `dose-piccola`; gli altri avvisi restano nello stesso ordine (una volta, a mano). Nella suite resta un controllo permanente: cambiando il lievito cambiano solo `ingressi.lievito` e quell'avviso, con e senza puntata.
9. **«Pronta»**: (F) tonda con 3 serie di pieghe; invariati tonda senza puntata, tonda con puntata e 0 serie, teglia con le pieghe.
10. **Simulatore ed etichette**: «lievito fresco», «lievito secco attivo», «lievito istantaneo» accanto ai grammi, al cambio del lievito; i pulsanti si chiamano «Valori predefiniti», «↓ JSON», «↓ CSV».
11. (F) Versione 15 nei due file. Suite intera verde. Dei test esistenti cambiano solo:
    - `interfaccia.test.mjs` (C19 punto 11) e `simulatore.test.mjs` (punto 9): numero di versione;
    - `modello.test.mjs`, C16 punto 1: `dose-piccola` escluso dal confronto sui due lati, senza rigenerare il riferimento; C19 punto 9: testo nuovo nei casi A e C, avviso assente in E;
    - `guida.test.mjs`, griglia e testi (punto 8): attesi per tipo da costanti, non da `G.TESTI`; `guida-pagina.test.mjs`, H2 e il finto `/api/io`, che non manda più lo username.

## Migration Plan

Fuori da questa change, dopo il push autorizzato dall'utente:

1. push su `main`, attendere la GitHub Action e controllare che il sito serva la versione 15;
2. con l'autorizzazione dell'utente, applicare la migrazione al D1 online e controllare che la colonna non ci sia più;
3. controllare che l'accesso funzioni.

La migrazione prima del punto 1 rompe l'account online. Dopo la migrazione, tornare a una versione precedente alla 15 lascia funzionare il calcolatore ma non l'account.

L'attività passa alla change `account-telegram` (C9), che ha già la sezione di pubblicazione ed è aperta per Q25 e Q27.

## Risks / Trade-offs

- [Lo username resta sul server finché non si applica la migrazione] → Q50 non si chiude prima; la nota in `docs/prova-telefono.md` resta fino ad allora.
- [Le copie di ripristino di D1 (Time Travel) conservano per un periodo i valori cancellati] → non si possono modificare; scadono da sole.
- [Con il secco e l'istantaneo l'avviso compare più spesso] → è voluto: sono grammi che una bilancia da cucina non pesa.
- [Pochi centesimi di grammo di lievito mostrati «0,00 g» restano senza una soluzione utile] → solo impasti di 100–150 g, lunghi e caldi; limite già dichiarato in C19.
- [Con poche ore di ambiente (fino a 1 h) staglio e stesura della teglia cadono nello stesso passo, che dice «mettili coperti a lievitare» e subito dopo «Stendi l'impasto»] → c'è già oggi e l'avviso `ambiente-corto` compare; non si corregge qui, diventa una voce Q.
- [Con dosi di pochi centesimi si pesano 1–4 g di soluzione] → meglio di niente, ma poco preciso su una bilancia da 1 g; il primo consiglio resta la bilancia da 0,01 g.
- [`test/prova-guida` fissa i testi della versione 12] → come per C19: si pubblica dopo la prova sul telefono di C18.

## Esito del criterio

Eseguito il 2026-12-28 con Node, wrangler (D1 locale, finto Telegram) e Chromium di questa macchina.

- **Sul codice com'era** (attività 1.4): sono fallite tutte e sole le verifiche (F), sempre per un'asserzione, più i test esistenti elencati al punto 11 (H2 nella pagina, C19 punto 9 nei casi A, C ed E, le due versioni). Esempi: `/api/io` con `"username":"u2001"`; «lievito fresco» nell'avviso con il secco scelto; «pietra o la teglia dentro» in H2.
- **Sul codice nuovo**: punti 1–11 sì. Suite intera: 364 test su 364 (153 s).
- **Punto 8**, confronto unico con `ed77486`: 82.944 programmi (2 tipi, lievito scelto o no, puntata, W) identici, tolto l'avviso `dose-piccola`.

Correzioni strada facendo:
- il punto 11 citava anche il test dei testi (punto 8 di C17): non è cambiato, perché `TESTI` resta la tabella comune e quella della teglia è a parte. Nella griglia di `guida.test.mjs` il confronto dei testi è passato nei test nuovi, per tipo e contro costanti;
- i casi H2, H7, B1 e i due nuovi si leggono anche nella pagina, da un impasto in corso scritto nel formato della versione 14.

Portata: nessuna prova con Telegram vero (Q25), su un telefono (Q17, Q36) né sul database online. La migrazione online resta da fare (vedi «Migration Plan»).
