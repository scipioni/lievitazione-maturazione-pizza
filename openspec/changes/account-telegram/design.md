# Design: account-telegram

## Decisioni
- Codice del server in `server/` (fuori da `functions/`, per non creare rotte), importato dalle Functions; le regole di unione dal modulo condiviso `app/unione.js`.
- Accesso (D16, P-010) con le correzioni della verifica: `DELETE … RETURNING` sull'accesso in corso, configurazione obbligatoria, messaggi d'errore generici, cookie `__Host-sessione`, chiavi JWKS in memoria per un'ora con nuovo download se il `kid` non c'è, pulizia di accessi e sessioni scaduti a ogni login.
- Sincronizzazione (D17, P-012 approccio 3) con i difetti annotati dal terzo revisore: cursore oltre la versione dell'utente = database ripristinato → `ricomincia` (il telefono reinvia tutto, anche nella stessa sincronizzazione); rifiuti con id nullo ignorati dal telefono; conflitti tolti quando la ricetta viene accettata; ricetta locale più grande del pezzo saltata e segnata come conflitto senza bloccare gli altri; validazione dei tipi e degli id delle osservazioni.
- Ogni modifica locale prende la data da `Sincronia.orologio()` e segna le ricette cambiate; la sincronizzazione parte 1,5 s dopo una modifica, al ritorno della rete e quando la pagina torna visibile.
- La sezione Account resta nascosta se `/api/io` non esiste (server statico o test): l'app senza server è quella di prima (P1).
- `wrangler.toml` diventa la configurazione del progetto Pages: binding `DB` e `TG_CLIENT_ID` qui, `TG_CLIENT_SECRET` solo tra le variabili cifrate.
- Rischi aperti: CPU reale per richiesta sul piano gratuito (Q27), Telegram vero (Q25), nomi doppi (Q26: due ricette con lo stesso nome restano entrambe visibili).
