# Proposal: correzioni-username-e-teglia

## Why

La revisione dell'iterazione 36 (R11) ha trovato tre difetti da correggere prima delle prove dell'utente. Il server salva lo username Telegram, che P2 non prevede e che l'informativa della pagina esclude («solo il tuo identificativo Telegram, il nome, le ricette e le osservazioni»). La guida per la teglia dice di accendere il forno «con la pietra o la teglia dentro» quando l'impasto è già steso nella teglia: chi la segue alla lettera sbaglia la cottura, e il primo impasto reale (C11) è proprio una teglia. Infine l'avviso della dose piccola dice di prendere «la parte indicata» senza indicarla, e guarda solo il lievito fresco.

## What Changes

- Lo username Telegram non si salva e non si restituisce più; una migrazione toglie la colonna, e con essa i valori già salvati. Chi non ha un nome si vede come «utente Telegram».
- Guida, solo per la teglia: allo staglio si parla di panetti; all'accensione il forno si scalda vuoto e la teglia entra solo quando è caldo. I testi della tonda non cambiano.
- Avviso della dose piccola: guarda il lievito scelto (non sempre il fresco) e i grammi che la pagina mostra; dice quanti grammi di soluzione usare e quanta acqua togliere. Se la soluzione chiederebbe più acqua della ricetta, resta solo il consiglio della bilancia.
- Aiuto di «Pronta» per la tonda con le pieghe: il doppio si conta dall'ultima serie (D25).
- Le specifiche usano i nomi veri dei pulsanti («Valori predefiniti», «↓ JSON», «↓ CSV»).
- Test che mancavano: informativa intera, etichetta del lievito nel simulatore.
- Dose, orari, ricette salvate e formato dei file non cambiano.

**Effetto visibile**: con il secco o l'istantaneo l'avviso compare anche in programmi comuni (tonda da 1 kg, 24 h + 6 h: 0,46 g di secco), dove oggi manca.

È la change C22 del piano (`docs/affinamento/stato.md`), di sole correzioni. Dipende da C17, C19 e C20, archiviate. Principi e decisioni: P2, D15, D16, D22, D25, D27. Voci Q:

- Q50 (B): il codice e la migrazione si chiudono con i test di questa change; la cancellazione sul database online è un passo a sé, dopo la pubblicazione e con l'autorizzazione dell'utente (vedi design.md, «Migration Plan»). Fino ad allora la voce non è chiusa.
- Q51 (B): si chiude con i test sui testi della guida.
- Q52 (C): si chiude con i test di questa change.

Condizioni di successo: tocca CS6 (account) e CS8 (guida), senza misurarle. Nessuna domanda U aperta. Resta provvisorio D25, le cui letture sono da provare su un impasto vero (Q46).

## Capabilities

### New Capabilities

- `account-sincronizzazione`: solo il requisito sui dati che il server salva. Il resto della capability è nella change `account-telegram` (C9), non ancora archiviata, che aggiungerà i suoi requisiti; i nomi non si sovrappongono.

### Modified Capabilities

- `guida-impasto`: nuovo requisito sui testi secondo il tipo di impasto.
- `calcolo-impasto`: «Avvisi» (dose piccola per il lievito scelto); nuovo requisito sul testo di quell'avviso.
- `interfaccia-calcolatore`: «Arrotondamento delle dosi» (l'avviso segue il lievito scelto).
- `registro-osservazioni`: «Come si misura «Pronta»» (tonda con le pieghe).
- `ricette-preferite`: «Puntata ricordata» (nome del pulsante).
- `scambio-dati`: «Esportazione completa» ed «Esportazione per l'analisi» (nomi dei pulsanti).

## Impact

`functions/api/auth/callback.js`, `functions/api/io.js`, `server/auth.js`, `migrations/0002_senza_username.sql` (nuova); `app/guida.js`, `app/modello.js` (solo l'avviso), `app/ui.js`, `app/sw.js` (versione 15); test di account, guida, modello, interfaccia e simulatore, con `test/finto-telegram.mjs` e `test/dati/guida-attesi.mjs`. Nessuna dipendenza nuova. La pubblicazione richiede un ordine preciso: prima il codice, poi la migrazione.
