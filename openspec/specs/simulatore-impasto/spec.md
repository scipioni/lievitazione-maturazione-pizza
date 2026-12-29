# simulatore-impasto Specification

## Purpose

Simulare la lievitazione dell'impasto, tondo o in teglia, a partire dai grammi di lievito pesati davvero: quando sarà pronto, quanto sarà cresciuto a un'ora scelta e quanto sarà freddo al cuore, dichiarando i limiti della stima.

## Requirements

### Requirement: Sezione del simulatore
La pagina SHALL avere una sezione «Simulatore dell'impasto» che segue il piano a ogni modifica, per la tonda e per la teglia. Con ingressi non validi la sezione SHALL sparire insieme al piano.

#### Scenario: Tonda
- **WHEN** il piano è di una tonda
- **THEN** la sezione mostra i grammi, l'ora di «pronto», il volume, il cuore e le note

#### Scenario: Teglia
- **WHEN** l'utente passa alla teglia
- **THEN** la sezione mostra i grammi della teglia, l'ora in cui è pronta per il forno, il volume, il cuore allo staglio e alla stesura e la nota che la stima è più incerta

#### Scenario: Ingressi non validi
- **WHEN** l'ora del forno viene prima dell'impasto
- **THEN** la sezione non si vede; torna quando il piano torna valido

### Requirement: Grammi pesati
Il simulatore SHALL proporre gli stessi grammi che il piano mostra per il lievito scelto e lasciarli modificare, con la virgola o il punto. I grammi scritti restano finché cambiano solo i W delle farine; ogni altra modifica degli ingressi rimette quelli proposti.

#### Scenario: Grammi proposti
- **WHEN** la tonda è di 250 g con 72 h di frigo a 4 °C, 8 h a 20 °C e lievito secco
- **THEN** il campo propone 0,05, come il piano

#### Scenario: W di una farina
- **WHEN** l'utente ha scritto 2,2 g e poi scrive il W di una farina
- **THEN** il campo resta a 2,2 g

#### Scenario: Altra dose
- **WHEN** l'utente ha scritto 2,2 g e poi cambia la quantità di impasto o il tipo di lievito
- **THEN** il campo torna ai grammi proposti per la dose nuova

#### Scenario: Grammi illeggibili
- **WHEN** il campo è vuoto, zero, negativo o non è un numero (per esempio «2abc»)
- **THEN** la sezione chiede quanti grammi si pesano e non mostra ora né volume

### Requirement: Ora di «pronto»
Per la tonda il simulatore SHALL mostrare l'ora in cui l'impasto raddoppia il volume di fine impasto con i grammi scritti, con la fascia di incertezza (dal 79% al 121% del tempo equivalente al raddoppio). Il conto SHALL usare le temperature del piano, la puntata a temperatura ambiente e, dopo l'ora del forno, la temperatura ambiente.

#### Scenario: Grammi proposti
- **WHEN** tonda di 1000 g al 65%, impasto alle 18:07, 24 h di frigo a 4 °C e 6 h a 20 °C, 1,1 g di fresco
- **THEN** l'impasto è pronto alle 00:24 di due giorni dopo, tra le 22:30 e le 02:17

#### Scenario: Doppio del lievito
- **WHEN** nello stesso programma l'utente scrive 2,2 g
- **THEN** l'impasto è pronto alle 20:25 del giorno dopo

#### Scenario: Cambio dell'ora
- **WHEN** tra l'impasto e il forno passa il cambio dell'ora
- **THEN** le ore mostrate sono istanti reali, coerenti con quelle del piano

### Requirement: Ora di «pronto» della teglia
Per la teglia il simulatore SHALL mostrare l'ora in cui l'impasto è pronto per il forno secondo la dose del piano (fattore 3,6 sulla tonda), senza chiamarla raddoppio, con la fascia che si ottiene con i fattori 2,1 e 5,7 delle ricette pubblicate.

#### Scenario: Grammi esatti
- **WHEN** i grammi sono quelli del calcolo, senza arrotondamento
- **THEN** l'ora coincide con quella del forno

#### Scenario: Doppio del lievito
- **WHEN** l'utente raddoppia i grammi
- **THEN** l'ora viene prima del forno e la pagina dice che i grammi sono cambiati

### Requirement: Spiegazione dello scarto
Se l'ora di «pronto», al minuto, dista più di 15 min da quella del forno, il simulatore SHALL dire di quanto, se prima o dopo, e perché: l'arrotondamento, con i grammi proposti; i grammi cambiati, con grammi diversi. Entro 15 min non SHALL mostrare spiegazioni.

