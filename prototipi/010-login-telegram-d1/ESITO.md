# P-010 — Login con Telegram e ricette su Cloudflare D1

- **Data**: 2026-11-29
- **Tipo**: ricerca e prototipo
- **Voce di backlog / sezione della specifica**: Q21, Q22 (incremento I2) / §3, D16, D17

## Domanda

Una Pages Function di Cloudflare con D1 può fare il login con Telegram
(OpenID Connect, codice con PKCE) in modo sicuro e sincronizzare per utente
le ricette nel formato di esportazione (D13), riusando l'unione di
`app/ricette.js`?

## Ipotesi e criterio di successo

- Ipotesi: bastano Web Crypto del runtime Workers (RS256 con le chiavi JWKS),
  tre tabelle D1 (utenti, sessioni, accessi in corso) più una per le
  ricette, un cookie di sessione opaco con il solo hash in D1, e `importa()`
  di `app/ricette.js` lato server come algoritmo di unione.
- Confermata se, con `wrangler pages dev` e D1 locale contro un finto
  server OpenID Connect che si comporta come Telegram (stessi endpoint,
  parametri e claim della documentazione), valgono tutti:
  1. il flusso login → Telegram → callback termina con un cookie di sessione
     `HttpOnly; Secure; SameSite=Lax` e `/api/io` restituisce l'utente;
  2. senza cookie, o dopo l'uscita, `/api/io` e `/api/ricette` danno 401;
  3. il callback rifiuta, senza creare sessioni: token con `aud` diverso,
     scaduto, `iss` diverso, firmato con un'altra chiave, `alg` diverso
     da RS256; `state` che non corrisponde al cookie del browser; lo
     stesso callback ripetuto;
  4. le ricette inviate da un utente tornano uguali, il secondo invio dello
     stesso file non cambia nulla (0 nuove, 0 aggiornate), un secondo
     utente non le vede e le sue non toccano quelle del primo;
  5. un invio da un secondo dispositivo con un'osservazione in più si unisce
     senza perdere quelle del primo.
- Smentita se uno dei punti 1–5 non si ottiene in 3 approcci.

Il comportamento del vero Telegram (pagina di consenso, `sub` reale,
Allowed URLs) non è coperto: richiede il bot dell'utente (U7).

## Ricerca

| Opzione | Versione (data) | Pro | Contro |
|---|---|---|---|
| **Telegram OpenID Connect** (oauth.telegram.org, codice + PKCE) | documentazione attuale, consultata il 2026-11-29 | standard; token firmato verificabile con JWKS; segreto solo lato server | serve un bot con client id e segreto; nessuna email (chiave utente: `sub`) |
| Telegram Login Widget (iframe, hash HMAC) | archiviato come «legacy» | nessuno scambio di codice | deprecato; dati firmati con il token del bot |
| Cloudflare Pages Functions + D1 | wrangler 4.169.1 | stesso hosting di D10, SQLite, piano gratuito | binding D1 da configurare nel progetto Pages |

Fonti (consultate il 2026-11-29):

- https://core.telegram.org/bots/telegram-login (flusso, parametri, claim, convalida: `iss`, `aud` = id del bot, `exp`, firma JWKS; RS256 predefinito)
- https://oauth.telegram.org/.well-known/openid-configuration (endpoint, `code` solo, PKCE S256, `client_secret_basic`)
- https://core.telegram.org/widgets/login (rimanda al widget «legacy»)
- https://developers.cloudflare.com/pages/functions/bindings/ (binding D1, `.dev.vars`, segreti cifrati)

## Prototipo

Esecuzione: `prototipi/010-login-telegram-d1/run.sh`

Ambiente: Linux (CachyOS), Node 24.22.3, wrangler 4.169.1 (workerd locale, D1
locale in `.wrangler/`), finto Telegram in Node (`finto-telegram.mjs`,
chiavi RSA 2048 generate a ogni avvio). Il server unisce con `importa()`
di `app/ricette.js`, importato senza copie.

## Risultati

Prima esecuzione: 21 controlli superati. Dopo la verifica indipendente la prova è stata resa più stretta (sotto) e il codice corretto in due punti (accesso consumato con `DELETE … RETURNING`, scrittura delle sole ricette cambiate); seconda esecuzione:

