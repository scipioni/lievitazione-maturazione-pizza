# HANDOFF — lievitazione-maturazione-pizza

## 1. Stato al 2026-11-29

**Obiettivo**: calcolatore domestico offline per impasti da pizza (tonda
napoletana e teglia): dosi di farina, acqua, sale, olio, lievito e orari di
staglio/stesura per il programma impasto → frigo → ambiente → forno.
Specifica affinata con il metodo Spirale (`.claude/skills/spirale/`).

**Fatto** (13 iterazioni, specifica `docs/architettura.md` bozza 17):
- LCO raggiunto: scopo, principi, fuori ambito, condizioni di successo
  confermati dall'utente; R01, R02 confermate; U1–U5 confermate;
- **LCA 1–4 soddisfatti**: proposta LCA in `docs/affinamento/revisioni/R03.md`;
- interfaccia web per smartphone, serverless (D9, decisione dell'utente);
- modello della dose per la tonda (tempo equivalente Craig/Gänzle +
  C · t_eq^−1,19): entro il 12,6% sulla tabella De Santis (P-002, P-003) —
  **tabella che è a sua volta una formula, non impasti reali**;
- teglia: modello tonda × 3,6 provvisorio (P-005, P-006);
- orari: staglio tonda e teglia all'uscita dal frigo (tonda senza frigo: dopo
  30 min, D8), stesura teglia 1 h prima del forno;
- PWA statica offline (P-007) e **prova dall'inizio alla fine** (P-008,
  parziale): 49 casi del banco calcolati offline nella PWA su Chromium, tutto
  entro le tolleranze con il min–max allargato del ±25% (U5). Prova in buona parte sugli stessi dati usati per tarare.

- foglio di registrazione per l'impasto reale pronto:
  `prototipi/009-foglio-registrazione/foglio.md` + `confronto.py` (P-009).

**Non fatto**: impasto reale (U3, prima teglia);
correzioni sale/idratazione/olio (Q5); fase ambiente prima del frigo (Q16);
riscaldamento dopo il frigo (Q4); W (Q10); telefono vero (Q17);
arrotondamento dosi (Q9); localStorage (Q12).

## 2. Git

- Remoto pubblico `origin` = https://github.com/scipioni/lievitazione-maturazione-pizza
- `main` pushato: le 13 iterazioni e il README uniti in un solo commit
  (scelta dell'utente).
- `affinamento` ricreato da `main` per le prossime iterazioni, non pushato.
- `affinamento-pre-squash`: storia per iterazione, solo locale (backup).

## 3. In esecuzione

Niente. Ciclo `/loop /spirale` fermo: R03 (proposta LCA) in attesa di conferma.

## 4. File locali non versionati

- `.claude/scheduled_tasks.lock` (escluso in `.git/info/exclude`).
- `prototipi/007-pwa-offline/node_modules/` (in `.gitignore`; usato anche da P-008).
- Nessun segreto.

## 5. Prossimi passi

1. Confermare R03 (`docs/affinamento/revisioni/R03.md`).
2. Rilanciare `/loop /spirale` (o `/spirale`): scrive il piano delle change
   OpenSpec in `stato.md`.
3. Implementazione per change con OpenSpec.
4. In parallelo: impasto reale di teglia (U3) stampando
   `prototipi/009-foglio-registrazione/foglio.md`.

## 6. Decisioni prese

- D1 nessun backend; D2 programma fisso (utente); D3 impasto in grammi
  totali, frigo 4 °C impostabile (utente); soglia ±25% (utente).
- D4 k = 1,19 e D5 tempo equivalente Craig/Gänzle, dalla fonte primaria De
  Santis (U2 confermata).
- D6 staglio teglia all'uscita; D7 PWA statica senza framework; D8 staglio
  tonda all'uscita (senza frigo dopo 30 min), tolta la regola A − 6 h che
  sbagliava 15 righe De Santis su 21.
- D9 interfaccia web per smartphone, file statici senza server (utente).
- U5: il controllo min–max delle fonti usa la tolleranza ±25% (utente).

## 7. Problemi aperti esterni

- Nessuno; in attesa della conferma di R03.

## 8. Comandi per riprendere

```sh
cd /lab/lievitazione-maturazione-pizza
git switch affinamento
cat docs/affinamento/stato.md
cat docs/affinamento/revisioni/R03.md
prototipi/008-prova-completa/run.sh      # prova completa offline
claude   # poi: /loop /spirale
```
