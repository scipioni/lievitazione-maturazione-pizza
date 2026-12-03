#!/bin/sh
# P-013: comando unico. Node 24, nessuna dipendenza.
cd "$(dirname "$0")" && node verifica.mjs | tee output.txt
