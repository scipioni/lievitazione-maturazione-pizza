# Tasks

## 1. Criterio

- [x] 1.1 Revisione del criterio di accettazione da un sottoagente nuovo (Opus 5.5, 18 difetti), correzioni nel design prima degli script; impronta sha256 della sezione «Criterio di accettazione»: `3d328d4094d9571ba9f6ed926a0c8e4ba512bbab770ac05cc80e7e0efa60049c` (prima `78be7dd1d059e89005350911cf893e13d49841481304c0f138cf5c091af7ed4c`, cambiata prima della prima esecuzione per le eccezioni di `/api/`, vedi «Errori»)

## 2. Prova automatica

- [x] 2.1 `test/prova-guida/attesi.mjs` prima degli altri script; `banco.mjs` (punto 1), `sito.mjs` (punti 0, 2, 3 con `--base`), `controlla_ics.py` (punto 3), `wakelock.mjs` (punto 4), `run.sh` con la copia locale intatta e le varianti da `git archive 563908f app`
- [x] 2.2 Esecuzione una volta sul sito pubblicato, sulla copia intatta e sulle varianti; uscita in `test/prova-guida/output.txt`; esito punto per punto nel design

## 3. Telefono

- [x] 3.1 Sezione «Guida (C18, Q36)» in `docs/prova-telefono.md` con le domande del punto 5 e la lista degli orari attesi
- [ ] 3.2 Utente: prova su Android e iPhone; risposte nel design (punto 5)

## Workflow follow-up

- `docs/affinamento/stato.md`: riga C18 archiviata; Q36 chiusa con le risposte (in archivio); I4 · IOC con l'esito; contatore delle change archiviate +1; un «no» del telefono diventa una voce in «Dopo LCA» o una domanda U.
- `docs/architettura.md`: §8 con l'esito di Q36 al posto del [da verificare]; marcatore della guida con la prova sul prodotto; CS8 con l'esito.
- Voce «evento» nel diario con «Tocca: D22, Q36, C18».
- Commit e push solo su richiesta dell'utente.
