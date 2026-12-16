# Proposal: guida-tempo-reale

## Why

Con I4 l'utente vuole seguire l'impasto dal telefono mentre lo fa: in quale fase è, che cosa fare adesso, perché, e quando comincia il passo dopo (CS8). Oggi la pagina mostra il programma con gli orari, ma non sa che un impasto è cominciato né a che punto è. È la change C17 del piano (`docs/affinamento/stato.md`, sezione «Implementazione»), la terza di I4 dopo C15 (orari al cambio dell'ora) e C16 (puntata nel modello, con l'evento «In frigo»).

## What Changes

- **«Avvia l'impasto adesso»**: fissa l'istante d'inizio e salva nel dispositivo un solo impasto in corso, con gli ingressi del modulo (puntata compresa). Le durate restano quelle del programma: avviato più tardi dell'ora d'impasto del modulo, tutti i passi si spostano del ritardo (D22, P-016).
- **Passi della guida** ricavati dagli eventi del calcolo più le serie di pieghe, senza cambiare il modello (D22, D23): impasto, pieghe, frigo, uscita, staglio, stesura, accensione, forno; azioni allo stesso minuto formano un passo. Istanti assoluti, giusti anche al cambio dell'ora (C15).
- **Fase corrente** evidenziata, con che cosa fare, perché, il passo dopo e il conto alla rovescia; si aggiorna con l'orologio mentre la pagina è aperta, al ritorno sulla pagina, dopo una ricarica, offline e in un altro fuso.
- **«Aggiungi al calendario»**: file .ics con un evento e un allarme per passo, perché con l'app chiusa una PWA non può avvisare senza un server (U19, rischio accettato).
- **«Schermo acceso»** dove il browser lo consente (Wake Lock), richiesto di nuovo al ritorno sulla pagina.
- **«Termina l'impasto»** toglie l'impasto in corso; dopo il forno la guida dice «Finito».
- **Testi** dei passi senza le affermazioni che le fonti non sostengono (Q38, P-017): via «più estensibile» e «alveolatura più regolare»; le pieghe «danno forza all'impasto».
- L'impasto in corso **resta nel dispositivo**: non entra negli ultimi valori, nelle preferite, nelle esportazioni né nella sincronizzazione (D22, D12).
- Service worker con il file nuovo e versione 12 (D7).

Decisioni e principi: D22 (guida), D23 (evento `frigo` e puntata), D21 (gli orari restano dell'interfaccia), D7 (offline), D12 (dati nel browser); P1 (nessun server), P6 (testi solo sostenuti). Voci: Q38 (priorità C) si chiude nel design con i testi nuovi; Q36 (calendario del telefono) resta per C18, Q34 (prova d'uso) per C11. Domande U aperte lasciate dalla change: nessuna. Scelte provvisorie implementate: la regola delle pieghe di §7 come proposta (U20, già in C16) e i passi delle pieghe che ne derivano; nessun avviso con l'app chiusa (U19, rischio accettato).

Condizioni di successo: la change non ne misura nessuna sul prodotto. CS8 si misura con la prova d'uso durante un impasto vero (Q34, C11); la prova di P-016 ripetuta sul prodotto è la change C18.

Riga del piano controllata con lo script della skill spirale (0 errori, 0 avvisi, contatore delle change archiviate a 2): dipende da C15 e C16, archiviate; Q38 è assegnata a questa change; nulla di ciò che usa nasce in C18 o dopo.

## Capabilities

### New Capabilities

- `guida-impasto`: avvio dell'impasto, passi e fase corrente in tempo reale, impasto in corso nel dispositivo, calendario e schermo acceso.

### Modified Capabilities

Nessuna: il calcolo, il programma del modulo e i dati salvati non cambiano.

## Impact

Nuovo modulo `app/guida.js` (passi, stato, conto alla rovescia, file .ics, testi); `app/ui.js` e `app/index.html` (sezione «Guida»); CSS generato; `app/sw.js` (file nuovo nella lista, cache `impasto-v12`); test in `test/`. `app/modello.js`, `app/ricette.js`, il server e il formato D13 non cambiano. Nuova chiave del localStorage `impasto:in-corso`. Nessuna dipendenza nuova.
