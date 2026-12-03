// P-013: stima della regola sulle fonti di taratura e controllo dei 5 punti del criterio.
import { readFileSync } from 'node:fs';
import { W, imposta, oreFarina, wConsigliato, miscela, miscelaSbagliata } from './w.mjs';

const qui = new URL('.', import.meta.url);
const csv = (f) => {
  const [t, ...r] = readFileSync(new URL(f, qui), 'utf8').trim().split('\n');
  const k = t.split(',');
  return r.map((x) => Object.fromEntries(x.split(',').map((v, n) => [k[n], v])));
};
const num = (v) => (v === '' || v == null ? null : +v);
const dist = (a, b) => (a.max < b.lo ? b.lo - a.max : a.min > b.hi ? a.min - b.hi : 0);

// ---- taratura: W = a + b ln(amb + frigo/rho), minimi quadrati su a, b; rho a griglia
const fonti = csv('fonti.csv');
const fit = fonti.filter((f) => f.uso === 'fit').map((f) => ({ ...f, frigo: +f.frigo, amb: +f.amb, wc: (+f.w_lo + +f.w_hi) / 2 }));
let meglio = null;
for (let rho = 1; rho <= 10.001; rho += 0.1) {
  const x = fit.map((f) => Math.log(f.amb + f.frigo / rho)), y = fit.map((f) => f.wc), n = x.length;
  const mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n;
  const b = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / x.reduce((s, v) => s + (v - mx) ** 2, 0);
  const a = my - b * mx;
  const sse = x.reduce((s, v, i) => s + (a + b * v - y[i]) ** 2, 0);
  if (!meglio || sse < meglio.sse) meglio = { rho, a, b, sse, n };
}
const rms = Math.sqrt(meglio.sse / meglio.n);
console.log(`taratura: ${meglio.n} punti; a = ${meglio.a.toFixed(1)}, b = ${meglio.b.toFixed(1)}, rho = ${meglio.rho.toFixed(1)}, scarto quadratico medio = ${rms.toFixed(1)} W`);
imposta({ a: Math.round(meglio.a), b: Math.round(meglio.b), rho: Math.round(meglio.rho * 2) / 2, semi: Math.ceil(rms / 5) * 5 });
console.log(`regola arrotondata: W = ${W.a} + ${W.b}·ln(ambiente + frigo/${W.rho}) ± ${W.semi}; pavimento 250 (70%) → 300 (dall'80% di idratazione)`);
for (const [f, a] of [[0, 6], [0, 8], [12, 6], [24, 6], [48, 6], [72, 8], [0, 24]]) {
  const w = wConsigliato({ oreFrigo: f, oreAmbiente: a, idratazione: 65 });
  console.log(`  esempio frigo ${f} h + ambiente ${a} h, 65%: W ${w.min}–${w.max}${w.oltre ? ' (oltre la scala)' : ''}`);
}

// ---- punto 1: ogni fascia di ogni fonte (in campione)
console.log('\nPunto 1 — fasce delle fonti (in campione)');
let fuori1 = 0;
const primarie = new Set();
for (const f of fonti) {
  const idr = num(f.idratazione) ?? 60;
  const casi = f.cond === 'nd'
    ? [['come ambiente', 0, +f.ore_nd], ['come frigo', +f.ore_nd, 0]]
    : [[f.cond, +f.frigo, +f.amb]];
  for (const [come, frigo, amb] of casi) {
    const w = wConsigliato({ oreFrigo: frigo, oreAmbiente: amb, idratazione: idr });
    const d = dist(w, { lo: +f.w_lo, hi: +f.w_hi });
    if (d > 0) fuori1++;
    console.log(`  ${f.id.padEnd(4)} ${come.padEnd(13)} frigo ${String(frigo).padStart(4)} amb ${String(amb).padStart(4)}  fonte W ${f.w_lo}–${f.w_hi}  regola ${w.min}–${w.max}  distanza ${d}${d > 0 ? '  FUORI' : ''}`);
  }
  if (f.cond !== 'nd' && !/^[RT]\d/.test(f.id)) primarie.add(f.fonte.split(' ').slice(0, f.fonte.startsWith('Molino') ? 2 : 1).join(' '));
}
console.log(`  mulini e disciplinari con corrispondenza durata → W e condizione dichiarata: ${[...primarie].join(', ')} (${primarie.size})`);
const p1 = primarie.size >= 3 && fuori1 === 0;
console.log(`  fasce fuori: ${fuori1} → punto 1: ${p1 ? 'sì' : 'no'}`);

// ---- punto 2: verifica sul banco (W letto da banco.md, ore da banco-verifica.csv)
console.log('\nPunto 2 — verifica sul banco (righe mai usate per il W)');
const banco = readFileSync(new URL('../001-banco-riferimento/banco.md', qui), 'utf8').split('\n');
let entro20 = 0, massima = 0;
const ver = csv('banco-verifica.csv');
for (const r of ver) {
  const riga = banco.find((l) => l.startsWith(`| ${r.id} |`));
  const m = riga.split('|').at(-2).match(/W (\d+)(?:–(\d+))?/);
  const fonte = { lo: +m[1], hi: +(m[2] ?? m[1]) };
  const w = wConsigliato({ oreFrigo: +r.frigo, oreAmbiente: +r.amb, idratazione: +r.idratazione });
  const d = dist(w, fonte);
  if (d <= 20) entro20++;
  massima = Math.max(massima, d);
  console.log(`  ${r.id.padEnd(3)} ${r.tipo.padEnd(6)} frigo ${r.frigo.padStart(2)} amb ${r.amb.padStart(5)} idr ${r.idratazione.padStart(5)}  banco W ${fonte.lo}–${fonte.hi}  regola ${w.min}–${w.max}  distanza ${d}`);
}
const quota = entro20 / ver.length;
const p2 = quota >= 0.8 && massima <= 60;
console.log(`  entro 20 W: ${entro20}/${ver.length} (${(100 * quota).toFixed(0)}%), distanza massima ${massima} → punto 2: ${p2 ? 'sì' : 'no'}`);

