# Design: modello-calcolo

## Contesto

Modello deciso in §5–§7 di `docs/architettura.md` (D4, D5, D6, D8) e
provato in P-002, P-003, P-006, P-008. Questa change lo porta nel prodotto
come modulo isolato (D11).

## Decisioni

- **Un modulo ES puro**, `app/modello.js`, che esporta `calcola(ingressi)`,
  `TIPI` e le costanti; nessun accesso a DOM o storage, così si prova con
  `node --test` e si importa con `<script type="module">` senza build.
- **C calcolata all'avvio** dalle 12 righe De Santis solo ambiente (media dei
  logaritmi, come P-003), non scritta a mano: la provenienza resta leggibile
  (P3).
- **Ore come numeri decimali dall'impasto**; la conversione in orari
  assoluti e l'arrotondamento per la vista sono dell'interfaccia (C2).
- **Errori come eccezioni** `RangeError` con messaggio in italiano; gli
  avvisi come elenco di oggetti `{codice, testo}`, così l'interfaccia può
  scegliere la resa.
- **Q4, Q5** rinviate a U3; **Q10** avviso oltre 48 h; **Q16** fuori ambito
  (D2): nessun termine nel modello (stato.md).
- **Staglio della teglia senza frigo**: subito (0 h). La regola D6 parla solo
  di uscita dal frigo; con frigo 0 l'uscita coincide con l'impasto. Non è una
  nuova decisione.

## Rischi

- Il modello è verificato su formule e in parte sugli stessi dati (P-008):
  i test proteggono dal cambiare il comportamento, non dimostrano la dose.
