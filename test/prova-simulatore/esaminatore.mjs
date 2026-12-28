// C21 prova-simulatore: conto e confronto di P-021, copiati da prototipi/021-prova-simulatore/prova.mjs senza cambiare regole, costanti o tolleranze.
// Non importa app/. Il punto 0 confronta riga per riga questo testo con l'originale e il conto sui 999 casi.
import { readFile } from 'node:fs/promises';
import { corpo, DT } from '../../prototipi/020-temperatura-cuore/termico.mjs';
import * as CASI from './casi.mjs';

const K = 1.189, C = 2.520330132546815, CONV = { fresco: 1, secco: 0.4, istantaneo: 0.33 };
const cr = (T) => 0.02646 * (45 - T) ** 2.037 * Math.exp(-0.19896 * (45 - T)), vel = (T) => cr(T) / cr(20);

// --- conto ---
export function atteso(c) {
  const v = [];                                            // velocità minuto per minuto
  const T = (n) => (c.f === 0 || n < c.p * 60 || n >= c.f * 60 ? c.T : c.Tf);
  const va = vel(c.T), vf = vel(c.Tf);
  const cum = [0]; const fino = (n) => { while (cum.length <= n) { const m = cum.length - 1; cum.push(cum[m] + (T(m) === c.T ? va : vf) / 60); } return cum[n]; };
  const forno = (c.f + c.a) * 60, d0 = C * fino(forno) ** -K, farina = c.g / (1 + ((c.idr ?? 65) + 2.8 + d0) / 100);
  const grezzi = (farina * d0 / 100) * CONV[c.y];
  const proposti = grezzi < 1 ? Math.round(grezzi * 100) / 100 : Math.round(grezzi * 10) / 10;
  let scritti = null;
  if (c.mod) scritti = c.mod === 'meta' ? proposti / 2 : c.mod === 'doppio' ? proposti * 2 : c.mod === 'piu' ? Math.round((proposti + 0.1) * 1000) / 1000 : proposti;
  if (c.dose) scritti = (farina * c.dose / 100) * CONV[c.y];
  const gr = scritti ?? proposti;
  const risolvi = (gr) => {
    const dose = gr / CONV[c.y] / farina * 100, t2 = (C / dose) ** (1 / K);
    const ora = (x) => { let n = 0; while (fino(n + 1) < x) n++; return n + (x - fino(n)) / (fino(n + 1) - fino(n)); };
    return { dose, t2, pronta: ora(t2), fascia: [ora(0.79 * t2), ora(1.21 * t2)] };
  };
  const s = risolvi(gr);
  return { ...s, proposti, scritti, forno, scarto: s.pronta - forno, cambiato: Math.abs(gr - proposti) > 1e-9, risolvi, grezzi,
    vol: (n) => { const v = [0.79, 1.21].flatMap((q) => [1.189, 1.58].map((m) => 1 + (fino(n) / (q * s.t2)) ** m)); return [Math.min(...v), Math.max(...v)]; } };
}
export function cuoreAtteso(c) {
  const kg = c.g / 1000, S = [], F = [], T0 = 24, stag = c.f || 0.5;
  for (const hf of [4.5, 8.5]) for (const ha of [6, 12]) {
    const alto = Math.cbrt(kg / 1100 / Math.PI);
    const vai = (b, da, Ta, h, ore) => { const n = corpo({ massa: da.massa, alto: da.alto, k: 0.33, h, T0: 0 }); n.T.set(b.T); for (let i = 0; i < Math.round(ore * 3600 / DT); i++) n.passo(Ta); return n; };
    const M = { massa: kg, alto }, P = { massa: Math.min(kg, 0.25), alto: 0.04 };
    let b = corpo({ ...M, k: 0.33, h: ha, T0 });
    if (c.f) { b = vai(b, M, c.T, ha, c.p); b = vai(b, M, c.Tf, hf, c.f - c.p); } else b = vai(b, M, c.T, ha, 0.5);
    S.push(b.cuore());
    F.push(vai(corpo({ ...P, k: 0.33, h: ha, T0: b.media() }), P, c.T, ha, c.f + c.a - stag).cuore());
  }
  return { staglio: [Math.min(...S), Math.max(...S)], forno: [Math.min(...F), Math.max(...F)] };
}

