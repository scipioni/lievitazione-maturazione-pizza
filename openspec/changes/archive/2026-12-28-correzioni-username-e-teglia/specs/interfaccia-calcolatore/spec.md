# Spec Delta

## MODIFIED Requirements

### Requirement: Arrotondamento delle dosi
La pagina SHALL mostrare farina e acqua al grammo, sale e olio al decimo di grammo e il lievito al decimo di grammo, o al centesimo quando la quantità mostrata è sotto 1 g, valutando ogni tipo di lievito per conto suo, con l'avviso della dose piccola quando la quantità mostrata del lievito scelto è sotto 1 g.

#### Scenario: Dose sotto il grammo
- **WHEN** la tonda è di 300 g, idratazione 65%, 24 h di frigo a 4 °C e 6 h a 20 °C
- **THEN** il lievito è mostrato con due decimali (fresco 0,34 g, secco 0,14 g, istantaneo 0,11 g) e compare l'avviso della dose piccola

#### Scenario: Tipi sopra e sotto il grammo
- **WHEN** la stessa tonda è di 1000 g con il lievito fresco scelto
- **THEN** il fresco è 1,1 g, il secco 0,46 g e l'istantaneo 0,38 g, e l'avviso della dose piccola non compare

#### Scenario: Dose molto piccola
- **WHEN** la tonda è di 250 g con 72 h di frigo a 4 °C e 8 h a 26 °C
- **THEN** il fresco è 0,09 g, il secco 0,04 g e l'istantaneo 0,03 g: nessuno è «0,0 g»

#### Scenario: Cambio di lievito
- **WHEN** sulla stessa tonda da 1000 g l'utente sceglie il lievito secco
- **THEN** compare l'avviso della dose piccola, che nomina il lievito secco attivo
