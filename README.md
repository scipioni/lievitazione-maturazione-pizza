# Lievitazione e maturazione pizza

Calcolatore domestico per impasti da pizza, **tonda napoletana** e **in
teglia**. Dati il peso dell'impasto, l'idratazione, la temperatura ambiente,
le ore in frigo e quelle a temperatura ambiente, indica farina, acqua, sale,
olio e lievito (fresco, secco attivo, istantaneo), e gli orari di staglio e
stesura. Programma fisso: impasto → frigo subito → ambiente → forno.

Web app per smartphone, offline, senza server né raccolta di dati.

## Stato

Specifica pronta per l'implementazione (proposta LCA), **prodotto non ancora
implementato**. Il modello della dose riproduce la tabella De Santis entro
il 12,6%, ma non è ancora validato su impasti reali; la dose della teglia è
provvisoria.

## Come funziona il calcolo

- Le ore di frigo e di ambiente si sommano come tempo equivalente a 20 °C,
  pesate con la curva di velocità del lievito di Gänzle/Craig.
- Dose di lievito = C · t_eq^−1,19, tarata sulla fonte primaria (De Santis).
- Teglia: dose della tonda × 3,6 (provvisorio).
- Fresco : secco attivo : istantaneo ≈ 1 : 0,4 : 0,33.

Dettagli, fonti e decisioni in [`docs/architettura.md`](docs/architettura.md).

## Struttura

| Percorso | Contenuto |
|---|---|
| `docs/architettura.md` | specifica: scopo, principi, modello, decisioni |
| `docs/affinamento/` | stato, backlog, diario e revisioni del metodo Spirale |
| `prototipi/NNN-*/` | prove con codice, misure ed `ESITO.md` |
| `prototipi/008-prova-completa/app/` | prototipo della PWA |
| `prototipi/009-foglio-registrazione/` | foglio per registrare un impasto reale |

## Provare il prototipo

```sh
python3 -m http.server 8000 -d prototipi/008-prova-completa/app
# poi http://localhost:8000
prototipi/008-prova-completa/run.sh     # prova offline sul banco (Node, Chromium)
```

## Metodo

Specifica affinata con [Spirale](https://github.com/scipioni/spirale): una
questione per iterazione, la più rischiosa, chiusa con un prototipo o una
fonte.
