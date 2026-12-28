#!/bin/sh
# P-018: curva del volume. Comando unico, senza rete; nulla resta in esecuzione.
set -e
cd "$(dirname "$0")"
node verifica.mjs
echo; echo '##### senza le 15 serie da equazione (non indipendenti)'
grep -v '^ucd-tab11' serie.csv > /tmp/p018-$$.csv
node verifica.mjs /tmp/p018-$$.csv; rm -f /tmp/p018-$$.csv