#### Scenario: Arrotondamento
- **WHEN** tonda di 300 g, 72 h di frigo a 4 °C e 8 h a 20 °C, con i 0,05 g di istantaneo proposti
- **THEN** la pagina dice che è pronta 1 h 10 min dopo il forno per l'arrotondamento dei grammi

#### Scenario: Grammi cambiati
- **WHEN** tonda di 1000 g con 24 h di frigo e 6 h a 20 °C, e l'utente dimezza 1,1 g di fresco
- **THEN** la pagina dice che è pronta 7 h 24 min dopo il forno perché i grammi sono cambiati

#### Scenario: Vicino al forno
- **WHEN** l'ora di «pronto» dista 3 min dal forno
- **THEN** nessuna spiegazione compare

### Requirement: Volume a un'ora scelta
Il simulatore SHALL mostrare il volume all'ora scelta con un cursore, dall'impasto a dopo l'ora di «pronto» (al massimo 72 h dopo il forno), come fascia rispetto alla fine dell'impasto. Oltre il doppio SHALL dire «più del doppio», mai un numero. Il cursore parte dall'ora del forno; cambiare i grammi non SHALL spostare l'ora scelta.

#### Scenario: Prima del doppio
- **WHEN** nel programma di 1000 g con 1,1 g di fresco il cursore è all'uscita dal frigo
- **THEN** il volume è da 1,11× a 1,32×

#### Scenario: A cavallo del doppio
- **WHEN** il cursore è all'ora del forno
- **THEN** il volume è «da 1,70× a più del doppio»

#### Scenario: Grammi cambiati con il cursore spostato
- **WHEN** il cursore è all'uscita dal frigo e l'utente scrive 2,2 g
- **THEN** il cursore resta a quell'ora e il volume diventa da 1,28× a 1,64×

### Requirement: Volume della teglia
Per la teglia il volume SHALL riferirsi alla massa da fine impasto fino allo staglio, e ai panetti dallo staglio in poi, ripartendo da 1×; la pagina SHALL dire quale dei due mostra e che il gas tolto dalla stesura non è contato.

#### Scenario: Allo staglio
- **WHEN** il cursore passa dallo staglio
- **THEN** il volume riparte da 1× e il testo passa da «Massa intera» a «Panetti»

### Requirement: Temperatura al cuore
Il simulatore SHALL mostrare la temperatura stimata al cuore dell'impasto, come fascia, allo staglio e al forno (per la teglia alla stesura), dicendo che non cambia l'ora di «pronto».

#### Scenario: Impasto grande con poco frigo
- **WHEN** tonda di 3000 g, 6 h di frigo a 4 °C e 4 h a 20 °C
- **THEN** la fascia allo staglio è più calda del frigo e quella al forno più fredda dell'ambiente

#### Scenario: Grammi cambiati
- **WHEN** l'utente cambia i grammi di lievito
- **THEN** le temperature al cuore restano le stesse

### Requirement: Limiti dichiarati
Il simulatore SHALL dire sempre che non è tarato su impasti reali e che una farina più debole del W consigliato può cedere prima, e quando il programma è oltre la scala delle farine. SHALL avvisare fuori dal campo del modello: lievito pesato sotto 0,03% o sopra 0,4% della farina in fresco equivalente, ambiente sotto 18 o sopra 26 °C; per la teglia i limiti del lievito sono 3,6 volte tanto. Per la teglia SHALL dire sempre che la stima è più incerta e perché.

#### Scenario: Dose fuori campo
- **WHEN** su 1000 g di impasto al 65% l'utente scrive 2,39 g di fresco
- **THEN** compare l'avviso fuori campo; con 2,38 g non compare

#### Scenario: Ambiente caldo
- **WHEN** la temperatura ambiente è 27 °C
- **THEN** compare l'avviso fuori campo; a 26 °C non compare

#### Scenario: Tenuta
- **WHEN** il piano consiglia W 300–350
- **THEN** il simulatore riporta lo stesso intervallo e l'avviso a parole, senza un'ora di cedimento

### Requirement: Nessun effetto su piano e dati
Usare il simulatore non SHALL cambiare dosi, orari, guida, ricette o ultimi valori, né scrivere, esportare o inviare dati. SHALL funzionare anche senza rete dopo la prima visita.

#### Scenario: Piano e dati invariati
- **WHEN** l'utente cambia i grammi e muove il cursore
- **THEN** il piano e i dati salvati nel browser sono identici a prima, e una ricetta salvata dopo ha i grammi del piano

#### Scenario: Senza rete
- **WHEN** l'utente ricarica la pagina senza rete, con la stessa ora d'impasto e i grammi proposti
- **THEN** il simulatore mostra gli stessi valori che con la rete
