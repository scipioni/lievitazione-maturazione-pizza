"""Genera la tavola A3 «come Spirale ha guidato la progettazione» (a3.html, poi PDF con schemi.sh).

I conteggi vengono da docs/ e prototipi/; i testi delle schede sono scritti a mano qui sotto
e vanno riletti quando cambiano specifica, stato o diario.
"""
import datetime, html, pathlib, re, subprocess

qui = pathlib.Path(__file__).resolve().parent
repo = qui.parents[1]
leggi = lambda p: (repo / p).read_text()

# ---------- conteggi ricavati dai file ----------
arch = leggi("docs/architettura.md")
stato = leggi("docs/affinamento/stato.md")
archivio = leggi("docs/affinamento/stato-archivio.md")
bozza = re.search(r"bozza (\d+)", arch).group(1)
iterazioni = re.search(r"Iterazioni eseguite: (\d+)", stato).group(1)
n_proto = len([p for p in (repo / "prototipi").iterdir() if p.is_dir()])
n_dec = len(set(re.findall(r"^\| (D\d+) \|", arch, re.M)))
n_rev = len(list((repo / "docs/affinamento/revisioni").glob("R*.md")))
n_dom = len(set(re.findall(r"^\| (U\d+) \|", stato + archivio, re.M)))
questioni = {}
for riga in (archivio + "\n" + stato).splitlines():  # stato.md per ultimo: vince lo stato corrente
    celle = [c.strip() for c in riga.strip().strip("|").split("|")]
    if len(celle) == 10 and re.fullmatch(r"Q\d+", celle[0]):
        questioni[celle[0]] = celle[8]
conta_q = lambda s: sum(v == s for v in questioni.values())
change = re.findall(r"^\| (C\d+) \| `([a-z0-9-]+)`.*\| ([^|]+) \|$", stato, re.M)
assert change, "piano delle change non trovato in stato.md"
n_change = len(change)
n_arch = sum(c[2].strip().startswith("archiviata") for c in change)
n_test = sum(len(re.findall(r"^\s*(?:test|it)\(", f.read_text(), re.M)) for f in (repo / "test").glob("*.test.mjs"))
MESI = "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split()
oggi = datetime.date.today()
data = f"{oggi.day} {MESI[oggi.month - 1]} {oggi.year}"

