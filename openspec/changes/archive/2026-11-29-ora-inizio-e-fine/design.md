# Design: ora-inizio-e-fine

- Valori predefiniti in un oggetto `PREDEFINITI` in `ui.js`, usato all'avvio
  (se non ci sono ultimi valori) e dal pulsante di ripristino; l'HTML riporta
  gli stessi valori per il primo disegno.
- L'ora d'inizio non si legge più dagli ultimi valori né dalle preferite: è
  sempre l'ora attuale all'apertura, modificabile.
- La fine si calcola dalla data di oggi più le ore del forno; nome del giorno
  con `Intl.DateTimeFormat('it-IT')` oltre dopodomani.