// --- confronto ---
export const n2 = (s) => +s.replace(',', '.');

/** Etichette accettate: istante atteso ± 2 min, nel fuso della pagina (il processo gira con TZ=Europe/Rome). */
export function etichette(inizio, min) {
  const out = [];
  for (let k = -2; k <= 2; k++) {
    const d = new Date(inizio.getTime() + Math.round(min + k) * 60000), g = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(inizio.getFullYear(), inizio.getMonth(), inizio.getDate())) / 864e5);
    out.push(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + (g ? ' +' + g + ' g' : ''));
  }
  return out;
}
export function esamina(c, a, r, inizio, rif, err) {
  const no = (chiave, x) => { (err[chiave] ??= []).push(JSON.stringify({ ...c }) + ' ' + x); };
  if (Math.abs(n2(r.proposti) - a.proposti) > 1e-9) no('proposti', r.proposti + ' ≠ ' + a.proposti);
  const oraGiusta = etichette(inizio, a.pronta).includes(r.pronta);
  if (!oraGiusta) no('ora', r.pronta + ' ≠ ' + etichette(inizio, a.pronta)[2]);
  const f = /^tra (.+) e (.+)$/.exec(r.fascia ?? '');
  if (!f || !etichette(inizio, a.fascia[0]).includes(f[1]) || !etichette(inizio, a.fascia[1]).includes(f[2])) no('fascia', r.fascia);
  const sc = Math.abs(a.scarto), serve = sc > 15;
  if (Math.abs(sc - 15) > 2 && serve !== !!r.causa) no('presenza', (r.causa ?? 'nessuna') + ', scarto ' + a.scarto.toFixed(1));
  let spiegata = false;
  if (r.causa) {
    const m = /^(?:(\d+) h)? ?(?:(\d+) min)? (dopo l'ora|prima dell'ora) del forno: (.*)$/.exec(r.causa);
    const val = m ? (+(m[1] ?? 0) * 60 + +(m[2] ?? 0)) * (m[3] === "dopo l'ora" ? 1 : -1) : NaN;
    const causaOk = !!m && /arrotondamento/.test(m[4]) === !a.cambiato && /cambiato i grammi/.test(m[4]) === a.cambiato;
    if (!(Math.abs(val - a.scarto) <= 6)) no('differenza', r.causa); if (!causaOk) no('causa', r.causa);
    spiegata = causaOk && Math.abs(val - a.scarto) <= 6;
  }
  if (sc > 60 && !spiegata) no('CS9', 'scarto ' + a.scarto.toFixed(0) + ' min non spiegato');
  for (const [n, testo] of r.vol) {
    const [lo, hi] = a.vol(n), x = (testo ?? '').match(/\d+,\d+/g)?.map(n2) ?? [];
    const pieno = /^da \d,\d\d× a \d,\d\d×$/.test(testo ?? ''), misto = /^da \d,\d\d× a più del doppio$/.test(testo ?? ''), sopra = testo === 'più del doppio';
    // entro 0,02 dal doppio valgono entrambe le forme
    const forme = [[lo <= 2.02 && hi <= 2.02 && pieno && Math.abs(x[0] - lo) <= 0.02 && Math.abs(x[1] - hi) <= 0.02], [lo <= 2.02 && hi > 1.98 && misto && Math.abs(x[0] - lo) <= 0.02], [lo > 1.98 && sopra]];
    if (!forme.some(([v]) => v)) no('volume', n + ' min: ' + testo + ' ≠ ' + lo.toFixed(2) + '–' + hi.toFixed(2));
  }
  const fuori = a.dose < 0.03 || a.dose > 0.4 || c.T < 18 || c.T > 26;
  if (!!r.campo !== fuori) no('avvisi', 'fuori campo ' + r.campo + ', dose ' + a.dose.toFixed(4));
  if (!/non tarata/.test(r.tarato ?? '') || r.teglia || r.motivo) no('avvisi', 'tarato/teglia/motivo');
  const w = /W \d+–\d+/.exec(rif.prodotto.w)[0], oltre = rif.prodotto.avvisi.includes('farina-oltre');
  if (!r.tenuta?.includes(w + ' ') || !/può cedere prima/.test(r.tenuta) || /oltre la scala/.test(r.tenuta) !== oltre) no('avvisi', 'tenuta ' + r.tenuta + ' / ' + w);
  for (const k of Object.keys(rif.prodotto)) if (rif.prodotto[k] !== r.prodotto[k]) no('prodotto', k);
  return { oltre, fuori };
}
export const minuti = (a) => [0.25, 0.5, 0.75, 1, 1.25].map((x) => Math.round(x * a.pronta));

