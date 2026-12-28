#!/bin/sh
# P-020: temperatura al cuore. Comando unico, senza rete; una decina di minuti.
set -e
cd "$(dirname "$0")"
node serie.mjs
echo; echo '##### punti 2 e 3'
node desantis.mjs
