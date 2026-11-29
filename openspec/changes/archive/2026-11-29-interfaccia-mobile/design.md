# Design: interfaccia-mobile

## Decisioni

- **Tailwind 4 con la CLI** (`@tailwindcss/cli` 4.3.5, D11): sorgente
  `app/stile.src.css` con `@import "tailwindcss"` e un tema minimo
  (colori pomodoro, farina, basilico); `app/stile.css` è generato da
  `npm run build`, ignorato da git e generato anche nella GitHub Action (C3).
- **Nessun framework JS**: `app/ui.js` modulo ES che importa `calcola` da
  `modello.js` (C1) e aggiorna il DOM; template come stringhe con testo
  sempre passato da una funzione di escape (i nomi delle preferite sono
  input dell'utente).
- **Storage**: chiavi `impasto:ultimi` (oggetto ingressi) e
  `impasto:preferite` (array `{nome, ingressi, salvata}`); accesso in
  `try/catch`, con ripiego in memoria.
- **Orari**: ora di inizio facoltativa (`<input type="time">`); eventi in ore
  decimali da C1, convertiti a «hh:mm» con l'indicazione «+1 g», «+2 g».
- **Arrotondamento** (Q9): farina e acqua al grammo, il resto al decimo.
- **Test**: `test/interfaccia.test.mjs` con `node:test`, un server statico
  in Node e Chromium di sistema via `playwright-core` (versione fissata).
  La prova offline e la PWA restano a C3.
