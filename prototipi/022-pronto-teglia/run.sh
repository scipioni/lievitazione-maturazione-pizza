#!/bin/sh
# P-022: codifica delle ricette e conti sul modello (secondi, nessuna rete)
cd "$(dirname "$0")" && { node conta.mjs && echo && node conto.mjs; } > output.txt && cat output.txt
