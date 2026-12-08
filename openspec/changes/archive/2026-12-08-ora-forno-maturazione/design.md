# Design: ora-forno-maturazione

## Context

`calcola()` vuole `oreFrigo` e `oreAmbiente` (§4); fino a C12 erano due campi del modulo e l'ora d'inizio serviva solo a scrivere gli orari (C5). Ora l'utente fissa gli estremi (impasto, forno) e sposta l'uscita dal frigo.

## Goals / Non-Goals

**Goals:** partire dall'ora del forno; un solo gesto (lo slider) per dividere frigo e ambiente, con l'ora d'uscita dal frigo leggibile accanto; tutto il piano che segue.

**Non-Goals:** cambiare il modello o il programma (D2); suggerire la divisione «migliore» tra frigo e ambiente; salvare l'ora del forno con la ricetta (la ricetta resta fatta di durate, D13).

## Decisions

- **Solo interfaccia.** `ui.js` calcola totale = forno − impasto, ore di ambiente = scelta dello slider (multiplo di 15 min, al massimo il totale), ore di frigo = il resto; se il frigo resta sotto i 15 min diventa 0. Le passa a `calcola()`. Alternativa scartata: un ingresso «ora del forno» nel modello, che toccherebbe ricette, esportazione e sincronizzazione (D13, D17) senza bisogno.
- **Lo slider misura l'ambiente, disegnato come una linea del tempo.** `<input type="range" dir="rtl">` con valore = ore di ambiente da 0 al totale: il passo parte da 0, quindi l'uscita dal frigo cade sempre su un quarto d'ora rispetto al forno (che è un orario scelto dall'utente), e il cursore sta dove cade l'uscita sulla linea impasto → forno. La barra è azzurra (frigo) fino al cursore e ambra (ambiente) dopo.
- **Cosa resta quando cambiano gli estremi.** Restano le ore di ambiente scelte (la fase che decide lo staglio e la stesura); cambia il frigo. Se il totale non basta, l'ambiente si accorcia senza dimenticare la scelta: allontanando il forno torna com'era. Alternativa scartata: tenere la proporzione, che con il forno spostato di un giorno darebbe ore di ambiente fuori da ogni ricetta.
- **Ultimi valori (D12).** Gli ingressi restano come prima in `impasto:ultimi`; in più `impasto:forno` = {t} (istante del forno). All'apertura: impasto all'ora attuale (come C5); forno ripristinato se è ancora dopo l'impasto, altrimenti il primo alle 20:00 che lascia almeno le ore degli ultimi valori.
- **Predefiniti.** Forno alle 20:00 del primo giorno con almeno 18 h (12 + 6 dei vecchi predefiniti), 6 h di ambiente: un'ora di cena invece di «adesso + 18 h».
- **Ricetta caricata.** Forno = impasto + ore della ricetta, così il piano è quello salvato.
- **Cache.** `impasto-v8`.

Nessuna nuova decisione D (D12 si allarga di una chiave, annotata in §8).

## Risks / Trade-offs

- Il piano cambia con l'ora dell'impasto: riaprendo la pagina più tardi le ore di frigo si accorciano. È voluto (l'impasto si fa adesso); per una ricetta fissa si carica la preferita.
- Su schermi senza ora a 24 h il campo ora è più largo → il modulo usa colonne con `min-w-0`, provato a 360 px.
- Senza `Intl` per i nomi dei giorni l'elenco non si legge → `Intl.DateTimeFormat` è già usato da C5.