# ---------- catena delle evidenze: una riga per prototipo ----------
# (id, tipo, verdetto, questione, cosa ha misurato, cosa ha cambiato nella specifica, dove sta nel prodotto)
PROTO = [
 ("P-001", "ricerca", "parziale", "Q1 · RE 9",
  "<b>Banco di riferimento</b>: 49 dati da 15 fonti. Le fonti pubblicate concordano tra loro solo entro un fattore ≈ 2.",
  "Il ±25% si misura contro una <b>fonte primaria</b> (tabella De Santis, U2). Sale, olio, idratazione e conversioni dei lieviti con fonte (§5, §6).",
  "valori predefiniti per tipo, conversioni 1 : 0,4 : 0,33 · <code>modello.js</code> · C1"),
 ("P-002", "prototipo", "parziale", "Q3 · RE 6",
  "<b>Dose × tempo<sup>k</sup> ≈ costante</b>: k = 1,19, errore massimo 5,9% su 12 punti. Nelle altre fonti k vale 1,44–1,62.",
  "<b>D4</b>. Il k non si trasferisce tra fonti: vale quello della fonte primaria.",
  "dose = C · t_eq<sup>−1,19</sup> · <code>modello.js</code> · C1"),
 ("P-003", "prototipo", "confermata", "Q2 · RE 6",
  "<b>Frigo + ambiente come tempo equivalente a 20 °C</b> (curva Gänzle/Craig): entro il 12,6% senza tarature. Un Q10 unico sbaglia fino al 49%.",
  "<b>D5</b>. Scartata la regola «doppio ogni 10 °C»; la temperatura del frigo diventa un ingresso.",
  "<code>velocita(T)</code> e t_eq · <code>modello.js</code> · C1"),
 ("P-004", "ricerca", "parziale", "Q8 · RE 6",
  "<b>Orari di staglio e stesura</b> da 41 ricette: teglia stagliata all'uscita dal frigo in 8 fonti su 9; tonda e stesura non decidibili dalle fonti.",
  "<b>D6</b>. Per tonda e stesura si chiede la pratica dell'utente (U4). Avvisi su ore minime e cuore a 15–19 °C (§7).",
  "sequenza oraria e avvisi · <code>modello.js</code> · C1"),
 ("P-005", "ricerca", "parziale", "Q15 · RE 6",
  "<b>Banco della teglia</b>: cercando in modo mirato restano solo 3 ricette complete.",
  "Riferimento della teglia = le 3 ricette più un <b>impasto reale</b> dell'utente (U3), ancora da fare.",
  "il piano della teglia dichiara l'incertezza (P6) · C1"),
 ("P-006", "prototipo", "smentita", "Q14 · RE 4",
  "<b>Un fattore unico teglia/tonda?</b> No: le tre ricette stanno da 2,1 a 5,7 volte il modello della tonda.",
  "§5: ×3,6 (media geometrica) solo <b>provvisorio</b>, con incertezza dichiarata fino all'impasto reale.",
  "fattore teglia provvisorio · <code>modello.js</code> · C1"),
 ("P-007", "prototipo", "confermata", "Q11 · RE 2",
  "<b>PWA statica offline</b>: 2,3 KB, installabile su Chromium, nessun host esterno.",
  "<b>D7</b>. Note per l'implementazione: cache versionata e pulita, icona per iOS. Nuova voce: telefono vero (Q17).",
  "<code>sw.js</code>, manifest, icone · C3, C6"),
 ("P-008", "prototipo", "parziale", "Q13 · RE 6",
  "<b>Prova dall'inizio alla fine</b>: 49 casi offline. La regola «A − 6 h» sbaglia 15 righe su 21; un caso esce dal min–max del 10%.",
  "<b>D8</b>: staglio della tonda all'uscita dal frigo (27 casi su 28 entro 1 h). Criterio riletto con U5; LCA 4 con rischio accettato (U8).",
  "banco nei test del modello; prova ripetuta sul prodotto · C1, C3"),
 ("P-009", "ricerca", "confermata", "Q18 · RE 4",
  "<b>Foglio per l'impasto reale</b>: errore della dose = (t_eq previsto / t_eq osservato)<sup>k</sup> − 1.",
  "§0: la verifica definitiva è l'impasto reale, misurato così. La formula entra in <b>D14</b>.",
  "osservazioni e stima dell'errore · <code>ricette.js</code> · C4"),
 ("P-010", "ricerca e prototipo", "confermata", "Q21 · RE 6",
  "<b>Accesso con Telegram</b>: il widget con hash è ormai legacy; ora OpenID Connect (codice + PKCE, RS256 via JWKS). Sessioni opache in D1.",
  "<b>D16</b>. P1 e P2 riformulati, nuova §9 (server dell'account). Nuove voci Q23, Q24.",
  "<code>server/auth.js</code>, <code>functions/api/auth/</code> · C9"),
 ("P-011", "prototipo", "smentita", "Q23 · RE 4 · A",
  "<b>Cancellazioni e rinomine</b>: l'invio unico supera 1 MB; con il nome come chiave una cancellazione torna. Tre revisori, 400 simulazioni.",
  "<b>D18</b>: id stabile, «vince l'ultimo», date di cancellazione. D13 e D17 riviste; la change si divide in C8 e C9.",
  "<code>unione.js</code>, lo stesso modulo su telefono e server · C8"),
 ("P-012", "ricerca e prototipo", "parziale", "Q24 · RE 4 · A",
  "<b>Trasporto</b>: converge con orologi sfasati di ±24 h e risposte perse. 2 approcci su 3 cadono sui controesempi dei revisori. CPU entro 10 ms non garantita.",
  "<b>D17</b>: pezzi ≤ 128 KB, cursore, epoca, budget, rifiuti per ricetta. CPU reale da misurare (Q27); rischio accettato U11.",
  "<code>sincronia.js</code>, <code>server/sync.js</code> · C9"),
]
assert len(PROTO) == n_proto, f"prototipi nella tavola {len(PROTO)}, in prototipi/ {n_proto}: aggiorna PROTO"
verdetti = {v: sum(p[2] == v for p in PROTO) for v in ("confermata", "parziale", "smentita")}
CLV = {"confermata": "v-ok", "parziale": "v-par", "smentita": "v-no"}
catena = "\n".join(
    f'<div class="r {CLV[v]}"><div class="q"><b>{pid}</b><span class="pill">{v}</span><span class="m">{tipo}<br>{q}</span></div>'
    f'<div>{mis}</div><div class="fr">{spec}</div><div class="fr">{prod}</div></div>'
    for pid, tipo, v, q, mis, spec, prod in PROTO)

