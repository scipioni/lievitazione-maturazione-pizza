// P-020, punti 2 e 3: il transitorio termico entra nel t_eq (H2) o no (H1)?
import { K as Kapp, C as Capp, velocita, calcola, DE_SANTIS } from '../../app/modello.js';
import { corpo, DT } from './termico.mjs';
const FRIGO = [[18, 6, [0.27, 0.21, 0.16]], [40, 8, [0.16, 0.12, 0.10]], [64, 8, [0.13, 0.10, 0.08]]]
  .flatMap(([f, a, d]) => [18, 20, 22].map((T, i) => ({ f, a, T, d: d[i] })));
const AMB = DE_SANTIS.map(([T, h, d]) => ({ f: 0, a: h, T, d }));
const L = 0.33, hF = process.argv[2] ? [+process.argv[2]] : [5, 10, 15], hA = process.argv[3] ? [+process.argv[3]] : [5, 10, 15];

function fase(b, Ta, ore) { let e = 0; const n = Math.round(ore * 3600 / DT); for (let i = 0; i < n; i++) e += b.passo(Ta); return e; }
const palla = (v, T0) => corpo({ massa: 0.25, alto: 0.04, k: L, h: v.ha, T0 });
const massa = (v, h, T0) => corpo({ massa: v.m, alto: v.alto, k: L, h, T0 });
function teq2(r, v) { // t_eq con il calore; impasto in massa, poi panielli
  let e = 0, T;
  if (r.f) { const b = massa(v, v.hf, v.T0); e += fase(b, r.Tf ?? 4, r.f); T = b.media(); return e + fase(palla(v, T), r.T, r.a); }
  const b = massa(v, v.ha, v.T0); e += fase(b, r.T, 0.5); T = b.media(); return e + fase(palla(v, T), r.T, r.a - 0.5);
}
const teq1 = (r) => r.f * velocita(r.Tf ?? 4) + r.a * velocita(r.T);
function stima(t, d) { const x = t.map(Math.log), y = d.map(Math.log), n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n;
  const K = -x.reduce((s, xi, i) => s + (xi - mx) * (y[i] - my), 0) / x.reduce((s, xi) => s + (xi - mx) ** 2, 0); return { K, C: Math.exp(my + K * mx) }; }
const pred = (p, t) => p.C * t ** -p.K;
const rms = (p, t, d) => Math.sqrt(t.reduce((s, x, i) => s + Math.log(pred(p, x) / d[i]) ** 2, 0) / t.length);
const mass = (p, t, d) => 100 * Math.max(...t.map((x, i) => Math.abs(pred(p, x) / d[i] - 1)));
let seme = 20261227; const caso = () => { seme = (seme * 1664525 + 1013904223) % 4294967296; return seme / 4294967296; };
const rumore = (d) => d.map((x) => x + (caso() - 0.5) * 0.01);
const giudica = (a, f, dA, dF) => { const e = [0, 1].map((i) => rms(stima(a[i], dA), f[i], dF)); return e[0] < e[1] ? 1 : 2; };
const giudizio = (a, f, dA, dF) => { let n1 = 0; for (let i = 0; i < 1000; i++) if (giudica(a, f, rumore(dA), rumore(dF)) === 1) n1++; return n1 / 1000; };
const chi = (q) => (q >= 0.95 ? 'H1' : q <= 0.05 ? 'H2' : 'pari');

const dA = AMB.map((r) => r.d), dF = FRIGO.map((r) => r.d), a1 = AMB.map(teq1), f1 = FRIGO.map(teq1), p1 = stima(a1, dA);
console.log('H1: K', p1.K.toFixed(3), 'C', p1.C.toFixed(3), '| ambiente max', mass(p1, a1, dA).toFixed(1) + '%', '| frigo rms', rms(p1, f1, dF).toFixed(3), 'max', mass(p1, f1, dF).toFixed(1) + '%');
const app = { K: Kapp, C: Capp }; console.log("H1 con le costanti dell'app: frigo rms", rms(app, f1, dF).toFixed(3), 'max', mass(app, f1, dF).toFixed(1) + '%');
const VAR = []; for (const m of [1, 2, 5]) for (const alto of [0.08, 0.12]) for (const T0 of [22, 24, 26]) for (const hf of hF) for (const ha of hA) VAR.push({ m, alto, T0, hf, ha });
const conta = {}; const ris = [];
for (const v of VAR) {
  const a2 = AMB.map((r) => teq2(r, v)), f2 = FRIGO.map((r) => teq2(r, v)), p2 = stima(a2, dA), ma = mass(p2, a2, dA);
  const arr = (x) => Math.max(0.01, Math.round(x * 100) / 100);
  const s1 = chi(giudizio([a1, a2], [f1, f2], a1.map((t) => arr(pred(p1, t))), f1.map((t) => arr(pred(p1, t)))));
  const s2 = chi(giudizio([a1, a2], [f1, f2], a2.map((t) => arr(pred(p2, t))), f2.map((t) => arr(pred(p2, t)))));
  const dist = s1 === 'H1' && s2 === 'H2', q = giudizio([a1, a2], [f1, f2], dA, dF);
  const esito = ma > 10 ? 'esclusa (ambiente ' + ma.toFixed(1) + '%)' : !dist ? 'non distinguibile' : 'vince ' + chi(q);
  const k = ma > 10 ? 'esclusa' : esito; conta[k] = (conta[k] ?? 0) + 1;
  ris.push({ v, p2, esito, rms2: rms(p2, f2, dF) });
  console.log(JSON.stringify(v), '| K', p2.K.toFixed(3), 'C', p2.C.toFixed(3), '| amb max', ma.toFixed(1) + '%', '| frigo rms', rms(p2, f2, dF).toFixed(3), 'max', mass(p2, f2, dF).toFixed(1) + '%', '| finte', s1, s2, '| H1 vince nel', (100 * q).toFixed(0) + '%', '|', esito);
}
console.log('varianti', VAR.length, JSON.stringify(conta));

console.log('== punto 3 (riportato): ora del 2x H2 meno H1, h, stessa dose; massa 1 e 2 kg');
const per = {};
for (const { v, p2 } of ris.filter((x) => x.v.m <= 2 && x.v.alto === 0.08)) for (const f of [12, 24, 48, 72]) for (const a of [4, 6, 8]) for (const T of [18, 22, 26]) {
  const c = calcola({ tipo: 'tonda', impasto: 1000 * v.m, idratazione: 65, tAmbiente: T, oreFrigo: f, tFrigo: 4, oreAmbiente: a }), dose = c.percentuali.lievito;
  if (dose < 0.03 || dose > 0.4) continue;
  const t1 = (p1.C / dose) ** (1 / p1.K), t2 = (p2.C / dose) ** (1 / p2.K), ora1 = f + (t1 - f * velocita(4)) / velocita(T);
  const b = massa(v, v.hf, v.T0); let e = fase(b, 4, f), ora2; const q = palla(v, b.media());
  if (e >= t2) ora2 = f; else { let t = f; while (e < t2 && t < f + 60) { e += q.passo(T); t += DT / 3600; } ora2 = t; }
  const k = f + ' h, massa ' + v.m + ' kg'; (per[k] ??= []).push(ora2 - ora1);
}
for (const [k, l] of Object.entries(per)) { l.sort((x, y) => x - y); console.log('frigo', k, '|', l[0].toFixed(1), '/', l[l.length >> 1].toFixed(1), '/', l.at(-1).toFixed(1), '| entro 1 h', l.filter((x) => Math.abs(x) <= 1).length + '/' + l.length); }
