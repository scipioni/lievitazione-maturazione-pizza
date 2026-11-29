# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""P-003: tempo equivalente a 20 °C + dose = C * t_eq^-k (k da P-002)."""
import math

K = 1.189  # P-002
TREF = 20.0
# solo ambiente, De Santis M1–M6: (T, ore, dose % fresco)
AMB = [(18, 6, .38), (18, 24, .07), (20, 6, .29), (20, 8, .21), (20, 12, .13), (20, 24, .06),
       (22, 8, .16), (22, 12, .10), (22, 24, .04), (26, 6, .15), (26, 8, .11), (26, 24, .03)]
# frigo poi ambiente, De Santis M7–M9: ([(T, ore), ...], dose)
FRI = [([(4, 18), (18, 6)], .27), ([(4, 18), (20, 6)], .21), ([(4, 18), (22, 6)], .16),
       ([(4, 40), (18, 8)], .16), ([(4, 40), (20, 8)], .12), ([(4, 40), (22, 8)], .10),
       ([(4, 64), (18, 8)], .13), ([(4, 64), (20, 8)], .10), ([(4, 64), (22, 8)], .08)]
# Craig K2–K3, istantaneo -> fresco x3 (controllo secondario; ambiente ~21 °C)
CRAIG = [([(21, 2), (4, 48), (21, 3)], .23), ([(21, 1), (4, 72), (21, 3)], .18)]

def craig_rate(T):  # Gänzle/Craig, x = 45 - T
    x = 45 - T
    return 0.02646 * x ** 2.037 * math.exp(-0.19896 * x)

def r_q10(q10):
    return lambda T: q10 ** ((T - TREF) / 10)

def r_craig(T):
    return craig_rate(T) / craig_rate(TREF)

def fit_C(r):  # C in log-medie sulle righe solo ambiente
    return math.exp(sum(math.log(d) + K * math.log(h * r(T)) for T, h, d in AMB) / len(AMB))

def dose(C, r, fasi):
    return C * sum(h * r(T) for T, h in fasi) ** -K

def errori(C, r, righe):
    return [dose(C, r, f) / d - 1 for f, d in righe]

def report(nome, r):
    C = fit_C(r)
    ea = errori(C, r, [([(T, h)], d) for T, h, d in AMB])
    ef = errori(C, r, FRI)
    ec = errori(C, r, CRAIG)
    print(f"\n== {nome}: r(4)/r(20) = {r(4):.3f}, r(26)/r(20) = {r(26):.2f}")
    print(f"  ambiente: errore max {max(map(abs, ea)):.1%}")
    for (f, d), e in zip(FRI, ef):
        print(f"  frigo {f}: dose {d:.2f} modello {dose(C, r, f):.3f} errore {e:+.1%}")
    print(f"  frigo: errore max {max(map(abs, ef)):.1%}")
    print("  Craig: " + ", ".join(f"{e:+.0%}" for e in ec))
    return max(map(abs, ea)), max(map(abs, ef))

# A: Q10 stimato su ambiente (griglia)
best = min((sum((math.log(dose(fit_C(r_q10(q)), r_q10(q), [(T, h)])) - math.log(d)) ** 2 for T, h, d in AMB), q)
           for q in [1.5 + i * 0.01 for i in range(400)])
qA = best[1]
print(f"Q10 stimato su righe solo-ambiente: {qA:.2f}")
report(f"A  Q10={qA:.2f}", r_q10(qA))
report("B  Craig/Gänzle", r_craig)
# C: diagnostico, rapporto frigo libero
def r_free(f4):
    return lambda T: f4 if T == 4 else r_q10(qA)(T)
bestC = min((max(map(abs, errori(fit_C(r_free(f)), r_free(f), FRI))), f) for f in [0.01 + i * 0.001 for i in range(300)])
report(f"C  r(4) libero = {bestC[1]:.3f}", r_free(bestC[1]))