```
✔ 1 login → redirect a /auth con PKCE S256 e scope openid
✔ 1 callback → 302 con cookie di sessione  [302]
✔ 1 cookie HttpOnly; Secure; SameSite=Lax
✔ 1 /api/io restituisce l'utente
✔ 2 /api/io senza cookie → 401
✔ 2 /api/ricette senza cookie → 401
✔ 3 token con difetto aud → 401 senza sessione  [401 Token non valido: aud]
✔ 3 token con difetto scaduto → 401 senza sessione  [401 Token non valido: scaduto]
✔ 3 token con difetto iss → 401 senza sessione  [401 Token non valido: iss]
✔ 3 token con difetto firma → 401 senza sessione  [401 Token non valido: firma]
✔ 3 token con difetto alg → 401 senza sessione  [401 Token non valido: algoritmo HS256]
✔ 3 state diverso dal cookie → 400 senza sessione  [400]
✔ 3 stesso callback ripetuto → 400 (il primo era riuscito)  [400]
✔ 3 nessuna sessione creata dai casi negativi (solo quella del primo callback valido)  [2 vs 2]
✔ 4 primo invio: 1 nuova  [[1,0]]
✔ 4 le ricette tornano uguali a quelle inviate
✔ 4 secondo invio uguale: 0 nuove, 0 aggiornate, 0 scritte
✔ 4 secondo utente: nessuna ricetta
✔ 4 B salva una ricetta con lo stesso nome di quella di A
✔ 4 le ricette di B non toccano quelle di A
✔ 5 unione: 2 osservazioni, 1 aggiornata
✔ 5 il primo dispositivo non perde l'osservazione del secondo
✔ 2 dopo l'uscita /api/io → 401
✔ 2 dopo l'uscita /api/ricette → 401
TUTTI I PUNTI SUPERATI
```

## Verdetto

`confermata` — i punti 1–5 valgono contro un finto Telegram con gli endpoint e
i claim documentati; il comportamento del Telegram vero resta fuori (U7).

## Verifica indipendente

- Revisore: sottoagente general-purpose (Opus 5.5); ha ricevuto ESITO fino a
  «Risultati», codice, output; ha rieseguito `run.sh`.
- Verdetto del revisore: confermata nel perimetro dichiarato, «parziale» a
  lettura rigorosa finché tre controlli non diventano stretti — **concorde**
  dopo averli aggiunti.
- Difetti segnalati e come sono stati risolti:
  - punto 2 senza 401 su `/api/ricette` dopo l'uscita → aggiunto;
  - punto 3 senza conteggio delle sessioni in D1 e senza verificare il primo
    callback → aggiunti;
  - punto 4 confrontava il server con sé stesso, PUT di B non controllato,
    nessuna collisione di nomi tra utenti → confronto con la lista inviata,
    B con lo stesso nome di A, esito del PUT controllato;
  - SELECT e DELETE separate sull'accesso in corso → `DELETE … RETURNING`;
  - ogni PUT riscriveva tutte le ricette (limite di query per invocazione di
    D1) → solo le cambiate; il primo invio di molte ricette resta in Q24;
  - configurazione mancante → errore esplicito;
  - annotati per l'implementazione (Q23, Q24): cancellazioni e rinomine,
    aggiornamenti concorrenti, data `salvata` decisa dal client, nomi
    troncati a 40 caratteri, limiti per utente, `Content-Length` in byte,
    pulizia di sessioni e accessi scaduti, cache del JWKS, prefisso
    `__Host-` del cookie, messaggi d'errore generici in produzione, RS256
    obbligatorio nelle impostazioni del bot.

## Impatto sulla specifica

- §0: punto 3 «account facoltativo» (I2) e condizione di successo I2.
- §1: P1 e P2 riformulati (account facoltativo; con l'accesso solo i dati
  che l'utente salva), U6.
- §3: account e sincronizzazione **[verificato: P-010]**; distribuzione con
  Functions e D1.
- §10: D16 login Telegram OIDC e sessioni; D17 sincronizzazione con
  `importa()`.

## Nuove questioni

- Q23: cancellazioni e rinomine sincronizzate (marcatori di cancellazione).
- Q24: robustezza della sincronizzazione (concorrenza, orologio del client,
  limiti per utente e per invocazione D1).
- U6: chi può accedere, condivisione tra utenti, cancellazione dell'account.
- U7: bot Telegram, segreti e database D1 di produzione (azioni dell'utente).
