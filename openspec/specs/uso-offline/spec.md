# uso-offline Specification

## Purpose

Far funzionare il calcolatore senza rete dopo la prima visita, installabile
sulla schermata home, aggiornandosi da solo quando c'è una nuova versione.

## Requirements

### Requirement: Funzionamento offline
Dopo la prima visita con la rete, la pagina SHALL caricarsi e calcolare anche senza rete, con gli stessi risultati.

#### Scenario: Ricarica senza rete
- **WHEN** l'utente ha visitato la pagina una volta e poi la ricarica senza rete
- **THEN** la pagina si apre con lo stile e la dose è uguale a quella con la rete

#### Scenario: Banco offline
- **WHEN** senza rete si inseriscono le 21 righe De Santis e le 3 ricette di teglia del banco
- **THEN** le dosi rispettano le tolleranze di §0 (±25% De Santis; 0,5–1,0% teglia)

### Requirement: Nessun host esterno
La pagina MUST caricare solo file della propria origine.

#### Scenario: Richieste
- **WHEN** la pagina si carica
- **THEN** tutte le richieste vanno alla stessa origine

### Requirement: Installabile
La pagina SHALL avere un manifest valido con nome, icone PNG 192 e 512 px, start_url e display standalone, e un'icona per iOS da 180 px.

#### Scenario: Controllo di installabilità
- **WHEN** Chromium valuta la pagina fuori dall'incognito
- **THEN** non riporta errori di installabilità

### Requirement: Aggiornamento
Quando è pubblicata una nuova versione, l'app SHALL usarla alla prima apertura con la rete e SHALL eliminare le cache delle versioni precedenti; senza rete, o se la rete non risponde entro 4 s, SHALL usare la copia locale.

#### Scenario: Nuova versione
- **WHEN** un file cambia sul server e l'utente apre la pagina con la rete
- **THEN** la pagina mostra subito il file nuovo
