# P-007 — PWA statica che funziona offline

- **Data**: 2026-11-28
- **Tipo**: prototipo
- **Voce di backlog / sezione della specifica**: Q11 / §3 (P1)

## Domanda

Una pagina statica con service worker, senza backend, calcola il piano anche
senza rete dopo la prima visita?

## Ipotesi e criterio di successo

- Ipotesi: un file HTML con il modello in JavaScript, un service worker
  cache-first e un manifest bastano.
- Confermata se, in Chromium headless pilotato da Playwright: (1) dopo una
  prima visita in rete, con la rete disattivata, il ricaricamento mostra il
  modulo e il calcolo dà la stessa dose di prima; (2) nessuna richiesta
  verso host diversi dal server statico; (3) peso totale dei file < 100 KB;
  (4) il manifest risulta valido per l'installazione (Chrome lo legge senza
  errori, con nome, icona, start_url, display standalone).
- Smentita se: dopo al più 3 approcci il ricaricamento offline fallisce.
- Parziale: (1) riesce ma manca un altro punto.

## Prototipo

Esecuzione: `./run.sh`

Ambiente: Node 24, playwright-core (versione in `package.json`), Chromium di
sistema `/usr/bin/chromium`, server statico `python3 -m http.server`.

## Risultati

Primo approccio (`test.mjs`, contesto incognito di Playwright; aggiunto dopo
la verifica indipendente il controllo che la pagina sia servita dal service
worker) e secondo (`install.mjs`, profilo persistente, solo per
l'installabilità):

```
pagina controllata dal service worker: true
dose online: 0.192
dose offline: 0.192 (uguale)
offline, frigo 48 h: 0.139
manifest errori: [] url: manifest.webmanifest
errori di installabilità: {"installabilityErrors":[{"errorId":"in-incognito","errorArguments":[]}]}
host contattati: localhost:8765
peso totale app/: 2302 byte
errori di installabilità (profilo persistente): {"installabilityErrors":[]}
```

## Verdetto

`confermata` per Chromium — la pagina, controllata dal service worker,
ricarica e calcola senza rete con la stessa dose; nessun host esterno; 2,3 KB;
manifest senza errori e nessun errore di installabilità fuori
dall'incognito. Non provato su un telefono vero né su iOS Safari.

## Verifica indipendente

- Revisore: sottoagente `general-purpose`, Claude Sonnet 5.5; ha ricevuto
  ESITO fino a «Risultati», codice e output, non il verdetto.
- Verdetto del revisore: `confermata` solo per Chromium desktop — concorde.
- Difetti segnalati e come sono stati risolti:
  - non si dimostrava che fosse il service worker a servire la pagina:
    aggiunto il controllo su `navigator.serviceWorker.controller` (true).
  - `page.on('request')` non vede le richieste del service worker; il codice
    non ha riferimenti esterni. Annotato.
  - manca l'avvio a freddo offline (browser chiuso, riapertura dall'icona) e
    il ciclo di aggiornamento della cache (nome fisso, nessuna pulizia):
    annotati per l'implementazione (§3).
  - iOS Safari: serve `apple-touch-icon` PNG, installazione manuale, bug
    storici dei service worker in modalità standalone: nuova voce Q17.

## Impatto sulla specifica

- §3: PWA statica offline **[verificato: P-007]** su Chromium; note per
  l'implementazione (aggiornamento della cache, icona PNG per iOS).
- §10: D7 interfaccia come PWA statica con service worker cache-first.

## Nuove questioni

- Q17: prova su telefono vero (Android e iOS), avvio a freddo offline.
