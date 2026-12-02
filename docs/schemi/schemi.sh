#!/bin/sh
# Rigenera la tavola A3 in PDF e controlla che resti di una pagina, senza testo troncato.
# Servono python3, chromium e pdfinfo (poppler).
set -e
cd "$(dirname "$0")"
pdf=impasto-pizza-spirale-A3.pdf
python3 a3.py
chromium --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf=$pdf a3.html 2>/dev/null
pagine=$(pdfinfo $pdf | awk '/^Pages:/{print $2}')
echo "$pdf: $pagine pagina/e"; [ "$pagine" = 1 ] || { echo "ERRORE: non sta in una pagina"; exit 1; }
# screenshot per il controllo a occhio (non versionato)
chromium --headless=new --disable-gpu --hide-scrollbars --window-size=1587,1122 --screenshot=prova-a3.png a3.html 2>/dev/null
# testo nascosto o colonne sotto il piè di pagina (lo script è in fondo a modello.html)
dom=$(chromium --headless=new --disable-gpu --window-size=1587,1122 --virtual-time-budget=3000 --dump-dom a3.html 2>/dev/null)
echo "$dom" | grep -q 'data-troncamenti=' || { echo "ERRORE: controllo dei troncamenti non eseguito"; exit 1; }
tagli=$(echo "$dom" | sed -n 's/.*data-troncamenti="\([^"]*\)".*/\1/p')
[ -z "$tagli" ] || { echo "ERRORE: testo troncato: $tagli (accorcia i testi in a3.py o modello.html)"; exit 1; }
