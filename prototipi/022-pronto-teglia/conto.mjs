// P-022: conti fuori dal verdetto sul «pronto» della teglia. Uso: node conto.mjs
import { C, K, TIPI, velocita } from '../../app/modello.js';

const programmi = [
  ['N1 Trezzi', [[22, 2.5], [5, 24], [22, 5]]],
  ['N2 PizzaeFocaccia', [[4, 24], [21, 4]]],
  ['T4 APITER', [[22, 1], [4, 44], [22, 3.5]]],
];
for (const f of [24, 48]) for (const a of [3, 4, 6]) for (const T of [20, 24]) programmi.push([`${f} h a 4 °C + ${a} h a ${T} °C`, [[4, f], [T, a]]]);

const FATT = [2.1, 3.6, 5.7], ESP = [K, 1.58];
const durata = (p) => p.reduce((s, [, h]) => s + h, 0);
/** t_eq a t ore da fine impasto; oltre la fine vale l'ultima temperatura. */
const teq = (p, t) => {
  let s = 0, resta = t;
  p.forEach(([T, h], i) => { const d = i === p.length - 1 ? resta : Math.min(resta, h); s += Math.max(0, d) * velocita(T); resta -= d; });
  return s;
};
/** Gas in volumi di impasto: 1 (cioè 2×) all'ora del forno con la dose della tonda (D25, D27), F volte con quella della teglia. */
const gas = (p, F, m, t) => F * (teq(p, t) / teq(p, durata(p))) ** m;
const ora = (f, bersaglio, da, a) => { // prima ora in cui f(t) >= bersaglio
  if (f(da) >= bersaglio) return da;
  if (f(a) < bersaglio) return null;
  for (let i = 0; i < 60; i++) { const c = (da + a) / 2; if (f(c) >= bersaglio) a = c; else da = c; }
  return a;
};
const n = (x, d = 1) => (x == null ? '  mai' : x.toFixed(d).padStart(5));

console.log(`k = ${K}, C = ${C.toFixed(3)}, F dell'app = ${TIPI.teglia.fattore}; ore relative alla stesura (forno − 1 h); staglio all'uscita dal frigo`);
console.log('gas = F·(t_eq/t_eq al forno)^m; "tolto": lo staglio toglie tutto il gas; "tenuto": nessuno\n');
const riass = [];
for (const m of ESP) for (const F of FATT) {
  const r = { m, F, a: [], tolto: [], tenuto: [], oraT: [], oraK: [] };
  console.log(`m = ${m}, F = ${F}\n${'programma'.padEnd(26)} 2x da impasto | panetto alla stesura: tolto tenuto | ora del suo 2x: tolto tenuto`);
  for (const [nome, p] of programmi) {
    const fine = durata(p), stes = fine - 1, stag = fine - p.at(-1)[1], g = (t) => gas(p, F, m, t), gs = g(stag);
    const a = ora(g, 1, 0, fine + 24);
    const tolto = (t) => 1 + g(t) - gs, tenuto = (t) => (1 + g(t)) / (1 + gs);
    const oT = ora(tolto, 2, stag, fine + 24), oK = ora(tenuto, 2, stag, fine + 24);
    const v = [a - stes, tolto(stes), tenuto(stes), oT == null ? null : oT - stes, oK == null ? null : oK - stes];
    r.a.push(v[0]); r.tolto.push(v[1]); r.tenuto.push(v[2]); r.oraT.push(v[3]); r.oraK.push(v[4]);
    console.log(`${nome.padEnd(26)} ${n(v[0])} h${a <= stag ? ' (in frigo)' : '           '}| ${n(v[1], 2)} ${n(v[2], 2)} | ${n(v[3])} ${n(v[4])}`);
  }
  riass.push(r); console.log();
}
const est = (v, d) => { const w = v.filter((x) => x != null); return `${Math.min(...w).toFixed(d)} … ${Math.max(...w).toFixed(d)}`; };
console.log('Riassunto (15 programmi)');
for (const r of riass) console.log(`m ${r.m} F ${r.F}: (a) 2x da impasto prima della stesura in ${r.a.filter((x) => x < 0).length}/15, ore ${est(r.a, 1)}; (b) panetto alla stesura tolto ${est(r.tolto, 2)}, tenuto ${est(r.tenuto, 2)}; suo 2x entro 1 h dalla stesura: tolto ${r.oraT.filter((x) => x != null && Math.abs(x) <= 1).length}/15, tenuto ${r.oraK.filter((x) => x != null && Math.abs(x) <= 1).length}/15; ore tolto ${est(r.oraT, 1)}, tenuto ${est(r.oraK, 1)}`);

console.log('\n(c) stima dell\'errore di dose se "pronto" è il doppio dei panetti alla stesura (gas tolto, k = m = 1.189)');
console.log('    app: (t_eq prev/t_eq oss)^k − 1, all\'ora del forno come fa l\'app; panetti: (G_prev − G_s)/(G_oss − G_s) − 1, all\'ora della stesura');
for (const d of [-2, -1, -0.5, 0.5, 1, 2]) {
  const app = [], pan = []; let vuote = 0;
  for (const [, p] of programmi) {
    const fine = durata(p), stes = fine - 1, stag = fine - p.at(-1)[1], G = (t) => teq(p, t) ** K;
    app.push((teq(p, fine) / teq(p, fine + d)) ** K - 1);
    if (stes + d <= stag + 1e-9) { vuote++; continue; }
    pan.push((G(stes) - G(stag)) / (G(stes + d) - G(stag)) - 1);
  }
  console.log(`  scarto ${String(d).padStart(4)} h: app ${est(app.map((x) => 100 * x), 0)} % | panetti ${pan.length ? est(pan.map((x) => 100 * x), 0) : '–'} % | celle senza senso ${vuote}/15`);
}
