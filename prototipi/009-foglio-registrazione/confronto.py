# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""P-009: errore del modello da un foglio di registrazione compilato (JSON).

Ore espresse come ore dall'ingresso in frigo (0 = frigo). Fasi ambiente come
lista di [ora_inizio, T] (la T vale fino alla lettura successiva).
errore dose = (t_eq previsto / t_eq osservato)^K - 1  (D4, D5)
"""
import json, math, sys

K = 1.189

def craig(T):
    x = 45 - T
    return 0.02646 * x ** 2.037 * math.exp(-0.19896 * x)

def r(T):
    return craig(T) / craig(20)

def teq_ambiente(letture, fino):
    """letture: [[ora, T], ...] in ordine; integra fino all'ora 'fino'."""
    tot = 0.0
    for i, (h, T) in enumerate(letture):
        fine = letture[i + 1][0] if i + 1 < len(letture) else fino
        fine = min(fine, fino)
        if fine > h:
            tot += (fine - h) * r(T)
    return tot

def confronta(f):
    p = f["piano"]
    hf = f["uscita"]                       # ore reali in frigo
    frigo = hf * r(f["T_frigo_misurata"])
    previsto = p["ore_frigo"] * r(p["T_frigo"]) + p["ore_ambiente"] * r(p["T_ambiente"])
    forno_prev = p["ore_frigo"] + p["ore_ambiente"]
    if f.get("raddoppio") is None:
        return {"stato": "non pronto", "volume_al_forno": f.get("volume_al_forno"),
                "errore_dose": "negativo, non quantificabile senza l'ora del raddoppio"}
    osservato = frigo + teq_ambiente(f["ambiente"], f["raddoppio"])
    e = (previsto / osservato) ** K - 1
    return {"stato": "pronto", "t_eq_previsto": round(previsto, 3), "t_eq_osservato": round(osservato, 3),
            "errore_dose_%": round(100 * e, 1), "errore_ora_h": round(f["raddoppio"] - forno_prev, 2),
            "entro_25%": abs(e) <= 0.25, "entro_1h": abs(f["raddoppio"] - forno_prev) <= 1}

for path in sys.argv[1:]:
    print(path, json.dumps(confronta(json.load(open(path))), ensure_ascii=False))