// ---- punti 3 e 5: griglia degli ingressi ammessi
let cali = 0, fuoriScala = 0, sotto300 = 0, n = 0, minOltre48 = Infinity, oltre = 0;
const w3 = (f, a, i) => wConsigliato({ oreFrigo: f, oreAmbiente: a, idratazione: i });
for (let f = 0; f <= 72; f++) for (let a = 2; a <= 24; a += 0.5) for (let i = 55; i <= 90; i += 5) {
  const w = w3(f, a, i); n++;
  if (w.min < 180 || w.max > 400) fuoriScala++;
  if (w.oltre) oltre++;
  for (const v of [f < 72 && w3(f + 1, a, i), a < 24 && w3(f, a + 0.5, i), i < 90 && w3(f, a, i + 5)])
    if (v && (v.min < w.min || v.max < w.max || v.centro < w.centro)) cali++;
  if (f + a > 48) { minOltre48 = Math.min(minOltre48, w.min); if (w.min < 300) sotto300++; }
}
console.log(`\nPunto 3 — griglia di ${n} programmi (frigo 0–72, ambiente 2–24, idratazione 55–90; il tipo non entra nella regola): cali ${cali}, fuori da 180–400 ${fuoriScala} → punto 3: ${cali === 0 && fuoriScala === 0 ? 'sì' : 'no'}`);
console.log(`  programmi con il centro oltre la scala (W grezzo > 390): ${oltre} (${(100 * oltre / n).toFixed(0)}%)`);
console.log(`Punto 5 — programmi oltre 48 h: minimo consigliato più basso ${minOltre48}, sotto 300 in ${sotto300} casi → punto 5: ${sotto300 === 0 ? 'sì' : 'no'}`);

// ---- punto 4: miscela
let s = 13;
const caso = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const prova = (fn) => {
  let errati = 0, peggiore = 0;
  for (let k = 0; k < 1000; k++) {
    const w1 = 180 + Math.round(caso() * 220); let w2 = 180 + Math.round(caso() * 220); if (w2 === w1) w2 = w1 === 400 ? 399 : w1 + 1;
    const ob = Math.min(w1, w2) + caso() * Math.abs(w1 - w2), farina = 150 + caso() * 1850;
    const m = fn(farina, w1, w2, ob);
    const media = (m.g1 * w1 + m.g2 * w2) / (m.g1 + m.g2), e = Math.abs(media - ob);
    peggiore = Math.max(peggiore, e);
    if (m.g1 + m.g2 !== Math.round(farina) || m.g1 < 0 || m.g2 < 0 || e > 1 || !m.raggiunto) errati++;
  }
  return { errati, peggiore };
};
const giusta = prova(miscela), sbagliata = prova(miscelaSbagliata);
let estrapola = 0;
for (let k = 0; k < 1000; k++) {
  const lo = 180 + Math.round(caso() * 100), hi = lo + 1 + Math.round(caso() * 100), ob = caso() < 0.5 ? lo - 1 - caso() * 80 : hi + 1 + caso() * 80;
  const [w1, w2] = caso() < 0.5 ? [lo, hi] : [hi, lo], tot = Math.round(150 + caso() * 1850);
  const m = miscela(tot, w1, w2, ob);
  if (m.raggiunto || m.g1 < 0 || m.g2 < 0 || m.g1 + m.g2 !== tot || m.w !== (ob < lo ? lo : hi)) estrapola++;
}
let uguali = 0;
for (let k = 0; k < 100; k++) {
  const w = 180 + Math.round(caso() * 220), m = miscela(500, w, w, w + (k % 2 ? 30 : 0));
  if (m.g1 + m.g2 !== 500 || m.w !== w || m.raggiunto !== (k % 2 === 0)) uguali++;
}
console.log(`\nPunto 4 — miscela, 1000 casi (seme 13, farina 150–2000 g, W 180–400): errati ${giusta.errati}, scarto massimo ${giusta.peggiore.toFixed(2)} W; variante con i pesi scambiati: errati ${sbagliata.errati}; obiettivo esterno, 1000 casi (ordine e farina casuali): estrapolazioni o mancate segnalazioni ${estrapola}; due farine uguali, 100 casi: errati ${uguali}`);
console.log(`  esempio: 600 g, W 240 e W 400, obiettivo 330 → ${JSON.stringify(miscela(600, 240, 400, 330))}`);
console.log(`  parte di calcolo del punto 4: ${giusta.errati === 0 && sbagliata.errati > 0 && estrapola === 0 && uguali === 0 ? 'sì' : 'no'} (le fonti sono in ESITO.md)`);
