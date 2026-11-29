# Spec Delta

## MODIFIED Requirements

### Requirement: Aggiornamento
Quando è pubblicata una nuova versione, l'app SHALL usarla alla prima apertura con la rete e SHALL eliminare le cache delle versioni precedenti; senza rete, o se la rete non risponde entro 4 s, SHALL usare la copia locale.

#### Scenario: Nuova versione
- **WHEN** un file cambia sul server e l'utente apre la pagina con la rete
- **THEN** la pagina mostra subito il file nuovo
