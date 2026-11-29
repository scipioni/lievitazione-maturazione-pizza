#!/bin/sh
# P-007: server statico, test offline con Playwright, poi spegne il server
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm install --silent
python3 -m http.server 8765 -d app >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV' EXIT
sleep 1
node test.mjs
node install.mjs
