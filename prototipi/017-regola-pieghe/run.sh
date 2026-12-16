#!/bin/sh
# P-017: regola di puntata e pieghe. Node 24, nessuna dipendenza.
set -e
cd "$(dirname "$0")"
echo "== criterio congelato: impronta di criterio-congelato.md e differenza con ESITO.md (solo la forma della regola)"
atteso=$(cut -d' ' -f1 criterio.sha256)
reale=$(sha256sum criterio-congelato.md | cut -d' ' -f1)
echo "atteso $atteso"; echo "reale  $reale"; [ "$atteso" = "$reale" ] && echo "uguale"
awk '{print} /^voce Q o un rischio da accettare\); non concluso se il punto 1 fallisce\.$/{exit}' ESITO.md | sed -E 's/\| (sì|no) \|$/| |/' | diff criterio-congelato.md - || true
echo "== prova a secco dell'esaminatore (dati finti)"
node finti.mjs
echo "== punti 1-3 (dati.csv)"
node verifica.mjs dati.csv
echo "== punto 4 (passi di P-016)"
node banco.mjs
