#!/bin/sh
# P-019: da quando si misura il raddoppio. Comando unico, senza rete.
set -e
cd "$(dirname "$0")"
node verifica.mjs
# esplorazione (due letture); verifica.mjs impiega una ventina di minuti
echo; node esplorazione.mjs
