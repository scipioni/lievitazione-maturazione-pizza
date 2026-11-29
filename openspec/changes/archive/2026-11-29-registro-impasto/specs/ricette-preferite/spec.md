# Spec Delta

## MODIFIED Requirements

### Requirement: Salvare una preferita
L'utente SHALL poter salvare gli ingressi correnti come ricetta preferita con un nome; la ricetta ricorda il tipo di lievito scelto e le quantità in grammi calcolate al salvataggio; un nome già usato sostituisce ingressi e quantità e conserva le osservazioni.

#### Scenario: Nuova preferita
- **WHEN** l'utente salva la ricetta come «Sabato teglia»
- **THEN** «Sabato teglia» compare nell'elenco delle preferite e resta dopo un ricaricamento

#### Scenario: Lievito ricordato
- **WHEN** l'utente sceglie il lievito secco attivo e salva
- **THEN** la ricetta riporta il secco attivo e i suoi grammi

#### Scenario: Risalvataggio con osservazioni
- **WHEN** una ricetta con due osservazioni viene risalvata con lo stesso nome e ore diverse
- **THEN** la ricetta ha le ore nuove e ancora le due osservazioni
