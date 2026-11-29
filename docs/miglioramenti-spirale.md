# Spirale su questo progetto: efficacia e miglioramenti possibili

Bilancio del metodo [Spirale](https://github.com/scipioni/spirale) (versione
italiana, in `.claude/skills/spirale/`) dopo averlo usato dal 2026-11-28 al
2026-11-29 su questo calcolatore: 14 iterazioni di affinamento (9 prototipi o
ricerche, 2 revisioni di coerenza, 3 revisioni d'impegno), poi 3 change
OpenSpec fino alla pubblicazione. Da valutare con il modello Fable (sezione
in fondo).

## Cosa ha funzionato

Rivisto dopo la valutazione di Fable, che ha controllato le affermazioni sui
file: restano solo quelle sostenute dalle evidenze.

- **Ipotesi corrette prima del codice.** Una smentita vera, P-006: nessun
  fattore unico teglia/tonda regge, con rapporti da 2,1 a 5,7. Il fattore 3,6
  è comunque finito nel prodotto, provvisorio, con errori da −38% a +72%
  sulle stesse ricette. Due correzioni minori:
  - in P-003 un Q10 unico, uno dei tre candidati, sbagliava fino al 49%;
  - in P-008 è stata corretta la regola «A − 6 h», che però era stata
    introdotta dal ciclo stesso in P-004.
- **Il criterio scritto prima e il revisore hanno corretto i dettagli, non
  i verdetti.** Il revisore è stato concorde 6 volte su 6, ma il verdetto
  prima della revisione non è registrato. Provate sono le correzioni di
  contorno: conteggi in P-001 e P-004, il controllo del service worker in
  P-007.
- **Dopo LCA l'implementazione è stata rapida.** Tre change in 14 minuti di
  commit (08:42–08:56), 20 test verdi. L'unico difetto trovato in
  implementazione l'ha scoperto un test di C3: un vecchio service worker
  ricreava la cache eliminata. Nessuna decisione di architettura riaperta
  dal codice. Una divergenza però è passata inosservata fino alla
  valutazione: D7 diceva «cache-first», C3 usa l'aggiornamento in background.
- **La tracciabilità è reale.** Ogni coefficiente rimanda a un ESITO con
  fonti e output (P3).

**Limite principale.** Il metodo ha reso la specifica coerente e
tracciabile, ma non ha validato il prodotto. La dose è verificata solo
contro una tabella che è a sua volta una formula; l'impasto reale e il
telefono vero non sono fatti. LCA 4 è stato dichiarato soddisfatto su un
verdetto `parziale`, e il criterio «non si cambia dopo i risultati» è stato
aggirato per interpretazione in P-001, P-004, P-005 e con U5.

## Cosa non ha funzionato o è costato troppo

Ogni punto ha una proposta numerata (M1, M2, …).

### Il ciclo si ferma spesso per conferme

La revisione d'impegno ogni 5 iterazioni, con al più una in attesa, ha
fermato il `/loop` tre volte in un giorno. R01 conteneva tre domande vere
(U1–U3) e R03 era la proposta LCA: solo la fermata per R02 era una pura
conferma.

- **M1** Revisione d'impegno **non bloccante** quando non contiene domande U
  di prodotto aperte: il ciclo prosegue e la conferma arriva quando
  l'utente legge. Bloccante solo la «proposta LCA» e le revisioni con domande.
- **M2** Raggruppare le domande U in un unico messaggio per sessione, con una
  risposta di default esplicita («se non rispondi entro il prossimo giro
  adotto la raccomandazione»), registrata come provvisoria.

### I criteri di successo dell'utente non sono stati provati sui dati

Il controllo «dose dentro il min–max delle altre fonti» (U2) era più
stretto del ±25% proprio dove la fonte primaria stava al bordo: P-008 lo ha
scoperto e ha richiesto una nuova domanda (U5) e un'iterazione in più.

- **M3** Quando nasce una condizione di successo misurabile, applicarla
  subito alla fonte di riferimento stessa: **la fonte primaria deve passare
  il proprio test**. Un criterio che fallisce sul riferimento torna
  all'utente prima di qualunque prototipo.

### Verifiche sugli stessi dati usati per tarare

La costante C, il fattore 3,6 della teglia e le regole degli orari sono
stati stimati e poi verificati sugli stessi dati (lo ha notato il revisore
di P-008). Il metodo non obbliga a distinguerli.

- **M4** Nel criterio di ogni prototipo dichiarare quali dati sono di
  **taratura** e quali di **verifica**; un controllo sui dati di taratura si
  marca «in campione» e non conta per i traguardi.
- **M5** Tra i criteri LCA, una **verifica esterna** (dati non usati per
  tarare, o una prova reale) oppure un rischio accettato e firmato
  dall'utente in una riga dedicata, non solo citato nella revisione. Qui la
  dose è arrivata in produzione validata solo contro formule (U3 aperta).

### Il banco di riferimento ricopiato più volte

Le righe De Santis e le ricette di teglia sono trascritte a mano nei
prototipi P-002, P-003, P-006, P-008 e nei test del prodotto. `progetto.md`
prescriveva già banchi in CSV, ignorati. Inoltre il test del prodotto
confronta il modello con le stesse righe su cui il modello calcola C.

- **M6** Il **banco come artefatto versionato** (`docs/affinamento/banco.csv`
  o JSON) dal primo prototipo, letto da prototipi e test del prodotto.
  Evita errori di trascrizione e rende ovvio quali dati sono di taratura (M4).

### Voci chiuse in fretta per la regola della proposta

La regola «le voci Q assegnate a una change devono essere chiuse o rinviate
prima della proposta» ha portato a sistemare sette voci in blocco con un'annotazione, senza
iterazione: Q9, Q10, Q12, Q16 chiuse, Q4, Q5, Q17 rinviate. Quasi tutte
erano di priorità B (RE 4), non C.

- **M7** Consentire che una voce C resti aperta e si chiuda **nel design**
  della change (con la motivazione), oppure richiedere almeno una riga di
  diario per ogni voce chiusa così. La regola attuale spinge verso le
  chiusure di comodo.

### Decisioni dell'utente dopo LCA

Smartphone, Tailwind (che contraddiceva D11 «senza build») e ricette
preferite sono arrivati dopo LCA. La regola d'ingresso prevede un incremento
o la riapertura di LCA: sproporzionato per una scelta dell'utente che vincola
solo l'implementazione. È stata gestita a mano rivedendo D11.

- **M8** Un percorso esplicito «**decisione dell'utente dopo LCA**»: si
  aggiorna la D, si registra nel diario e nel piano delle change; incremento
  solo se tocca un principio, lo scopo o una prova già fatta.

### L'interfaccia è rimasta fuori dal ciclo

Il ciclo ha affinato a fondo il modello e quasi per niente l'esperienza
d'uso: grafica, Tailwind e preferite sono nati in implementazione. Qui è
andata bene perché l'interfaccia è semplice.

- **M9** Le condizioni di successo per ogni stakeholder includano l'uso
  (per esempio «un piano in meno di un minuto a una mano») e generino una
  voce di prototipo d'interfaccia prima di LCA quando il prodotto ha una UI.

### Granularità dei commit e note duplicate

Un commit per iterazione (14) contro la preferenza dell'utente per pochi
commit: prima del push sono stati uniti in uno. `HANDOFF.md` ripete gran
parte di `stato.md`.

- **M10** Granularità dei commit configurabile in `progetto.md` (per
  iterazione, per traguardo, a fine sessione).
- **M11** `HANDOFF.md` generato da `stato.md` più le sole sezioni
  operative (in esecuzione, file locali, comandi), o un rimando.

### Revisore della stessa famiglia

Tutte le verifiche indipendenti sono state fatte da un sottoagente Claude
(Sonnet), anche se `progetto.md` autorizzava un modello locale di un'altra
famiglia.

- **M12** Per le voci con I = 3, almeno una verifica da un modello di
  un'altra famiglia o da un umano, quando disponibile.

### Livello di autonomia nell'implementazione

La skill OpenSpec di proposta impone di fermarsi dopo la pianificazione; qui
l'utente ha chiesto di arrivare alla pubblicazione. Il conflitto si è risolto
seguendo l'utente.

- **M13** Dichiarare in `progetto.md` il livello di autonomia dopo LCA
  (solo piano, piano e implementazione, fino alla pubblicazione).

### Misurare il metodo

Non c'è un modo standard per dire se il metodo ha pagato.

- **M14** Un `metriche.md` aggiornato a ogni traguardo: ipotesi smentite
  prima del codice, difetti trovati in implementazione, decisioni riaperte
  dopo LCA, iterazioni senza progressi, tempo e conferme richieste.
  Su questo progetto: 3 ipotesi smentite, 1 difetto in implementazione,
  0 decisioni di architettura riaperte (D11 rivista per scelta dell'utente),
  14 iterazioni, 3 fermate per conferma.

## Valutazione (Fable)

Valutazione indipendente del modello Fable 5.2 (2026-11-29). Ha letto la
skill, il diario, lo stato, le revisioni, gli ESITO, il codice e la storia
git, e ha eseguito i test del modello. Riportata integralmente; le sue
correzioni ai fatti sono già applicate nelle sezioni sopra.

### 1. Giudizio complessivo

Il metodo è stato efficace nel rendere la specifica coerente e tracciabile,
ma non nel validare il prodotto. La dose è in produzione verificata solo
contro una tabella che è a sua volta una formula; l'impasto reale (U3) e il
telefono vero (Q17) non sono fatti, e IOC non è raggiunto.

**Sostenuto dai file**
- I numeri citati tornano: 49% (P-003), 2,1–5,7 (P-006), 15 righe su 21 (P-008), 20 test (8+9+3).
- Tutti e 6 i revisori sono Sonnet 5.5.
- La circolarità taratura/verifica è segnalata dai revisori in P-004 e P-008.

**Affermato senza prova, o gonfiato**
- **«Tre ipotesi smentite»**: solo P-006 ha verdetto `smentita`, e il fattore 3,6 è comunque in `app/modello.js` con errori −38%/+72% sulle sue stesse ricette. Il Q10 unico era uno di tre candidati dentro P-003 (verdetto `confermata`). «A − 6 h» era una regola introdotta dal ciclo stesso in P-004, già criticata dal revisore: è autocorrezione.
- **«Il revisore ha corretto il giudizio»**: il revisore risulta «concorde» 6 volte su 6 e il verdetto precedente alla revisione non è registrato. Provate sono solo correzioni di contorno (conteggi, controllo aggiunto in P-007).
- **«Circa un'ora»**: i commit C1–C3 distano 14 minuti (08:42–08:56). Nessun tempo è registrato nel diario.
- **«Unico difetto»**: compare solo in una voce di diario non committata e in un commento di `sw.js`. Inoltre C3 usa stale-while-revalidate mentre D7 dice ancora «cache-first».
- **M6**: `test/modello.test.mjs` importa da `app/modello.js` e `offline.test.mjs` non contiene le righe: le copie sono meno di sei. Peggio, il test confronta il modello con le righe su cui il modello calcola C.
- **M7**: Q4, Q5, Q17 sono rinviate, non chiuse; le voci chiuse in blocco sono quasi tutte B (RE 4), non C.
- **M1**: R01 conteneva tre domande vere (U1–U3) e R03 è la proposta LCA. Solo R02 era pura conferma.

**Difetto che il documento non vede**: «il criterio non si cambia dopo i
risultati» è stato aggirato per interpretazione in P-001, P-004, P-005 e con
U5. LCA 4 è stato dichiarato «sì» su un verdetto `parziale`.

### 2. Tabella

| # | Valore | Costo | Rischio | Raccomandazione | Motivazione |
|---|---|---|---|---|---|
| M1 | basso | basso | erode l'ancora d'impegno | modificata | Avrebbe evitato una fermata su tre; meglio una revisione cumulativa che sostituisce quella in attesa |
| M2 | medio | basso | il silenzio diventa consenso | modificata | Raggruppare sì; il default esiste già come «provvisorio» e non deve confermarsi da solo |
| M3 | alto | basso | nessuno | adottare | Avrebbe evitato U5; aggiungere un controllo negativo (un modello sbagliato deve fallire) |
| M4 | alto | basso | etichette di rito | adottare | Circolarità documentata in P-004 e P-008 |
| M5 | alto | medio | allunga LCA | adottare | È la lacuna principale; la firma del rischio va in `stato.md` |
| M6 | medio | basso | tocca la regola «prototipi non importati» | modificata | `progetto.md` prescriveva già i CSV, ignorati: serve un controllo, e il test del prodotto deve leggere il banco, non `modello.js` |
| M7 | medio | basso | sposta decisioni nel design | modificata | Riguarda le voci B: una B si chiude solo con evidenza o rinvio motivato |
| M8 | medio | basso | scappatoia per aggirare le D | adottare | Caso reale (D11); mantenere il test «tocca un P o una prova?» |
| M9 | basso qui | medio | prototipi d'interfaccia gonfiati | modificata | Condizione di successo d'uso sì; il prototipo solo se RE lo giustifica |
| M10 | basso | basso | meno ripristinabilità | scartare | Il commit per iterazione rende il ciclo riprendibile; basta documentare lo squash al traguardo |
| M11 | medio | basso | conflitto con la struttura fissa di HANDOFF | modificata | Rimando, non generazione: HANDOFF è già stantio |
| M12 | basso | medio | rumore da modelli 4–8B | modificata | Il limite è l'assenza di dati esterni, non la famiglia; meglio un revisore con mandato avversario o un umano per I = 3 |
| M13 | medio | minimo | nessuno | adottare | Una riga in `progetto.md` |
| M14 | medio | basso | autovalutazione, Goodhart | modificata | Solo conteggi ricavabili da diario e git, con orari e criteri reinterpretati; «ipotesi smentite» premia i fantocci |

### 3. Proposte mancanti

1. **Criterio ambiguo: vale la lettura più severa.** Ogni reinterpretazione dopo i dati abbassa il verdetto e si conta (tre casi più U5).
2. **LCA 4 richiede un verdetto `confermata`**, oppure i punti falliti firmati dall'utente come rischio.
3. **Verdetto originale registrato prima della revisione**, in ESITO: senza, l'utilità del revisore non è misurabile.
4. **Una D modificata in implementazione aggiorna il registro** (D7): controllo da fare all'archiviazione.

### 4. Prime tre modifiche a SKILL.md

1. **Traguardi, LCA**: verifica esterna o rischio firmato (M5), e criterio 4 solo con `confermata` (proposta 2).
2. **Passo 2**: dichiarare i dati di taratura e di verifica, provare il criterio sulla fonte primaria e su un controllo negativo, applicare la lettura più severa in caso di ambiguità (M4, M3, proposta 1).
3. **Passo 6**: registrare il verdetto prima della revisione e dare al revisore un mandato avversario (proposta 3, M12 modificata).

### Cosa è stato fatto subito dopo la valutazione

- D7 e §3 della specifica allineati al service worker reale (bozza 22).
- HANDOFF corretto (voci già chiuse elencate come non fatte).
- Le affermazioni gonfiate di «Cosa ha funzionato» riscritte.
- Restano da decidere: quali proposte portare nel repository di Spirale, e
  se ripristinare LCA 4 come «parziale con rischio firmato» (proposta 2).
