#!/bin/sh
# P-016: fasi e guida in tempo reale. Comando unico; nulla resta in esecuzione.
set -e
cd "$(dirname "$0")"
echo '== punti 1 e 2 (esaminatore, varianti sbagliate)'; TZ=Europe/Rome node verifica.mjs --varianti
echo '== punto 3 (copia di app/ con la guida, Chromium, orologio finto)'; node prova-pagina.mjs
for v in senza-timer senza-salvataggio ora-ingenua; do echo "== punto 3, variante $v (deve fallire)"; node prova-pagina.mjs --variante=$v | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);console.log(JSON.stringify({variante:j.variante,ok:j.ok,falliti:Object.keys(j.esiti).filter(k=>j.esiti[k]!==true)}))})'; done
echo '== punto 5 (.ics letto da icalendar)'; node scrivi-ics.mjs && uv run -q controlla_ics.py h1.ics h1-guasto.ics h1-attesi.json
echo '== punto 6 (Wake Lock, Chromium con finestra)'; node prova-wakelock.mjs
