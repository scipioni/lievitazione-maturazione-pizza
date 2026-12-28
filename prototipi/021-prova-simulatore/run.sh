#!/bin/sh
# P-021: prova dall'inizio alla fine del simulatore su una copia di app/. Nulla resta in esecuzione.
set -e
cd "$(dirname "$0")"
TZ=Europe/Rome node prova.mjs
