# Ricerca 016: promemoria a ora fissa, .ics, Wake Lock per una PWA senza server

Consultazione: 2026-12-15. Ogni riga: F = detto dalla fonte (citazione breve), D = deduzione mia. Nessun dato personale inviato. Passi usati: circa 6 chiamate parallele di ricerca/fetch (molto sotto il limite di 100).

## 1. Notifica a un'ora fissata con app chiusa, senza server push

| # | Affermazione | Fonte e URL | Citazione / tipo |
|---|---|---|---|
| 1.1 | Notification Triggers (TimestampTrigger) e' abbandonata da Chrome: sviluppo terminato, origin trial concluso, specifica mai avviata. Mai arrivata in stabile. | https://developer.chrome.com/docs/web-platform/notification-triggers (2026-12-15) | F: "The development of Notification Triggers API, part of Google's capabilities project, has ended." Origin trial: "Complete". La pagina non parla di rimozione dal codice (F: assenza). Prova locale solo con flag sperimentale (da ricerca, non dalla pagina). |
| 1.2 | Niente Notification Triggers in Safari/iOS | nessuna fonte WebKit trovata | D: nessun riscontro nelle note WebKit/Safari consultate (16.4, 18.4, 26.0 parziale). Non e' prova di assenza. |
| 1.3 | Periodic Background Sync: su Chrome solo per app installata e lanciata come app, con engagement > 0, rete gia' nota, permesso concesso; frequenza decisa dal browser, non dallo sviluppatore. | https://developer.chrome.com/docs/capabilities/periodic-background-sync ; https://developer.mozilla.org/en-US/docs/Web/API/Web_Periodic_Background_Synchronization_API (2026-12-15) | F: "a web app can only use periodic background sync after a person has installed it"; "a periodicsync event won't be fired at all unless the engagement score is greater than zero"; "The timing of synchronizations are not controlled by developers."; MDN: "the user agent might also take into account other factors" ; "not Baseline". |
| 1.4 | Intervallo minimo di Periodic Sync | stesse pagine | F: nessun valore minimo fisso indicato (l'esempio usa 1 giorno). Non verificato un numero: D = va trattato come "ore, non minuti, non garantito". Supporto Safari/Firefox: tabella non recuperata (MDN la marca "not Baseline", F); D: solo Chromium. |
| 1.5 | setTimeout nel service worker non e' affidabile con app chiusa | https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope (2026-12-15) | F: "a service worker can and will be terminated when idle"; "state is not persisted across the termination/restart cycle". D: un timer di 3 ore viene perso. Un tentativo di spike su TWA conclude lo stesso (fonte secondaria GitHub, non primaria). |
| 1.6 | Web Push su iOS: solo per web app aggiunte alla schermata Home, permesso su gesto utente, API Push standard | https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/ ; https://webkit.org/blog/13966/webkit-features-in-safari-16-4/ (2026-12-15) | F: "A web app that has been added to the Home Screen can request permission to receive push notifications"; iOS/iPadOS 16.4. |
| 1.7 | Declarative Web Push: iOS/iPadOS 18.4 (rilascio 2025-03-31), solo web app in Home Screen; richiede comunque che un server invii il push | https://webkit.org/blog/16574/webkit-features-in-safari-18-4/ ; https://webkit.org/blog/16535/meet-declarative-web-push/ (2026-12-15) | F: "Declarative Web Push is now available on iOS and iPadOS 18.4 for web apps added to the Home Screen."; "Sending a push message to that push subscription works exactly as before"; usa Apple Push Notification service, senza iscrizione Apple Developer. D: serve quindi un mittente (server o servizio) che invii il messaggio all'ora voluta; non e' una notifica locale programmata. |
| 1.8 | Safari 26 (2025-09-15): ogni sito aggiunto alla Home puo' aprirsi come web app; nessuna novita' di notifica locale | https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes | Solo via riassunto di ricerca (WebSearch); il fetch diretto delle note non ha restituito il corpo. Non verificato di persona. |
| 1.9 | API nuove 2025-2026 per notifiche programmate locali | ricerca generale | Nessuna proposta Chrome/WebKit trovata (D: da assenza di risultati, non prova). |

Conclusione 1: sia su Android sia su iOS non esiste una via web-only affidabile per una notifica locale a ora fissa con app chiusa. Android Chrome: Notification Triggers morta; Periodic Sync inaffidabile e non a ora fissa. iOS: solo push da un mittente esterno.

## 2. File .ics con VALARM da una PWA

| # | Affermazione | Fonte e URL | Citazione / tipo |
|---|---|---|---|
| 2.1 | Chrome non permette .ics nella condivisione file Web Share | https://chromium.googlesource.com/chromium/src/+/HEAD/third_party/blink/renderer/modules/webshare/FILE_TYPES.md (2026-12-15) | F: tipi testo ammessi solo .css, .csv, .htm/.html, .txt (.text); .ics/text/calendar assenti. Anche web.dev: "More file types may be added" (https://web.dev/articles/web-share). D: navigator.canShare({files:[ics]}) restituira' false su Chrome (da provare sul telefono). Alternativa: scaricare il file (<a download>). |
| 2.2 | Safari/iOS e Web Share con .ics | nessuna fonte primaria | Fonti secondarie discordi (una dice nessuna lista in WebKit, altre una lista). Non verificato; da provare su iPhone. |
| 2.3 | iOS: aprire un .ics da Mail, Files o Safari mostra l'anteprima con "Add to Calendar" e riga Alert; VALARM compare nell'anteprima | solo secondarie (usecarly, text-2-ics, ricerca 2026-12-15); Apple support non ha pagina primaria su .ics su iPhone | Non verificato su fonte Apple. Apple documenta solo l'import su Mac: https://support.apple.com/guide/calendar/import-or-export-calendars-icl1023/mac F: "Choose File > Import". D: la riga Alert e' coerente con VALARM, ma va provato su iPhone (anche in PWA Home Screen, dove il download puo' aprirsi in modo diverso). |
| 2.4 | Google Calendar Android non importa file .ics dall'app; la guida Google dice di usare il computer | https://support.google.com/calendar/answer/37118 (2026-12-15), versione Android | F: "To import events, open Google Calendar on your computer." e "You can import with ICS and CSV files on a computer." |
| 2.5 | Aprire un .ics scaricato toccandolo su Android | solo secondarie, discordi | Alcune guide dicono che propone Google Calendar, altre (2026) che l'app non importa. Non verificato. Gmail mostra "Add to calendar" su allegati (secondaria). |
| 2.6 | Altre app Calendario Android | nessuna fonte primaria consultata | Non verificato. D: app terze (per es. Fossify, Proton, Samsung Calendar) di solito registrano l'intent text/calendar, da provare. |
| 2.7 | VALARM in RFC 5545 e supporto dei client | RFC non consultato in questa sessione | D: noto dalla specifica, non riverificato. |

Conclusione 2: .ics e' una via parziale. iOS probabile ma da provare; Android incerto e non garantito dalla documentazione Google; condivisione con Web Share inutilizzabile su Chrome per .ics (scaricare e basta).

## 3. Screen Wake Lock

| # | Affermazione | Fonte e URL | Citazione / tipo |
|---|---|---|---|
| 3.1 | Chrome Android: da Chrome 84 | https://developer.chrome.com/blog/new-in-chrome-84 (2026-12-15) | F: wake lock "graduates from its origin trial in Chrome 84." (caniuse per Chrome Android mostra solo la versione corrente, non utile). |
| 3.2 | Safari iOS (scheda): da 16.4 | https://webkit.org/blog/13966/webkit-features-in-safari-16-4/ ; https://caniuse.com/wake-lock | F: "provides a mechanism to prevent devices from dimming or locking the screen." caniuse: Safari iOS 16.4 sì. |
| 3.3 | PWA in Home Screen su iOS: non funzionava da 16.4 a 18.3, funziona da iOS/iPadOS 18.4 (2025-03-31) | https://webkit.org/blog/16574/webkit-features-in-safari-18-4/ ; https://bugs.webkit.org/show_bug.cgi?id=254545 | F: "The Screen Wake Lock API now also works in Home Screen Web Apps on iOS and iPadOS 18.4." Bug: commento 2025-03-31 "now works"; un commento del 2025-12-04 su iOS 26.1 ritrattato dall'autore (era la libreria di rilevamento browser). |
| 3.4 | Condizioni: contesto sicuro, documento attivo e visibile; rilascio automatico quando il documento diventa inattivo; richiedere di nuovo su visibilitychange; puo' essere rifiutato per risparmio energetico o batteria scarica | https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API | F: "if the document is not active or visible"; "previously acquired locks are automatically released when document becomes inactive"; "Since March 2025, this feature works across the latest devices and browser versions." |
| 3.5 | Cambio scheda / blocco schermo: lock rilasciato | stessa pagina MDN | F (rilascio quando non visibile). D: il cambio di scheda e lo schermo spento rilasciano il lock; serve il re-acquire. |

Conclusione 3: affidabile per tenere lo schermo acceso con la pagina in primo piano; richiede iOS 18.4 o successivo per la PWA in Home Screen; da riacquisire su visibilitychange.

## Cosa resta non verificato
- Comportamento reale di .ics su iPhone (anche da PWA) e su Android (Google Calendar e altre app): serve prova su dispositivo.
- Web Share con .ics su Safari iOS.
- Intervallo minimo numerico di Periodic Sync e supporto di Safari/Firefox (tabella MDN non recuperata).
- Note Safari 26.0 lette solo via riassunto.
