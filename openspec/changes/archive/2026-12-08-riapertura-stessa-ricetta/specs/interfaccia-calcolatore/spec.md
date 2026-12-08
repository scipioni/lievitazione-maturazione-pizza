## MODIFIED Requirements

### Requirement: Valori predefiniti
Alla prima apertura il modulo SHALL proporre tonda, 1000 g, 65%, 4 °C in frigo, 20 °C di ambiente, 6 h di ambiente e il forno alle 20:00 del primo giorno che lascia almeno 18 h dall'impasto; un pulsante SHALL ripristinare questi valori. Alle aperture successive SHALL tornare gli ultimi valori, ore di frigo e di ambiente comprese, con l'impasto all'ora attuale e il forno spostato delle stesse ore.

#### Scenario: Prima apertura
- **WHEN** la pagina è aperta martedì alle 10:00 in un browser senza valori salvati
- **THEN** il forno è mercoledì alle 20:00, con 28 h di frigo e 6 h di ambiente

#### Scenario: Ripristino
- **WHEN** l'utente ha cambiato i valori e tocca «Valori predefiniti»
- **THEN** il modulo torna ai valori predefiniti e il piano si aggiorna

#### Scenario: Riapertura
- **WHEN** l'ultima volta l'utente ha lasciato 30 h di frigo e 7 h di ambiente e riapre la pagina martedì alle 15:20
- **THEN** le ore sono ancora 30 e 7, lievito e W sono gli stessi, il forno è giovedì alle 04:20 e l'uscita dal frigo domani alle 21:20
