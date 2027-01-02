# Progetto: lievitazione-maturazione-pizza

Calcolatore domestico per impasti da pizza: dosi, lievito e tempi di
lievitazione e maturazione. Ciò che la skill `spirale` deve sapere di questo
progetto.

## Profilo

Che cosa ha questo progetto. Una riga «no» spegne le regole di quella
caratteristica.

| Caratteristica | sì/no |
|---|---|
| Riferimento da replicare | no |
| LLM nel prodotto o nelle prove | no |
| Banco generato da semi | no |
| Più sessioni sullo stesso repository | no |
| Due modi di lavoro | no |
| Interfaccia utente | sì |

## Percorsi

| Cosa | Dove |
|---|---|
| Specifica | `docs/architettura.md` |
| Riferimento, stato e suo archivio, diario (con i file per mese in `diario/`), parità | `docs/affinamento/` |
| Revisioni d'impegno | `docs/affinamento/revisioni/` |
| Prototipi | `prototipi/NNN-slug/` |
| Banco di riferimento | `prototipi/001-banco-riferimento/banco.md` (tabelle in Markdown, non un CSV unico); i test del prodotto ne riportano i valori in `test/` |
| Implementazione dopo LCA (OpenSpec) | `openspec/`, configurato da `modelli/openspec-config.yaml` |
| Tavola A3 del metodo sul progetto | `docs/schemi/` (`schemi.sh` rigenera il PDF; testi a mano in `a3.py` e `modello.html`) |
| Nota di passaggio | `HANDOFF.md` |

Ramo di lavoro: `affinamento`, da `main`. Nessun push se non lo chiede
l'utente.

## Sezioni della specifica

Dove stanno, nella specifica, le parti che la skill nomina.

| Ruolo | Sezione |
|---|---|
| Scopo | §0 |
| Principi | §1 |
| Architettura (criterio LCA 2) | §3–§9 |
| Registro delle decisioni | §10 |
| Questioni aperte | §11 |
| Fuori ambito | §12 |

## Riferimento e riservatezza

Non c'è un sistema da replicare. Le fonti per il modello di lievitazione sono
letteratura tecnica e tabelle pubblicate (vedi §5 della specifica): si citano
con URL e data, si riportano i valori necessari al confronto, non si copiano
testi o interfacce di app esistenti.

- Nessun dato personale nel repository: i prototipi usano ricette sintetiche
  o pubblicate. Con l'account facoltativo (I2) il prodotto conserva solo i
  dati che l'utente salva (P2); nei prototipi solo utenti finti.
- Segreti (client secret di Telegram, token Cloudflare) mai nei file né
  nella conversazione: stanno nelle variabili cifrate di Cloudflare e nei
  secret di GitHub.

## Prova dall'inizio alla fine (criterio LCA 4)

Dal modulo di inserimento (quantità di impasto, idratazione, temperatura
ambiente, ora del forno e slider fra frigo e ambiente, tonda o teglia) al
piano mostrato sul telefono (farina, acqua, sale, olio, lievito nei tre
tipi, orari di staglio e stesura), eseguito nell'interfaccia del prodotto
**senza rete** (`test/offline.test.mjs`), con lievito e orari entro le tolleranze di §0 su tutto il banco di
ricette di riferimento, per entrambi i tipi di pizza. Il modello di produzione è il modello di calcolo del
prodotto: non c'è un LLM.

- **Banco**: le ricette di riferimento di `prototipi/001-banco-riferimento/banco.md`
  (tonda) e di P-005 (teglia).
- **Ripetizioni**: una; il calcolo è deterministico.
- **Soglia di ammissione**: le tolleranze di §0.
- **Taratura e verifica**: il banco è servito a tarare il modello, quindi la
  prova su di esso è in campione (P-008 `parziale`); la verifica è l'impasto
  reale dell'utente (U3) e fino ad allora vale il rischio accettato U8. Il
  banco non è generato da un seme: nessun registro dei semi.

Le quattro voci che seguono, compilate il 2026-12-15 al passaggio alla
versione 1.14 del metodo, sono state riviste alla revisione di coerenza
delle iterazioni 26 (2026-12-16), 33 (2026-12-27) e 36 (2026-12-28).

- **Garanzie del prodotto**: il banco passa dal modello di calcolo del
  prodotto attraverso l'interfaccia, senza rete. Non attiva l'account e la
  sincronizzazione (I2), che hanno le loro prove (P-010–P-012) e i test con
  wrangler: per quelli il verdetto del banco ha un limite di portata. Il
  banco del W (P-013) passa solo dal modello (`test/modello.test.mjs`); il
  banco non ha ricette con la puntata e la guida (I4) è nel prodotto con i
  test di C17, provata sul sito con C18 (punti 0–4; manca il telefono): per I4
  valgono i rischi accettati U18 e U19. Il simulatore (I5) è provato sul
  prodotto con C21 (`parziale`, U24), per coerenza con il calcolo: restano il
  telefono (Q17) e la taratura rimandata (rischio accettato).
- **Scorta dei casi di verifica**: nessuna per dose e orari, il banco è tutto
  di taratura e la verifica è l'impasto reale (U3, change C11 e C23); per il W, 7
  ricette mai usate per la stima (P-013), già lette.