# ---------- linea del tempo: iterazioni e traguardi ----------
# (classe, etichetta, riga 1, riga 2)
TEMPO = [
 ("g", "28 novembre 2026"),
 ("n", "1", "avvio", "Q1–Q13"),
 ("v-par", "2", "P-001", "banco"),
 ("v-par", "3", "P-002", "D4"),
 ("v-ok", "4", "P-003", "D5"),
 ("rev", "5", "coerenza", "R01"),
 ("v-par", "6", "P-004", "D6"),
 ("v-par", "7", "P-005", "teglia"),
 ("v-no", "8", "P-006", "×3,6 provv."),
 ("v-ok", "9", "P-007", "D7"),
 ("rev", "10", "coerenza", "R02"),
 ("tr", "LCO"),
 ("v-par", "11", "P-008", "D8"),
 ("g", "29 novembre 2026"),
 ("rev", "12", "impegno", "R03 · D9"),
 ("v-ok", "13", "P-009", "foglio"),
 ("rev", "14", "piano", "D10 D11"),
 ("tr", "LCA"),
 ("impl", "OpenSpec", "C1–C7", "online · I1 · D12–D15"),
 ("v-ok", "15", "P-010", "D16 · I2"),
 ("rev", "16", "coerenza", "R04"),
 ("v-no", "17", "P-011", "D18"),
 ("v-par", "18", "P-012", "D17"),
 ("tr", "IOC base"),
 ("tr", "LCA di I2"),
 ("impl", "OpenSpec", "C8 · C9", "account pubblicato"),
]
def cella(t):
    if t[0] == "g": return f'<div class="giorno"><span>{t[1]}</span></div>'
    if t[0] == "tr": return f'<div class="tr"><span>{t[1]}</span></div>'
    return f'<div class="it {t[0]}"><span class="n">{t[1]}</span><b>{t[2]}</b><span class="m">{t[3]}</span></div>'
tempo = "\n".join(cella(t) for t in TEMPO)
assert sum(t[1].isdigit() for t in TEMPO) == int(iterazioni), "iterazioni nella linea del tempo diverse da stato.md: aggiorna TEMPO"

pagina = (qui / "modello.html").read_text()
valori = dict(bozza=bozza, data=data, iterazioni=iterazioni, n_proto=n_proto, n_dec=n_dec, n_rev=n_rev, n_dom=n_dom,
              n_q=len(questioni), q_chiuse=conta_q("chiusa"), q_aperte=conta_q("aperta"), q_rinviate=conta_q("rinviata"),
              n_change=n_change, n_arch=n_arch, n_test=n_test, v_ok=verdetti["confermata"], v_par=verdetti["parziale"],
              v_no=verdetti["smentita"], catena=catena, tempo=tempo)
for k, v in valori.items():
    pagina = pagina.replace("@@" + k + "@@", str(v))
resto = re.findall(r"@@\w+@@", pagina)
assert not resto, f"segnaposto non sostituiti: {resto}"
(qui / "a3.html").write_text(pagina)
print(f"a3.html: bozza {bozza}, {iterazioni} iterazioni, {n_proto} prototipi, {len(questioni)} questioni, {n_dec} decisioni, {n_test} test")
