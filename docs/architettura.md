# Lievitazione e maturazione pizza — Specifica di architettura

> Stato: **bozza 3**, 2026-11-28. Nulla è ancora implementato. I punti marcati
> **[da verificare]** sono ipotesi tecniche non ancora provate; le evidenze
> sono in `prototipi/`. Scopo e ingressi vengono dall'utente; principi,
> condizioni di successo e fuori ambito sono una **proposta da confermare**
> (traguardo LCO).

## 0. Scopo

Un calcolatore per chi fa la pizza in casa. Dati quanto impasto si vuole e
come lo si vuole far lievitare, dice **quanta farina, acqua, sale, olio e
lievito** usare (lievito di birra fresco in panetto, secco attivo,
istantaneo) e **a che ora** fare staglio e, per la teglia, stesura.

Il programma è sempre lo stesso: **impasto → frigo subito → temperatura
ambiente → forno**. L'utente sceglie quante ore in frigo (maturazione) e
quante a temperatura ambiente (lievitazione).

Due tipi di pizza, con regole diverse:

- **tonda, alla napoletana**, in forno: staglio in panielli;
- **in teglia**: staglio e stesura in teglia.

**Condizioni di successo** (proposta):

- la dose di lievito calcolata sta entro **±25%** dai valori delle tabelle e
  ricette di riferimento del banco di prova, per frigo da 0 a 72 ore e
  ambiente da 2 a 24 ore [soglia confermata dall'utente, 2026-11-28];
- il piano si ottiene in meno di un minuto dal telefono, senza rete e senza
  registrarsi;
- gli orari di staglio e stesura indicati corrispondono a quelli delle
  ricette di riferimento dello stesso tipo, entro un'ora;
- almeno un impasto reale per tipo, fatto seguendo il piano, è pronto
  entro un'ora dall'ora prevista.

## 1. Principi

| # | Principio | Conseguenza |
|---|---|---|
| P1 | Funziona offline, senza account né server | tutto il calcolo nel browser o sul dispositivo; nessun backend |
| P2 | Nessun dato raccolto | nessuna telemetria; le impostazioni restano sul dispositivo |
| P3 | Modello trasparente e con fonti | ogni coefficiente cita la fonte o il prototipo che lo stima; il piano mostra le ipotesi usate |
| P4 | Pochi ingressi | solo quelli di §4; tutto il resto ha un valore predefinito per tipo di pizza |
| P5 | Unità metriche, in italiano | grammi, °C, ore; percentuali sul peso della farina |
| P6 | Onesto sull'incertezza | fuori dall'intervallo coperto dal banco (temperature estreme, tempi lunghissimi) lo dice invece di dare un numero preciso |

## 2. Glossario

- **Percentuali del panettiere**: ogni ingrediente in % sul peso della farina.
- **Idratazione**: acqua / farina.
- **Maturazione**: qui, la fase in frigo subito dopo l'impasto.
- **Lievitazione**: qui, la fase a temperatura ambiente dopo il frigo.
- **Staglio**: divisione dell'impasto in panielli (tonda) o in porzioni per
  teglia.
- **Stesura**: distensione della porzione nella teglia unta, seguita da
  un'ultima lievitazione in teglia.
- **Tempo equivalente**: durata di una fase riportata a una temperatura di
  riferimento, per sommare frigo e ambiente.

## 3. Architettura generale

- **Modello di calcolo**: una libreria pura, senza dipendenze, che da
  ingressi di §4 restituisce dosi e orari.
- **Interfaccia**: applicazione web statica installabile come PWA, che
  funziona offline **[da verificare]**; un unico bundle senza backend (P1).
- **Archivio locale**: ultimi valori inseriti nel browser (localStorage)
  **[da verificare]**.

## 4. Ingressi e uscite

Ingressi (dall'utente):

| Ingresso | Unità | Note |
|---|---|---|
| Quantità di impasto | g | peso totale dell'impasto (scelta dell'utente) |
| Idratazione | % sulla farina | predefinita per tipo |
| Temperatura ambiente | °C | |
| Ore in frigo | h | subito dopo l'impasto; 0 ammesso |
| Temperatura frigo | °C | predefinita 4, impostabile |
| Ore a temperatura ambiente | h | dopo il frigo, fino al forno |
| Tipo di pizza | tonda napoletana / teglia | |
| Tipo di lievito | fresco, secco attivo, istantaneo | o tutti e tre in uscita |

Uscite: farina, acqua, sale, olio, lievito in grammi (lievito con
l'arrotondamento che si pesa in casa, con equivalenze tra i tipi), e una
sequenza oraria: impasto, frigo, uscita dal frigo, staglio, stesura (solo
teglia), forno. Se l'utente indica l'ora di inizio, orari assoluti;
altrimenti relativi all'impasto.

Ricavati dalle percentuali: farina = impasto / (1 + idratazione + sale +
olio + lievito), poi ogni ingrediente come % della farina.

## 5. Valori predefiniti per tipo

| Parametro | Tonda napoletana | Teglia |
|---|---|---|
| Sale (% farina) | 2,5–3 **[da verificare]** | 2–2,5 **[da verificare]** |
| Olio (% farina) | 0 **[da verificare]** | 2–3 **[da verificare]** |
| Idratazione predefinita | 60–65% **[da verificare]** | 70–80% **[da verificare]** |
| Staglio | regola in §7 | regola in §7 |
| Stesura | — | regola in §7 |

## 6. Modello di lievitazione

- La velocità di lievitazione dipende dalla temperatura con una legge di
  tipo Q10 o Arrhenius; frigo e ambiente si sommano come tempo equivalente
  a una temperatura di riferimento **[da verificare]**.
- A temperatura fissa, dose di lievito e tempo sono legati da una legge di
  potenza (dose × tempo^k ≈ costante) **[da verificare]**; `k` e la costante
  si stimano dalle tabelle pubblicate.
- La temperatura del frigo è un ingresso (predefinita 4 °C); conta anche il
  tempo che l'impasto impiega a raffreddarsi entrando e a scaldarsi uscendo
  **[da verificare]**.
- Sale, idratazione e olio correggono la velocità con fattori
  moltiplicativi **[da verificare]**; se l'effetto sul banco è sotto la
  tolleranza, si tolgono.
- Conversioni tra lieviti: fresco : secco attivo : istantaneo
  ≈ 1 : 0,4 : 0,33 **[da verificare]**.

## 7. Orari di staglio e stesura

- **Tonda**: staglio dopo l'uscita dal frigo, quando l'impasto è tornato
  lavorabile, lasciando ai panielli un appretto di durata minima prima del
  forno **[da verificare]**.
- **Teglia**: staglio all'uscita dal frigo o poco dopo; stesura in teglia a
  un tempo fisso prima del forno, con l'ultima lievitazione in teglia
  **[da verificare]**.
- Se le ore a temperatura ambiente sono troppo poche per staglio e appretto,
  il piano lo segnala e propone il minimo.

## 8. Interfaccia

- Una pagina: modulo in alto, piano sotto, aggiornato a ogni modifica.

## 9. (da definire)

## 10. Registro delle decisioni

| # | Decisione | Perché |
|---|---|---|
| D1 | Nessun backend | P1, P2 |
| D2 | Programma fisso: impasto → frigo → ambiente → forno | scelta dell'utente, 2026-11-28 |
| D3 | Quantità di impasto come totale in grammi; temperatura frigo impostabile, predefinita 4 °C | scelta dell'utente, 2026-11-28 |

## 11. Questioni aperte

- Quali tabelle e ricette pubblicate formano il banco di riferimento, per
  ciascun tipo, e quanto concordano tra loro?
- Il modello a tempo equivalente regge i frigo lunghi (24–72 h)?
- Quanto pesano la temperatura dell'impasto all'ingresso in frigo e il
  tempo di raffreddamento?
- Regole di staglio e stesura: da quali fonti, e dipendono dalle ore di
  frigo?
- La forza della farina (W) serve come ingresso o basta un avviso sui
  programmi lunghi?
- PWA statica o app nativa? (ipotesi: PWA)

## 12. Fuori ambito (per ora)

- Lievito madre, biga, poolish.
- Programmi diversi da impasto → frigo → ambiente (per esempio ambiente
  prima del frigo, più fasi).
- Calcolo al contrario (dalla dose di lievito ai tempi).
- Sensori, camere di lievitazione, integrazioni domotiche.
- Uso professionale, account, sincronizzazione, condivisione.
- Altri prodotti da forno (pane, dolci).
