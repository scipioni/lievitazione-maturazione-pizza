# Design: grammi-lievito-e-testi

## Context

Vedi proposal.md, «Why». `calcola` restituisce già i grammi non arrotondati dei tre tipi e la ricetta li salva a 0,01 g (`quantita()` in `app/ricette.js`): l'arrotondamento a 0,1 g sta solo in `app/ui.js`, ripetuto in sei punti (piano, dettaglio della ricetta, elenco, classifica, osservazione, valore proposto in «Lievito usato»). La regola nuova è quella provata in P-021 e fissata in D27.

## Goals / Non-Goals

**Goals:** una sola regola per i grammi, che C20 riuserà; nessuna percentuale d'errore per la teglia; testi veri.

**Non-Goals:**
- il simulatore (C20) e la prova sul prodotto (C21);
- dose, orari e formato dei dati;
- l'avviso `dose-piccola`, che resta legato a meno di 1 g di fresco: con 1,1 g di fresco il secco (0,46 g) vorrebbe comunque la bilancia da 0,01 g, ma l'avviso non lo dice;
- le ore «pronta» già registrate, che restano com'erano.

## Decisions

- **Regola in `app/modello.js`**: `grammiDaPesare(g)` dà il numero da pesare (0,01 g sotto 1 g, altrimenti 0,1 g) partendo dal valore non arrotondato, in un solo passo come in P-021; la pagina ne ricava il testo, con due decimali se il numero è sotto 1, altrimenti uno (0,996 diventa «1,0 g»). Sta nel modello perché C20 e l'esaminatore di C21 hanno bisogno del numero, non del testo. Alternativa scartata: cambiare `quantita()`, che modificherebbe i dati salvati e sincronizzati.
- **Osservazione**: i grammi registrati si mostrano come sono, da uno a due decimali, senza passare dalla regola: 1,25 g pesati restano 1,25 g.
- **«Lievito usato»**: `step="0.01"`; valore e `data-predefinito` vengono dalla stessa funzione, così il campo non toccato continua a valere la quantità della ricetta.
- **Teglia senza percentuale**: `erroreStimato` restituisce `null` se il tipo è teglia. È il solo punto da cui passano osservazione, classifica e CSV, e la correzione vale anche per le osservazioni già registrate. Alternativa scartata: nasconderla solo nella pagina, che lascerebbe nel CSV un numero che D28 dice di non usare. La formula resta una sola: quando ci sarà una misura (Q49) basta togliere la condizione.
- **Frase del frigo**: dipende dal programma calcolato (evento `frigo` presente, ore di frigo), non dalla casella: una puntata non valida ricade da sola nel caso «subito».
- **Testi** (costanti, confrontate per intero nei test):
  - aiuto, tonda: «Pronta = impasto al doppio del volume di fine impasto, frigo compreso.»
  - aiuto, teglia: «Pronta = panetti pronti da stendere, secondo te. Se li hai visti raddoppiare, scrivi l'ora nelle note.»
  - osservazione su teglia con «Pronta» indicata, anche in orario: «Per la teglia la dose non si corregge da quest'ora.»
  - frigo, subito: «L'impasto va in frigo subito dopo l'impastamento, poi a temperatura ambiente fino al forno.» (quella di oggi)
  - frigo, puntata: «L'impasto va in frigo dopo la puntata, poi a temperatura ambiente fino al forno.»
  - niente frigo: «L'impasto resta a temperatura ambiente fino al forno.»
  - nota sotto la classifica (`app/index.html:204`): la seconda frase diventa «"Dose", solo per la tonda, è la stima di quanto il calcolo era sopra o sotto il lievito giusto, dalle ore di anticipo o ritardo.», con le virgolette «» di oggi attorno a Dose.
- **Versione 13** in `app/sw.js` e `app/ui.js`, altrimenti chi ha la pagina installata resta con la versione in cache.
- Nessuna nuova D: applica D27 e D28. C20 dipende da `grammiDaPesare`.

## Criterio di accettazione

Scritto prima del codice e rivisto da un sottoagente nuovo (Opus 5.6, 14 difetti, tutti corretti qui o nelle specifiche: fra gli altri «in orario 0%» vero solo per il fresco, un controllo che passava anche con `null`, testi confrontati solo per differenza, soglia di 1 g non provata). I test nuovi si eseguono prima sul codice com'era: le verifiche segnate (F) devono fallire, le altre passare prima e dopo. I valori attesi sono costanti scritte nei test. La funzione nuova si importa dentro il suo test (`import()`), così la sua assenza non fa fallire il resto del file.

Casi, con frigo a 4 °C, idratazione 65% (teglia 80%):

| Caso | Ingressi | Fresco / secco / istantaneo |
|---|---|---|
| A | tonda 300 g, 24 h + 6 h a 20 °C | 0,34 / 0,14 / 0,11 |
| B | tonda 1000 g, 24 h + 6 h a 20 °C | 1,1 / 0,46 / 0,38 |
| C | tonda 250 g, 72 h + 8 h a 26 °C | 0,09 / 0,04 / 0,03 |
| D | teglia 1000 g, 24 h + 5 h a 20 °C | 4,3 / 1,7 / 1,4 |
| E | come B, 873 g (fresco 0,9968) | fresco 1,0 |

