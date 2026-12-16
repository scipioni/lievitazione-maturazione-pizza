#!/bin/sh
# P-014: prova a secco dell'esaminatore sui dati sintetici, poi i dati (solo R1, coerenza)
cd "$(dirname "$0")" || exit 1
node sintetiche.mjs > sintetiche.csv && node verifica.mjs sintetiche.csv
echo "--- dati"
node verifica.mjs
