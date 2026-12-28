// P-020, punto 1: ammissione delle serie, ed esplorazione (non decide) su quelle con la massa.
import { readFileSync } from 'node:fs';
import { corpo, uniforme, DT } from './termico.mjs';
const righe = readFileSync(new URL('./serie.csv', import.meta.url), 'utf8').trim().split(/\r?\n/).slice(1).map((r) => r.match(/("[^"]*"|[^,]*)(,|$)/g).map((x) => x.replace(/,$/, '').replace(/^"|"$/g, '')));
const S = {}; for (const r of righe) (S[r[0]] ??= { m: +r[3] / 1000, H: r[5], D: r[6], cont: r[2], T0: +r[8], Ta: r[9] === '' ? null : +r[9], p: [] }).p.push([+r[10], +r[11]]);
console.log('== punto 1: ammissione');
for (const [k, s] of Object.entries(S)) { const manca = [!s.m && 'massa', !(s.H || s.D) && 'dimensioni', s.Ta === null && "temperatura dell'aria"].filter(Boolean); console.log(k, s.cont, '| letture', s.p.length, '|', manca.length ? 'esclusa: manca ' + manca.join(', ') : 'ammessa'); }
console.log("serie in aria (fuori dal frigo):", Object.values(S).filter((s) => s.cont === 'aria').length);
console.log('== esplorazione: h che segue meglio la curva, con forma e aria assunte');
function curva(b, Ta, p) { const out = []; let t = 0; for (const [h] of p) { while (t < h - 1e-9) { b.passo(Ta); t += DT / 3600; } out.push(b.cuore()); } return out; }
const casi = [['tsj_650', 0.65, [1.7, 3.9]], ['bbah_1500', 0.75, [2, 4]]];
for (const [k, m, arie] of casi) for (const Ta of arie) for (const alto of [0.06, 0.08, 0.1]) for (const [nome, f] of [['2D', (h) => corpo({ massa: m, alto, k: 0.33, h, T0: S[k].T0 })], ['uniforme', (h) => uniforme({ massa: m, alto, h, T0: S[k].T0 })]]) {
  let best = null; for (let h = 3; h <= 25; h += 0.5) { const c = curva(f(h), Ta, S[k].p), d = S[k].p.map((q, i) => c[i] - q[1]).slice(1), r = Math.sqrt(d.reduce((a, x) => a + x * x, 0) / d.length); if (!best || r < best.r) best = { h, r, max: Math.max(...d.map(Math.abs)) }; }
  console.log(k, 'aria', Ta, '°C, alto', alto * 100, 'cm,', nome, '| h', best.h, '| scarto medio', best.r.toFixed(1), 'max', best.max.toFixed(1), '°C');
}
