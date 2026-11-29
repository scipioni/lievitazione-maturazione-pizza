# Design: ricette-con-id

## Decisioni
- Regole da P-011 (approccio 3) con la pulizia di P-012, copiate in `app/unione.js` senza modifiche alla semantica; `ricette.js` valida e normalizza (date ISO in UTC, id ≤ 64 caratteri) e delega a `unione.js`.
- La pagina mostra `elenco()` (visibili, la più recente prima); gli attributi `data-*` restano posizionali sull'elenco, gli handler risalgono all'id.
- Una ricetta cancellata resta nel localStorage con nome e ingressi, senza osservazioni: senza il segno, un backup o un altro dispositivo la farebbero ricomparire.
- Importazione: si cerca la ricetta per id, poi per nome tra le visibili (file senza id o creati altrove); per una visibile, unione con le date del file (ingressi più recenti, come prima) più il ripristino delle osservazioni cancellate qui; per una assente o cancellata, ripristino con la data di adesso.
- Il formato del file resta alla versione 1 (campi in più, ignorati dalle copie vecchie dell'app).
- Nessun orologio logico qui: arriva con la sincronizzazione (C9, D17).
