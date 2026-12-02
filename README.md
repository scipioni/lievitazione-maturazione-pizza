# Lievitazione e maturazione pizza

Calcolatore domestico per impasti da pizza, **tonda napoletana** e **in
teglia**. Dati il peso dell'impasto, l'idratazione, la temperatura ambiente,
le ore in frigo e quelle a temperatura ambiente, indica farina, acqua, sale,
olio e lievito (fresco, secco attivo, istantaneo), gli orari di staglio e
stesura, la temperatura del forno e quando accenderlo. Programma fisso: impasto → frigo subito → ambiente → forno.

Web app per smartphone, offline, senza server né raccolta di dati.

## Stato

**Online: https://impasto-pizza.pages.dev** — si installa sulla schermata
home e funziona offline. Le ricette si salvano con lievito e quantità; per
ogni impasto fatto si registra un'osservazione (voto, esito, lievito usato,
anticipo o ritardo) e la sezione **Analisi** mostra le ricette migliori e di
quanto il calcolo sbaglia la dose. Dati solo nel browser, esportabili in
JSON (reimportabile) e CSV. Chi vuole accede con **Telegram** e ritrova ricette
e osservazioni sugli altri dispositivi (Cloudflare Pages Functions + D1);
senza accesso nulla lascia il browser.

Il modello della dose riproduce la tabella De Santis entro il 12,6%, ma non
è ancora validato su impasti reali; la dose della teglia è provvisoria.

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
| `app/` | la web app: `modello.js` (calcolo), `ricette.js` (ricette, osservazioni, analisi, scambio), `unione.js` (identità e cancellazioni), `sincronia.js` (sincronizzazione), `ui.js`, `index.html`, `sw.js` |
| `server/`, `functions/`, `migrations/` | account facoltativo: accesso con Telegram, sincronizzazione, schema D1 (`wrangler.toml`) |
| `test/` | test del modello, delle ricette, dell'interfaccia, offline, della sincronizzazione e dell'account (wrangler) |
| `openspec/` | specifiche di comportamento e change archiviate |
| `docs/architettura.md` | specifica: scopo, principi, modello, decisioni |
| `docs/affinamento/` | stato, backlog, diario e revisioni del metodo Spirale |
| `docs/schemi/` | tavola A3: come Spirale ha guidato la progettazione |
| `prototipi/NNN-*/` | prove con codice, misure ed `ESITO.md` |
| `prototipi/009-foglio-registrazione/` | foglio per registrare un impasto reale |

## Sviluppo

```sh
npm ci
npm run build          # CSS con Tailwind
npm test               # tutti i test (Chromium di sistema, wrangler per l'account)
npx serve app          # solo l'app statica, senza account
npx wrangler pages dev # app con le Functions (serve .dev.vars con TG_CLIENT_SECRET)
```

Ogni push su `main` esegue i test e pubblica `app/` su Cloudflare Pages.

## Metodo

Specifica affinata con [Spirale](https://github.com/scipioni/spirale): una
questione per iterazione, la più rischiosa, chiusa con un prototipo o una
fonte. La tavola A3
[`docs/schemi/impasto-pizza-spirale-A3.pdf`](docs/schemi/impasto-pizza-spirale-A3.pdf)
mostra quale prova e quale decisione stanno dietro ogni parte dell'app; si
rigenera con `docs/schemi/schemi.sh` (servono `python3`, `chromium` e
`pdfinfo`).
