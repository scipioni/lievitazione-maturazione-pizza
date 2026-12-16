// P-014: dose prevista con la puntata contro le ricette pubblicate di tonda (ricette.csv).
// Uso: ./run.sh. Colonne: id,insieme,fonte,tipo,fresco,hp,Tp,hf,Tf,ha,Ta
// insieme: A (verifica), B (coerenza), T (teglia, solo riportata). Frigo senza temperatura: 4 °C nel CSV.
import { readFileSync } from 'node:fs';
import { C, K, velocita, TIPI } from '../../app/modello.js';

const righe = readFileSync(process.argv[2] ?? new URL('./ricette.csv', import.meta.url), 'utf8').trim().split('\n').filter((r) => r && !r.startsWith('#'));
const testa = righe.shift().split(',');
const ricette = righe.map((r) => {
  const v = r.split(',');
  const o = Object.fromEntries(testa.map((k, i) => [k, v[i]]));
  for (const k of ['fresco', 'hp', 'Tp', 'hf', 'Tf', 'ha', 'Ta']) o[k] = Number(o[k]);
  return o;
});

const teq = (r, w) => w * r.hp * velocita(r.Tp) + r.hf * velocita(r.Tf) + r.ha * velocita(r.Ta);
const quota = (r) => (r.hp * velocita(r.Tp)) / teq(r, 1);
const dose = (r, w = 1, f = 1) => f * C * teq(r, w) ** -K * TIPI[r.tipo].fattore;
const err = (r, w, f) => Math.log(dose(r, w, f) / r.fresco);
const mediana = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const L = Math.log(1.25);
function punto2(ins, f = 1) {
  const e = ins.map((r) => err(r, 1, f));
  const ms = mediana(e), ma = mediana(e.map(Math.abs)), fuori = e.filter((x) => Math.abs(x) > Math.log(2)).length;
  return { ms, ma, fuori, passa: Math.abs(ms) <= L && ma <= L && fuori <= 1 };
}
// scala libera: per un w dato, ln C' ottimo = media di (ln dichiarato + K ln t_eq); SSE dei residui
function sse(ins, w) {
  const y = ins.map((r) => Math.log(r.fresco / TIPI[r.tipo].fattore) + K * Math.log(teq(r, w)));
  const m = y.reduce((a, b) => a + b, 0) / y.length;
  return { sse: y.reduce((a, b) => a + (b - m) ** 2, 0), scala: Math.exp(m) / C };
}
const pct = (x) => (x >= 0 ? '+' : '') + (100 * (Math.exp(x) - 1)).toFixed(0) + '%';

console.log('id      ins tipo    dichiarata prevista(w=1) errore  w=0 errore  quota puntata');
for (const r of ricette)
  console.log([r.id.padEnd(7), r.insieme.padEnd(3), r.tipo.padEnd(7), r.fresco.toFixed(3).padStart(10), dose(r).toFixed(3).padStart(15), pct(err(r, 1)).padStart(7), pct(err(r, 0)).padStart(11), (100 * quota(r)).toFixed(0).padStart(6) + '%'].join(' '));

// punto 1: al più 2 ricette per fonte (le prime nel CSV)
const perFonte = {};
const A = ricette.filter((r) => r.insieme === 'A' && r.tipo === 'tonda' && ((perFonte[r.fonte] = (perFonte[r.fonte] ?? 0) + 1) <= 2));
const contano = A.filter((r) => quota(r) >= 0.2);
const p1 = A.length >= 10 && new Set(A.map((r) => r.fonte)).size >= 5 && contano.length >= 5;
console.log(`\n1. A tonda: ${A.length} ricette, ${new Set(A.map((r) => r.fonte)).size} fonti; con puntata ≥ 20% di t_eq: ${contano.length} → ${p1}`);
const f = (p) => `mediana con segno ${pct(p.ms)}, mediana |e| ${pct(p.ma)}, fuori fattore 2: ${p.fuori} → ${p.passa}`;
const b = punto2(contano), su = punto2(contano, 1.5), giu = punto2(contano, 1 / 1.5);
console.log('2. w=1: ' + f(b));
console.log('   dose ×1,5: ' + f(su) + ' | dose ÷1,5: ' + f(giu));
console.log('   punto 2 → ' + (b.passa && !su.passa && !giu.passa));
let best = { w: 0, sse: Infinity };
for (let w = 0; w <= 3.0001; w += 0.05) { const s = sse(contano, w).sse; if (s < best.sse) best = { w: Math.round(w * 100) / 100, sse: s }; }
const s0 = sse(contano, 0), s1 = sse(contano, 1);
console.log(`3. scala libera: SSE w=0 ${s0.sse.toFixed(3)} (scala ${s0.scala.toFixed(2)}), w=1 ${s1.sse.toFixed(3)} (scala ${s1.scala.toFixed(2)}), w stimato ${best.w} (SSE ${best.sse.toFixed(3)})`);
console.log('   punto 3 → ' + (s1.sse < s0.sse && best.w >= 0.5 && best.w <= 2) + (p1 && best.w < 0.25 ? '  [w < 0,25: smentita]' : ''));
for (const ins of ['B', 'T']) {
  const x = ricette.filter((r) => r.insieme === ins);
  if (x.length) console.log(`   ${ins === 'B' ? 'coerenza B' : 'teglia (non conta)'}: ${x.map((r) => r.id + ' ' + pct(err(r, 1))).join(', ')}`);
}
