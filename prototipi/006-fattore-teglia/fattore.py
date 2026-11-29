# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""P-006: rapporto dose teglia osservata / modello tonda."""
import math, itertools

K = 1.189
AMB = [(18, 6, .38), (18, 24, .07), (20, 6, .29), (20, 8, .21), (20, 12, .13), (20, 24, .06),
       (22, 8, .16), (22, 12, .10), (22, 24, .04), (26, 6, .15), (26, 8, .11), (26, 24, .03)]

def craig(T):
    x = 45 - T
    return 0.02646 * x ** 2.037 * math.exp(-0.19896 * x)

def r(T):
    return craig(T) / craig(20)

C = math.exp(sum(math.log(d) + K * math.log(h * r(T)) for T, h, d in AMB) / len(AMB))

def modello(fasi):
    return C * sum(h * r(T) for T, h in fasi) ** -K

# ricette: nome, dose (min, centro, max), fasi con (T min, T max) e (ore min, ore max)
RIC = [
    ("N1 Trezzi", (0.5, 0.71, 1.0), [((20, 24), (2, 3)), ((4, 6), (24, 24)), ((20, 24), (4, 6))]),
    ("N2 PizzaeFocaccia", (0.5, 0.5, 0.5), [((3, 5), (24, 24)), ((21, 21), (2, 6))]),
    ("T4 APITER", (0.58, 0.58, 0.58), [((21, 23), (0.5, 1.5)), ((4, 4), (44, 44)), ((20, 24), (3, 4))]),
]
mid = lambda a: (a[0] + a[1]) / 2
rapporti = []
for nome, dose, fasi in RIC:
    fc = [(mid(t), mid(h)) for t, h in fasi]
    m = modello(fc); rr = dose[1] / m; rapporti.append(rr)
    # sensibilità: tutte le combinazioni degli estremi
    vals = []
    for combo in itertools.product(*[[(t[0], h[0]), (t[1], h[1]), (t[0], h[1]), (t[1], h[0])] for t, h in fasi]):
        mm = modello(list(combo))
        vals += [dose[0] / mm, dose[2] / mm]
    print(f"{nome}: fasi centrali {fc} → t_eq {sum(h*r(T) for T,h in fc):.1f} h, modello tonda {m:.3f}%, "
          f"osservato {dose[1]}%, rapporto {rr:.2f} (estremi {min(vals):.2f}–{max(vals):.2f})")
F = math.exp(sum(map(math.log, rapporti)) / len(rapporti))
print(f"max/min rapporti centrali = {max(rapporti)/min(rapporti):.2f}; F (media geometrica) = {F:.2f}")
for (nome, *_), rr in zip(RIC, rapporti):
    print(f"  {nome}: con F, errore {F/rr-1:+.0%}")
