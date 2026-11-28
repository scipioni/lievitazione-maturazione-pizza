# Progetto: lievitazione-maturazione-pizza

Calcolatore domestico per impasti da pizza: dosi, lievito e tempi di
lievitazione e maturazione. Ciò che la skill `spirale` deve sapere di questo
progetto.

## Percorsi

| Cosa | Dove |
|---|---|
| Specifica | `docs/architettura.md` |
| Riferimento, stato, diario, parità | `docs/affinamento/` |
| Revisioni d'impegno | `docs/affinamento/revisioni/` |
| Prototipi | `prototipi/NNN-slug/` |
| Implementazione dopo LCA (OpenSpec) | `openspec/`, configurato da `modelli/openspec-config.yaml` |
| Nota di passaggio | `HANDOFF.md` |

Ramo di lavoro: `affinamento`, da `main`. Nessun push se non lo chiede
l'utente.

## Sezioni della specifica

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

- Nessun dato personale: il prodotto non raccoglie nulla, i prototipi usano
  ricette sintetiche o pubblicate.

## Prova dall'inizio alla fine (criterio LCA 4)

Dal modulo di inserimento (quantità di impasto, idratazione, temperatura
ambiente, ore in frigo, ore a temperatura ambiente, tonda o teglia) al piano
mostrato sul telefono (farina, acqua, sale, olio, lievito nei tre tipi,
orari di staglio e stesura), eseguito nel prototipo dell'interfaccia **senza
rete**, con lievito e orari entro le tolleranze di §0 su tutto il banco di
ricette di riferimento, per entrambi i tipi di pizza. Il modello di produzione è il modello di calcolo del
prodotto: non c'è un LLM.

## Stakeholder per le condizioni di successo

- Chi impasta a casa e usa il calcolatore (l'utente stesso per primo).

## Ambiente dei prototipi

- Modello di calcolo: Python con `uv`, script singoli con dipendenze inline
  (PEP 723) eseguiti con `uv run`; banchi di confronto in CSV.
- Interfaccia: TypeScript; Node 24 e Bun 1.4 disponibili sulla macchina.
- Container: Podman se servono; nessuno dovrebbe servire. Nulla resta in
  esecuzione a fine iterazione.

## Modelli LLM autorizzati

- **A pagamento**: nessuno.
- **Locale**: Ollama su `http://localhost:11434` (per esempio
  `ministral-3:8b`, `Qwen3-4B-Instruct-2507-Q8_0`), solo come revisore di
  un'altra famiglia nella verifica indipendente.
