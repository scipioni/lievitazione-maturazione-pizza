#!/bin/sh
# C18 prova-guida: comando unico, uscita in output.txt. Usa la rete (sito pubblicato) e una finestra Wayland (punto 4).
set -e
cd "$(dirname "$0")/../.."
node test/prova-guida/run.mjs 2>&1 | tee test/prova-guida/output.txt
