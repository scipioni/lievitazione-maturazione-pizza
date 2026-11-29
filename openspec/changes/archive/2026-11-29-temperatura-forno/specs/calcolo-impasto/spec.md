# Spec Delta

## MODIFIED Requirements

### Requirement: Sequenza oraria
Il calcolo SHALL restituire in ore dall'impasto: ingresso in frigo (0), uscita dal frigo, staglio, stesura (solo teglia), accensione del forno e forno. Staglio all'uscita dal frigo; senza frigo 30 min dopo l'impasto (tonda) o subito (teglia); stesura 1 h prima del forno; accensione 45 min (tonda) o 30 min (teglia) prima del forno, non prima dell'impasto; forno alla fine delle ore di ambiente.

#### Scenario: Tonda con frigo
- **WHEN** tonda, 24 h di frigo e 6 h di ambiente
- **THEN** staglio a 24 h, accensione a 29,25 h e forno a 30 h, senza stesura

#### Scenario: Teglia
- **WHEN** teglia, 24 h di frigo e 5 h di ambiente
- **THEN** staglio a 24 h, stesura a 28 h, accensione a 28,5 h e forno a 29 h

#### Scenario: Tonda senza frigo
- **WHEN** tonda, 0 h di frigo e 8 h di ambiente
- **THEN** staglio a 0,5 h

## ADDED Requirements

### Requirement: Temperatura del forno
Il calcolo SHALL restituire per il forno di casa la temperatura e il modo di cottura del tipo: tonda al massimo (250–300 °C) su pietra o acciaio preriscaldati, 6–8 min; teglia a 250 °C statico, 15–20 min.

#### Scenario: Teglia
- **WHEN** il tipo è teglia
- **THEN** la temperatura indicata è 250 °C e l'evento forno la riporta

#### Scenario: Tonda
- **WHEN** il tipo è tonda
- **THEN** la temperatura indicata è il massimo del forno
