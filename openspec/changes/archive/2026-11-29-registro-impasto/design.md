# Design: registro-impasto

- **Logica pura in `app/ricette.js`** (come `modello.js`, D11): normalizzazione,
  quantità, osservazioni, errore stimato, riepilogo, classifica, JSON, CSV,
  importazione. Provata con `node:test`.
- **Dati** (D12) nel localStorage `impasto:preferite`: `{nome, ingressi (con
  lievito: fresco|secco|istantaneo), quantita {farina, acqua, sale, olio,
  lievito}, salvata, osservazioni [{id, data, esito, voto, lievitoTipo,
  lievitoGrammi, scartoOre, tReale, farina, note}]}`. Le quantità si fissano al
  salvataggio: se il modello cambia, la ricetta resta quella fatta davvero.
  Le ricette salvate prima (senza lievito né quantità) si normalizzano con
  fresco e quantità ricalcolate.
- **Errore della dose** (P-009 generalizzata): dose usata in % di fresco
  equivalente sulla farina della ricetta (conversioni P-001). Un campo del
  lievito lasciato al valore proposto vale la quantità della ricetta, senza
  l'arrotondamento al decimo del campo.
- **Classifica** (nuova D14): media ponderata con 2 voti fittizi da 3, per non
  premiare una sola prova; tutto calcolato nel browser.
- **Formato di scambio** (nuova D13): JSON `{formato: "impasto-pizza",
  versione: 1, esportato, ricette}`; CSV con virgola, punto decimale, UTF-8 con
  BOM, virgolette RFC 4180. Importazione: unione per nome, osservazioni per id,
  ingressi più recenti.
