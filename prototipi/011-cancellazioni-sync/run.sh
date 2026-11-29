#!/usr/bin/env bash
# P-011: un solo comando (Node 24, nessuna dipendenza)
set -euo pipefail
cd "$(dirname "$0")"
node prova.mjs
