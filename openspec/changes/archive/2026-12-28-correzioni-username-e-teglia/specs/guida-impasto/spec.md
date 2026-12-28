# Spec Delta

## ADDED Requirements

### Requirement: Testi secondo il tipo di impasto
I testi della guida e del calendario SHALL seguire il tipo dell'impasto in corso: per la teglia lo staglio parla di panetti e l'accensione dice di scaldare il forno vuoto, senza la teglia.

#### Scenario: Accensione con la teglia già stesa
- **WHEN** una teglia con 48 h di frigo e 2 h di ambiente arriva al passo dell'accensione, mezz'ora dopo la stesura
- **THEN** la guida dice di accendere il forno vuoto e che la teglia con l'impasto entra solo quando è caldo, e non parla di pietra

#### Scenario: Staglio della teglia
- **WHEN** la stessa teglia arriva allo staglio
- **THEN** la guida e l'evento del calendario parlano di panetti, non di panielli

#### Scenario: Testi della tonda
- **WHEN** l'impasto è una tonda
- **THEN** lo staglio parla di panielli e l'accensione dice di scaldare la pietra o la teglia nel forno
