#!/usr/bin/env bash
# P-012: un solo comando (Node 24 con node:sqlite, nessuna dipendenza)
set -euo pipefail
cd "$(dirname "$0")"
node prova.mjs
