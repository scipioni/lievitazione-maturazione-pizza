# Progetto: lievitazione-maturazione-pizza

Calcolatore domestico per impasti da pizza: dosi, lievito e tempi di
lievitazione e maturazione. Ciò che la skill `spirale` deve sapere di questo
progetto.

## Percorsi

| Cosa | Dove |
|---|---|
| Specifica | `docs/architettura.md` |
| Riferimento, stato e suo archivio, diario, parità | `docs/affinamento/` |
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
ambiente, ore in frigo, ore a temperatura ambiente, tonda o teglia) al piano
mostrato sul telefono (farina, acqua, sale, olio, lievito nei tre tipi,
orari di staglio e stesura), eseguito nel prototipo dell'interfaccia **senza
rete**, con lievito e orari entro le tolleranze di §0 su tutto il banco di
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

## Modelli per compito

Quale modello fa i lavori che la skill può delegare («Deleghe e livelli di
modello»). Valori di partenza del metodo 1.5, non misurati su questo
progetto: si rivedono con i conteggi delle deleghe nelle revisioni d'impegno.
Qui i prototipi sono quasi sempre un solo script: di norma li fa l'agente
principale, e la delega serve per le ricerche ampie.

| Livello | Modello (parametro `model` dello strumento Agent) |
|---|---|
| economico | `haiku` |
| intermedio | `sonnet` |
| principale | quello della sessione: nessun parametro |

| Compito | Livello |
|---|---|
| Ricerca su internet | intermedio |
| Prototipo: scrittura ed esecuzione, a criterio scritto | intermedio |
| Revisione del criterio, verifica indipendente | principale; mai inferiore |

## Autonomia dopo LCA

Piano delle change e implementazione con OpenSpec. Commit sul ramo
`affinamento` a filone chiuso e verificato; merge su `main` e push (che
pubblica su Cloudflare Pages) solo quando l'utente chiede di arrivare alla
pubblicazione. Nessuna spesa: solo piani gratuiti. Le risorse di Cloudflare
(database, binding, segreti) si creano solo su richiesta dell'utente.

## Script di controllo

`python3 .claude/skills/spirale/modelli/controlla.py --prototipi-da 13 --diario-da 2026-11-30`

Dalla radice del progetto. I prototipi 001–012 sono scritti con i modelli
precedenti (fino al metodo 1.2): si controllano solo quelli da P-013 in poi;
le voci del diario prima del 30 novembre hanno il formato di allora.
