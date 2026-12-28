#!/usr/bin/env bash
# C21 prova-simulatore: comando unico, punti 0–7. L'uscita va in output.txt; con --ridotto solo a schermo e senza account.mjs.
# --sessione-come-cookie: correzione dichiarata nel design («Esito»); l'uscita del primo giro è in output-1-non-concluso.txt.
set -e -o pipefail
cd "$(dirname "$0")/../.."
export TZ=Europe/Rome LANG=it_IT.UTF-8
uscita=test/prova-simulatore/output.txt
[ "${1:-}" != --ridotto ] || uscita=/dev/null
CONGELATI="app server functions migrations"

punto0() { # stampa e controlla lo stato del prodotto
  local diff extra
  diff=$(git diff cef87ca -- $CONGELATI) || return 1
  extra=$(git ls-files --others --exclude-standard -- $CONGELATI) || return 1
  echo "$1: $(date '+%Y-%m-%d %H:%M:%S %Z'), commit $(git rev-parse --short HEAD)"
  echo "git diff cef87ca -- $CONGELATI: ${diff:-vuoto}"
  echo "file non tracciati: ${extra:-nessuno}"
  [ -z "$diff$extra" ]
}
prova() {
  local esito=0
  punto0 inizio || esito=1
  timeout -k 20 1500 node test/prova-simulatore/prova.mjs "$@" || { echo "prova.mjs: uscita $?"; esito=1; }
  if [ "${1:-}" != --ridotto ]; then
    echo; echo "== Punto 7: account.mjs"
    timeout -k 20 600 node test/prova-simulatore/account.mjs --sessione-come-cookie || { echo "account.mjs: uscita $?"; esito=1; }
  fi
  echo; punto0 fine || esito=1
  echo "cartelle rimaste: $(find /tmp -maxdepth 1 -name 'c21-*' | tr '\n' ' ')"
  echo "USCITA: $esito"
  return $esito
}
prova "$@" 2>&1 | tee "$uscita"
