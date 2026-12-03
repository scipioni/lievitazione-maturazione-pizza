# Design: miscela-sempre-grammi

## Context

`calcola()` restituisce già `miscela: {g1, g2, w, raggiunto}` in tutti i casi con due W validi (D20); è `app/ui.js` che, con `raggiunto` falso, sostituisce i grammi con una frase. Il modello non sa se un solo campo è compilato: omette `miscela` senza avviso.

## Goals / Non-Goals

**Goals:** la risposta della sezione ha sempre la stessa forma (grammi dell'una, grammi dell'altra, W ottenuto); nessun caso muto.

**Non-Goals:** cambiare l'obiettivo o estrapolare (D20); puntare al bordo dell'intervallo invece del centro; tarare la regola (Q29).

## Decisions

- **Solo interfaccia.** La riga dei grammi si scrive ogni volta che `miscela` c'è; con `raggiunto` falso segue, su una riga sua (`data-solo`), la spiegazione già esistente. Alternativa scartata: cambiare `miscela()` perché ripartisca comunque tra le due farine: allontanerebbe il W dal consigliato.
- **Un solo campo.** L'interfaccia guarda i due campi: se ne è compilato uno solo e non c'è l'avviso `w-non-valido`, scrive «Inserisci anche il W dell'altra farina.» (`data-manca`). Resta fuori dal modello, che continua a non dare avvisi per un solo W.
- **Cache.** `impasto-v7`: cambia un file servito dal service worker.
- **Versione visibile.** Costante `VERSIONE = {n, data}` in `app/ui.js`, scritta nel piè di pagina; un test confronta `n` con il numero della cache in `app/sw.js`, così i due non divergono. La pagina mostra la versione del codice che sta eseguendo: se il telefono usa una copia vecchia di `ui.js`, si vede. Alternative scartate: leggere il nome della cache da `caches.keys()` (vuota alla prima apertura, doppia durante un aggiornamento); un file `versione.js` condiviso (il service worker non è un modulo, e sarebbe un file in più da mettere in cache).

Nessuna nuova decisione D.

## Risks / Trade-offs

- La segnalazione dell'utente non è stata riprodotta: se la causa era un'altra (copia vecchia della pagina, valori diversi), questa change non la tocca → chiesti all'utente i valori inseriti.
- «0 g» accanto a una farina può sembrare un errore → la riga di spiegazione sotto dice perché.
