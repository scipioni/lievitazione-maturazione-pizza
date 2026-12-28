# Tasks: prova-simulatore

I punti citati sono quelli del criterio in design.md. Tempo massimo: 30 minuti per la prova intera, 5 per ogni altro comando.

## 1. Criterio

- [x] 1.1 Annotare qui l'impronta sha256 della sezione «Criterio di accettazione», già rivista da un sottoagente nuovo, prima degli script; verifica: l'impronta è la stessa alla fine, o il motivo del cambio è scritto nel design
  - sha256 `13389cf0a4b869fbf710ec9e7e138c43d0ed38843bbe9bf2fd5a50e94c454d10`, 2026-12-28, prima degli script; comando: `sed -n '/^## Criterio di accettazione/,/^## Prova d/p' openspec/changes/prova-simulatore/design.md | sed '$d' | sha256sum`

## 2. Script

- [x] 2.1 `esaminatore.mjs` e `casi.mjs` in `test/prova-simulatore/`, con i 36 casi nuovi; verifica: il conto coincide con P-021 sui 999 casi (punto 0)
- [x] 2.2 `copie.mjs`: prodotto e riferimento da `git archive`, varianti e guasti con ancore controllate; verifica: ogni ancora si trova una volta sola
- [x] 2.3 `prova.mjs` (punti 0–6), `account.mjs` (punto 7) e `run.sh`, che scrive `output.txt`; verifica: un giro ridotto arriva in fondo senza lasciare processi

## 3. Esecuzione

- [x] 3.1 Una esecuzione completa con `test/prova-simulatore/run.sh`; verifica: `output.txt` riporta ogni punto, i conteggi e ogni variante
- [x] 3.2 Esito punto per punto e verdetto nel design; verifica: ogni numero si ritrova in `output.txt`
- [x] 3.3 Verifica indipendente di un sottoagente nuovo, senza il verdetto; verifica: le sue conclusioni e ciò che è cambiato sono nel design

## 4. Telefono

- [x] 4.1 Sezione «Simulatore (C21, Q17)» in `docs/prova-telefono.md`, con i valori attesi calcolati dall'esaminatore; verifica: gli stessi valori nella pagina del prodotto congelato

## Workflow follow-up

- In `docs/affinamento/stato.md`: riga C21 archiviata, contatore delle change archiviate +1 (terza: la prossima azione è la revisione di coerenza con `/spirale`); I5 · IOC con l'esito; rischio di U22 chiuso secondo il verdetto; Q17 con la parte sul simulatore ancora da provare.
- In `docs/architettura.md`: CS9 con la misura sul prodotto; §3 e §6 con il nuovo marcatore; §11. Nessuna nuova D.
- Voce «evento» nel diario con «Tocca: CS9, D24, D26, D27, U22, Q17, C21».
- Aggiornare `HANDOFF.md`.
- Commit e push solo su richiesta dell'utente.
