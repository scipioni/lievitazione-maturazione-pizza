# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""P-002: fit log(dose) = a(T) - k*log(h), un k comune, sulle righe De Santis solo-ambiente."""
import math

# (T °C, ore, % lievito fresco) — De Santis M1–M6, banco.md (P-001)
DS = [(18, 6, .38), (18, 24, .07),
      (20, 6, .29), (20, 8, .21), (20, 12, .13), (20, 24, .06),
      (22, 8, .16), (22, 12, .10), (22, 24, .04),
      (26, 6, .15), (26, 8, .11), (26, 24, .03)]
# altre fonti: (nome, T, ore corte, dose corta, ore lunghe, dose lunga)
ALTRE = [("AVPN", 23, 8, 0.088, 24, 0.018), ("Craig", 22, 12, 0.12, 24, 0.039)]

temps = sorted({t for t, _, _ in DS})
# minimi quadrati: k comune = somma pesata entro gruppi (regressione con effetti fissi)
num = den = 0.0
for T in temps:
    g = [(math.log(h), math.log(d)) for t, h, d in DS if t == T]
    mx = sum(x for x, _ in g) / len(g); my = sum(y for _, y in g) / len(g)
    num += sum((x - mx) * (y - my) for x, y in g); den += sum((x - mx) ** 2 for x, _ in g)
k = -num / den
a = {T: sum(math.log(d) + k * math.log(h) for t, h, d in DS if t == T) /
        sum(1 for t, *_ in DS if t == T) for T in temps}
print(f"k comune = {k:.3f}")
emax = 0
for t, h, d in DS:
    p = math.exp(a[t] - k * math.log(h)); e = p / d - 1; emax = max(emax, abs(e))
    print(f"  T={t} h={h:>2} dose={d:.3f} modello={p:.3f} errore={e:+.1%}")
print(f"errore massimo De Santis = {emax:.1%}")
# k per singola temperatura, per vedere se varia
for T in temps:
    g = [(h, d) for t, h, d in DS if t == T]
    (h1, d1), (h2, d2) = g[0], g[-1]
    print(f"  k locale a {T} °C ({h1}->{h2} h) = {math.log(d1/d2)/math.log(h2/h1):.2f}")
for n, T, h1, d1, h2, d2 in ALTRE:
    oss = d2 / d1; prev = (h1 / h2) ** k
    print(f"{n}: rapporto osservato {oss:.3f}, previsto {prev:.3f}, scarto {prev/oss-1:+.1%}, k fonte = {math.log(d1/d2)/math.log(h2/h1):.2f}")