// --- punto 0: la copia è uguale all'originale ---
const COSTANTI = ['const K = ', 'const cr = ', 'const n2 = ', 'const minuti = '], FUNZIONI = ['atteso', 'cuoreAtteso', 'etichette', 'esamina'];
const GRUPPI = ['TUTTI', 'MOD', 'BORDI', 'CUORE', 'EXTRA', 'CUOREX'];
function estrai(testo, file) {
  const t = testo.replace(/^export /gm, ''), pezzi = {};
  const uno = (nome, re) => { const m = [...t.matchAll(re)]; if (m.length !== 1) throw new Error(nome + ' trovato ' + m.length + ' volte in ' + file); pezzi[nome] = m[0][0]; };
  for (const c of COSTANTI) uno(c.trim(), new RegExp('^' + c + '.*$', 'gm'));
  for (const f of FUNZIONI) uno(f, new RegExp('^function ' + f + '\\([\\s\\S]*?^}$', 'gm'));
  return pezzi;
}
/** Estrae le funzioni dal testo di prova.mjs (importarlo avvierebbe la prova) e le confronta con queste. */
export async function controllo() {
  const url = new URL('../../prototipi/021-prova-simulatore/prova.mjs', import.meta.url);
  const originale = await readFile(url, 'utf8'), P = estrai(originale, 'prova.mjs'), Q = estrai(await readFile(new URL(import.meta.url), 'utf8'), 'esaminatore.mjs');
  const righe = [];
  for (const n of Object.keys(P)) {
    const a = P[n].split('\n'), b = Q[n].split('\n');
    for (let k = 0; k < Math.max(a.length, b.length); k++) if (a[k] !== b[k]) righe.push(n + ', riga ' + (k + 1) + '\n    P-021: ' + (a[k] ?? '(manca)') + '\n    qui:   ' + (b[k] ?? '(manca)'));
  }
  const casi = originale.slice(originale.indexOf('// --- casi ---'), originale.indexOf('// --- conto'));
  const V = new Function('corpo', 'DT', [...Object.values(P), casi, 'return { atteso, ' + GRUPPI.join(', ') + ' };'].join('\n'))(corpo, DT);
  const casiDiversi = GRUPPI.filter((g) => JSON.stringify(V[g]) !== JSON.stringify(CASI[g]));
  let max = 0, altro = 0;
  for (const c of V.TUTTI) {
    const x = V.atteso(c), y = atteso(c);
    max = Math.max(max, Math.abs(x.pronta - y.pronta) || 0, ...x.fascia.map((f, k) => Math.abs(f - y.fascia[k])));
    if (!(Math.abs(x.pronta - y.pronta) <= 0.01) || x.proposti !== y.proposti || Math.abs(x.dose - y.dose) > 1e-9) altro++;
  }
  return { righe, casiDiversi, casi: V.TUTTI.length, max, diversi: altro, si: !casiDiversi.length && V.TUTTI.length === 999 && !altro && max <= 0.01 };
}
