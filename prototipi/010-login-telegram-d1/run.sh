#!/usr/bin/env bash
# P-010: un solo comando. Richiede Node 24; scarica wrangler 4.169.1 nella cartella.
set -euo pipefail
cd "$(dirname "$0")"
export WRANGLER_SEND_METRICS=false
[ -d node_modules ] || npm install --silent --no-audit --no-fund
printf 'TG_CLIENT_ID=123456\nTG_CLIENT_SECRET=segreto-di-prova\nTG_BASE=http://127.0.0.1:8799\nTG_ISSUER=http://127.0.0.1:8799\n' > .dev.vars
rm -rf .wrangler
npx wrangler d1 execute impasto --local --file schema.sql > /dev/null
node finto-telegram.mjs & M=$!
npx wrangler pages dev --port 8788 --ip 127.0.0.1 > wrangler.log 2>&1 & W=$!
trap 'kill $M $W 2>/dev/null; wait 2>/dev/null' EXIT
for i in $(seq 60); do curl -sf http://127.0.0.1:8788/ > /dev/null && break; sleep 0.5; done
node prova.mjs
