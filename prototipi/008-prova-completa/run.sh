#!/bin/sh
# P-008: prova dall'inizio alla fine, offline, sul banco
set -e
cd "$(dirname "$0")"
[ -d ../007-pwa-offline/node_modules ] || (cd ../007-pwa-offline && npm install --silent)
python3 -m http.server 8766 -d app >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV' EXIT
sleep 1
node test.mjs