- **Scala**: il primo uso vero è una persona con un telefono e qualche
  decina di ricette salvate; il banco ha la stessa scala per il calcolo. La
  CPU reale della sincronizzazione resta aperta (Q27). Con I4 un solo
  impasto in corso per dispositivo (D22).
- **Prova a secco**: `npm test` (Chromium di sistema, wrangler con D1
  locale e finto Telegram, nessun modello a pagamento). Una change che tocca
  `app/` o il server la supera prima di essere archiviata, compresa la
  change della guida (I4).

## Stakeholder per le condizioni di successo

- Chi impasta a casa e usa il calcolatore (l'utente stesso per primo).

## Ambiente dei prototipi

- Modello di calcolo: Python con `uv`, script singoli con dipendenze inline
  (PEP 723) eseguiti con `uv run`; banchi di confronto in CSV.
- Interfaccia e server: JavaScript (moduli ES), Node 24; Playwright con il
  Chromium di sistema; per le Functions e D1 `wrangler pages dev` con D1
  locale (versione fissata nel `package.json` del prototipo).
- Container: Podman se servono; nessuno dovrebbe servire. Nulla resta in
  esecuzione a fine iterazione.

## Modelli LLM autorizzati

Le autorizzazioni valgono come registrate in `stato.md`; qui c'è il modo d'uso.

- **A pagamento**: nessuno.
- **Locale**: Ollama su `http://localhost:11434` (per esempio
  `ministral-3:8b`, `Qwen3-4B-Instruct-2507-Q8_0`), solo come revisore di
  un'altra famiglia nella verifica indipendente.

## Harness

Claude Code.

- Ciclo, una sessione per iterazione: `CHECK_ARGS="--prototipi-da 13
  --diario-da 2026-11-30" sh ~/.claude/skills/spirale/modelli/ciclo.sh`
  (`claude -p`), ognuna da un contesto vuoto, finché lo script di controllo
  con `--contesto` esce con 3 o un'iterazione chiude con una riga `STOP:
  <motivo>`. Per fermarti, chiudi la risposta con quella riga.
- Ciclo in una sessione sola: `/loop /spirale`, fermato con
  `ScheduleWakeup` e `stop: true`. Il contesto cresce a ogni iterazione e
  si rilegge a ogni richiesta.
- Web: `WebSearch` e `WebFetch`, caricati con ToolSearch se sono differiti.
- Sottoagenti: lo strumento Agent, `Explore` per leggere codice,
  `general-purpose` per le ricerche; il modello nel suo parametro `model`
  (livelli in «Modelli per compito»). Il limite di passi di una delega (un
  centinaio, `deleghe.md`) si scrive nella consegna.
- Nota di passaggio: `HANDOFF.md`, caricata all'avvio dall'hook
  SessionStart dell'utente (`~/.claude/`); il progetto non ha un comando né
  un hook suoi.
- Costo delle sessioni: `modelli/costo-sessioni.py` (trascrizioni in
  `~/.claude/projects/`).

## Modelli per compito

Quale modello fa i lavori che la skill può delegare («Deleghe e livelli di
modello»). Valori di partenza del metodo 1.5, non misurati su questo
progetto: si rivedono con i conteggi delle deleghe nelle revisioni d'impegno.
Qui i prototipi sono quasi sempre un solo script: di norma li fa l'agente
principale, e la delega serve per le ricerche ampie.

| Livello | Modello (come si passa: «Harness») |
|---|---|
| economico | `haiku` |
| intermedio | `sonnet` |
| principale | quello della sessione |

| Compito | Livello |
|---|---|
| Ricerca su internet | intermedio |
| Prototipo: scrittura ed esecuzione, a criterio scritto | intermedio |
| Revisione del criterio, verifica indipendente, lettura della revisione di coerenza | principale; mai inferiore |

## Autonomia dopo LCA

Piano delle change e implementazione con OpenSpec. Commit sul ramo
`affinamento` a filone chiuso e verificato; merge su `main` e push (che
pubblica su Cloudflare Pages) solo quando l'utente chiede di arrivare alla
pubblicazione. Nessuna spesa: solo piani gratuiti. Le risorse di Cloudflare
(database, binding, segreti) si creano solo su richiesta dell'utente.

## Script di controllo

`python3 ~/.claude/skills/spirale/modelli/controlla.py --prototipi-da 13 --diario-da 2026-11-30`

Dalla radice del progetto. I prototipi 001–012 sono scritti con i modelli
precedenti (fino al metodo 1.2): si controllano solo quelli da P-013 in poi;
le voci del diario prima del 30 novembre hanno il formato di allora.

Con `--contesto [ID …]` lo script non esegue controlli e stampa ciò che serve
per cominciare un'iterazione, o dove sono citati gli ID dati, con
`file:riga`: stato, archivio, specifica e diario si leggono così, non per
intero. Accanto, `archivia-diario.py` sposta le voci più vecchie del diario
in `docs/affinamento/diario/AAAA-MM.md` e lascia le ultime cinque (a ogni
revisione di coerenza), e `costo-sessioni.py --dal AAAA-MM-GG` somma i token
delle sessioni dalle trascrizioni, per la revisione d'impegno.
