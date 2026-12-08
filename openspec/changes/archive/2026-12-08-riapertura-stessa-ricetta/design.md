# Design: riapertura-stessa-ricetta

## Context

C13 salvava l'istante del forno (`impasto:forno`) e alla riapertura lo ripristinava, ricavando il frigo dalla differenza con l'ora attuale. Gli ultimi valori (`impasto:ultimi`, D12) contengono già `oreFrigo` e `oreAmbiente`.

## Decisions

- **Le durate vincono sull'orario.** All'apertura `imposta(ultimi, 'esatto')`: forno = impasto (adesso) + ore di frigo + ore di ambiente, cioè lo stesso percorso usato per caricare una ricetta preferita. Alternativa scartata (C13): tenere fermo il forno, che cambia la ricetta senza che l'utente tocchi nulla.
- **Chiave `impasto:forno` tolta** e cancellata all'apertura: non serve più.
- **Ultimi valori non validi** (tempo totale 0, per esempio salvati con il messaggio d'errore): si tengono gli altri valori e si usano le ore predefinite con il forno delle 20:00.
- **Cache** `impasto-v9`.

Nessuna nuova decisione D.

## Risks / Trade-offs

- Chi aveva pianificato un forno preciso e riapre più tardi lo trova spostato in avanti → la pagina mostra subito il nuovo forno e l'uscita dal frigo; per riportarlo all'ora voluta basta il campo dell'ora, e lo slider tiene le ore di ambiente.
