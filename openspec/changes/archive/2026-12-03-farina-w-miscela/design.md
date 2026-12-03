# Design: farina-w-miscela

## Context

La regola e le sue costanti sono in `docs/architettura.md` §6 «Forza della farina (W) e miscela» (D19, D20) e in `prototipi/013-w-consigliato-miscela/ESITO.md` (P-013, `parziale`, rischio accettato U13). Il prototipo è un'evidenza: le due funzioni si riscrivono in `app/modello.js`, non si importano. Oggi `calcola()` dà l'avviso `farina-forte` oltre 48 h; `ingressiValidi()` in `app/ricette.js` ricostruisce gli ingressi da un elenco fisso di campi, quindi un campo nuovo va aggiunto lì o si perde a ogni lettura; il server inoltra `ingressi` senza guardarci dentro.

## Goals / Non-Goals

**Goals:**
- W consigliato sempre visibile nel piano, senza ingressi in più (P4).
- Miscela facoltativa: chi non la usa non vede cambiare nulla.
- I due W viaggiano con la ricetta (U12) senza migrazioni.

**Non-Goals:**
- Tarare la regola: resta quella di P-013 fino a Q29 (rinviata a U3).
- Temperatura ambiente e tipo di pizza nella regola; P/L, proteine, farine integrali, tre o più farine (§12).
- Salvare il W consigliato: si ricalcola dagli ingressi.
- Legare il campo libero «Farina usata» delle osservazioni ai due W.

## Decisions

- **Uscite del modello.** `calcola()` aggiunge `farinaW: {min, max, centro, oltre}` e, se gli ingressi hanno `w1` e `w2` validi, `miscela: {g1, g2, w, raggiunto}` calcolata sulla farina arrotondata al grammo con obiettivo `farinaW.centro`. Le costanti (132, 73, 3, 25, minimo per l'idratazione, soglia 390) sono esportate con il rimando a D19 e P-013 (P3). Alternativa scartata: una funzione separata chiamata dall'interfaccia; così invece ricette, test e interfaccia leggono un solo risultato.
- **Ingressi facoltativi `w1`, `w2`.** Numeri interi tra 90 e 450 (le schede lette vanno da 200 a 390; i limiti larghi servono solo a fermare gli errori di battitura). `calcola()` con un W fuori intervallo o con uno solo dei due non lancia errore: omette `miscela` e, per il valore fuori intervallo, restituisce un avviso `w-non-valido`; dosi e orari non dipendono mai dai W. Alternativa scartata: `RangeError` come per gli altri ingressi, che svuoterebbe il piano per un campo facoltativo.
- **Avvisi.** Via `farina-forte`; nuovo `farina-oltre` quando `farinaW.oltre`: «Programma oltre la scala delle farine (W 390): accorcialo o usa la farina più forte che hai.» La regola contiene già il vecchio avviso (oltre 48 h il minimo è almeno 317, P-013 punto 5).
- **Ricette.** `ingressiValidi()` copia `w1` e `w2` solo se entrambi validi, altrimenti li omette: una ricetta con W sbagliati resta valida senza W. Nessun cambio a `unione.js`: i W stanno dentro `ingressi`, che è già un valore «vince l'ultimo» intero (D18). Versione del formato di scambio invariata: il campo è facoltativo e i file vecchi si leggono come prima (D13).
- **CSV.** Due colonne `farina_w1`, `farina_w2` in coda agli ingressi, vuote se assenti. Le colonne esistenti non cambiano nome; chi legge il CSV per posizione vede spostarsi le colonne successive: accettato, il CSV è per l'analisi a mano.
- **Interfaccia.** Riga sotto la farina: «W 300–350 · indicativo». Sezione `<details>` «Ho due farine» dentro la scheda degli ingredienti, con due campi `inputmode="numeric"` alti 44 px e il risultato («Farina W 240: 263 g · Farina W 400: 337 g · W ottenuto ≈ 330»); resta aperta se i campi hanno un valore. Con l'obiettivo fuori dai due W il testo distingue la farina più vicina che sta già nell'intervallo consigliato da quella che non lo raggiunge (emerso implementando: «non si raggiunge» sarebbe stato falso nel primo caso). I campi entrano in `ingressi()` e `imposta()` di `ui.js`; `imposta()` li svuota quando la ricetta caricata non li ha, e «Ripristina» li svuota. Testo breve sotto il risultato: stima con la media pesata, valida per farine 0 e 00 (D20).
- **Client vecchi.** Un telefono con la versione precedente scarta i W quando rilegge la ricetta e, se la risalva, li toglie anche per gli altri. Con la rete la pagina si aggiorna subito (D7), quindi la finestra è breve; nessuna contromisura.
- **Test.** `test/modello.test.mjs` legge `prototipi/013-w-consigliato-miscela/fonti.csv` come banco (regola di `progetto.md`: i test leggono il banco, non lo ricopiano) e controlla la distanza massima di 31 W misurata in P-013, più gli esempi di §6, la monotonia sulla griglia e la miscela.

Nessuna scelta di questa change vincola altre change: nessuna nuova decisione D.

## Risks / Trade-offs

- La regola è `parziale` (U13): mulini discordi fino a 31 W, più prudente delle ricette → il testo dice «indicativo» e non blocca nulla; la taratura è Q29.
- Il W dichiarato sul sacchetto è già incerto più dell'arrotondamento della miscela → il risultato si mostra come stima («≈»).
- Nel 18% dei programmi ammessi la curva supera la scala e l'intervallo resta 350–400 → avviso `farina-oltre`, che compare più spesso del vecchio avviso solo per i programmi molto lunghi a temperatura ambiente.
- Server: nessun codice cambia, ma se una validazione futura elencasse i campi di `ingressi` i W si perderebbero in silenzio → un test di sincronizzazione li controlla.