1. (F) **Regola**: 0,0294 → 0,03; 0,994 → 0,99; 0,996 → 1; 1,0484 → 1; 1,06 → 1,1; 4,291 → 4,3.
2. **Piano**: i testi sono uguali per intero alla tabella («0,34 g»). (F) per A, C e per secco e istantaneo di B; D, E e il fresco di B passano già oggi.
3. (F) **Ricetta**: caso A salvato con il secco: elenco, dettaglio e classifica (dopo un voto) contengono «0,14 g»; il campo propone «0.14». Lo stesso con una ricetta scritta nel localStorage nel formato della versione 12.
4. (F) **Centesimi**: su quella ricetta 0,17 si registra con il clic sul pulsante (validazione del browser attiva) e si rilegge nel localStorage e nel testo dopo un ricaricamento; 1,25 si mostra «1,25 g».
5. **Campo non toccato**: caso B, fresco, in orario: grammi nulli nell'osservazione, errore di tipo numero e entro ±0,5%.
6. **Teglia**: caso D con voto e due osservazioni, 2 h prima e in orario, scritte nel localStorage come dalla versione 12. (F) entrambe hanno la frase della teglia e nessun «%»; (F) nessun «Dose:» in classifica, errore medio nullo; (F) `errore_dose_modello_pct`, letto per nome di colonna, vuoto. Restano «pronta 2 h prima», −2 nello scarto e l'intestazione del CSV.
7. **Tonda invariata**: caso B, fresco: 2 h prima +36,5%, 2 h dopo −21,6% (±0,2), doppio lievito in orario −50% (±1), sempre di tipo numero; la percentuale si vede in osservazione, classifica e CSV.
8. **Testi**, uguali per intero alle costanti: (F) i due aiuti di «Pronta», ciascuno con il suo tipo; (F) la nota sotto la classifica; la frase del frigo passando nella stessa pagina per frigo, puntata valida (F), puntata non valida, niente frigo (F) e di nuovo frigo.
9. **Niente altro cambia**: per A–E, e per B con puntata di 1 h, 2 serie, 20 min, l'uscita di `calcola` è identica a quella del commit di partenza e le quantità salvate sono le stesse.
10. **Senza account**: dopo il salvataggio di una ricetta con un nome riconoscibile, nessuna richiesta di rete lo contiene nell'indirizzo o nel corpo.
11. (F) **Versione** 13 uguale in `sw.js` e `ui.js`; a 360 px, con il modulo aperto, la pagina non scorre in orizzontale. Suite intera verde.

Test esistenti che cambiano, e solo questi: in `test/interfaccia.test.mjs` «arrotondamento e avviso della dose piccola», «la ricetta ricorda il lievito scelto e le quantità», «osservazioni multiple, stima della dose e classifica»; in `test/ricette.test.mjs` «errore stimato: teglia…» e «CSV: intestazione…». Le prove della formula passano dalla teglia alla tonda.

## Risks / Trade-offs

- [La ricetta parte dalla quantità salvata a 0,01 g, il piano da quella esatta] → sopra 1 g i due testi possono differire di 0,1 g (circa il 2% dei casi su una griglia di tonde da 100 a 3000 g; per esempio 1,0484 g: piano 1,0, ricetta 1,1). Succede già oggi; correggerlo vorrebbe dire cambiare i dati salvati.
- [Chi usa la teglia perde un numero che vedeva] → la frase dice perché; i dati registrati restano e la stima può tornare con Q49.
- [La stima dell'errore parte dalla quantità salvata a 0,01 g] → con dosi di pochi centesimi un impasto in orario dà un errore apparente (caso C: −11% con il secco, −1% con il fresco). Succede già oggi; è il limite della bilancia, non si corregge qui.
- [Sotto 0,005 g si legge ancora «0,00 g»] → solo con impasti di 100–150 g, lunghi e caldi: per esempio l'istantaneo con 100 g, 72 h di frigo e 24 h a 26 °C (0,0044 g). A 20 °C, o da 200 g in su, non succede nei programmi provati (fino a 72 h + 24 h, 30 °C).
- [`test/prova-guida` è legata alla versione 12, che la prova sul telefono di C18 usa ancora] → pubblicare la versione 13 dopo quella prova, oppure annotare nella prova la versione usata.

## Esito del criterio

Eseguito il 2026-12-28 con Node e Chromium di questa macchina.

- **Sul codice com'era** (attività 1.4): sono fallite tutte e sole le verifiche (F), sempre per un'asserzione e mai per un tempo scaduto. Esempi: caso C «0,0 g» per secco e istantaneo; 0,17 rifiutato; 1,25 mostrato «1,3 g»; teglia «+43%» nell'osservazione, «Dose: … +21%» in classifica e 42,8 nel CSV. Nella frase del frigo i passi «frigo», «puntata non valida» e «di nuovo frigo» avevano già il testo giusto e fallivano solo per l'id `#nota-frigo`, che non c'era.
- **Sul codice nuovo**: punti 1–11 sì. Suite intera: 172 test su 172 (78 s).

Correzioni strada facendo:
- il punto 10 cercava solo il nome della ricetta; ora cerca anche una quantità riconoscibile salvata negli ultimi valori, come chiede la specifica;
- i cinque test esistenti previsti sono gli unici cambiati. In «osservazioni multiple, stima della dose e classifica» la percentuale si controlla sulla ricetta tonda dello stesso test, senza il valore esatto, che sta nel punto 7.

Portata: provato con Chromium a 360 px, non su un telefono vero. I testi di «Pronta» per la tonda seguono D25, ancora da provare su un impasto reale (Q46).
