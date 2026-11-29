# Design: temperatura-forno

## Decisioni
- Valori per tipo in `TIPI` (`forno: {gradi, modo, preriscaldo}`), da pratica comune per forno domestico, non verificati con un impasto reale (da confermare con U3):
  - tonda: forno al massimo (250–300 °C), pietra o acciaio sul ripiano alto preriscaldati 45 min, 6–8 min;
  - teglia: 250 °C statico, teglia sul fondo per 5 min poi ripiano basso, 15–20 min, preriscaldo 30 min.
- Testo, non numero impostabile: il forno di casa raramente supera 250–300 °C e la ricetta non dipende dalla temperatura; nessun campo nuovo nel modulo né nelle ricette salvate.
- Accensione a forno − preriscaldo, non prima dell'impasto.
