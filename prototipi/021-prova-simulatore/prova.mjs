// P-021: esaminatore indipendente. Non importa simulatore.js; costanti e regole scritte a mano (ESITO.md).
import { chromium } from 'playwright-core';
import { mkdtemp, rm, cp, mkdir, symlink } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { avvia } from '../../test/server.mjs';
import { corpo, DT } from '../020-temperatura-cuore/termico.mjs';
import { prepara, cambia, VARIANTI, GUASTI } from './prepara.mjs';

const RAD = new URL('../..', import.meta.url).pathname;
const K = 1.189, C = 2.520330132546815, CONV = { fresco: 1, secco: 0.4, istantaneo: 0.33 }, LIEV = Object.keys(CONV);
const cr = (T) => 0.02646 * (45 - T) ** 2.037 * Math.exp(-0.19896 * (45 - T)), vel = (T) => cr(T) / cr(20);

// --- casi ---
const DS = [[18,6,0],[20,6,0],[26,6,0],[20,8,0],[22,8,0],[26,8,0],[20,12,0],[22,12,0],[18,24,0],[20,24,0],[22,24,0],[26,24,0],
  [18,6,18],[20,6,18],[22,6,18],[18,8,40],[20,8,40],[22,8,40],[18,8,64],[20,8,64],[22,8,64]]
  .map(([T, a, f]) => ({ f, a, T, Tf: 4, g: 1000, p: 0 }));
const GR = [];
for (const f of [0, 12, 24, 48, 72]) for (const a of [4, 8]) for (const T of [18, 22, 26]) for (const g of [250, 500, 1000, 3000])
  for (const p of f ? [0, 1, 3] : [0]) GR.push({ f, a, T, Tf: 4, g, p });
const conLieviti = (l) => l.flatMap((c) => LIEV.map((y) => ({ ...c, y })));
const TUTTI = conLieviti([...DS, ...GR]);
const TRE = [{ f: 24, a: 4, T: 20, Tf: 4, g: 1000, p: 0 }, { f: 0, a: 8, T: 22, Tf: 4, g: 1000, p: 0 }, { f: 48, a: 8, T: 20, Tf: 4, g: 500, p: 1 }];
const MOD = conLieviti(TRE.flatMap((c) => ['meta', 'doppio', 'piu', 'ritorno'].map((mod) => ({ ...c, mod }))));
const base = { f: 24, a: 4, T: 20, Tf: 4, g: 1000, p: 0 };
const BORDI = conLieviti([...[17, 18, 26, 27].map((T) => ({ ...base, T })), ...[2, 8].map((Tf) => ({ ...base, Tf })),
  ...[0.0299, 0.0301, 0.3999, 0.4001].map((dose) => ({ ...base, dose })), { ...base, f: 72, a: 20 }]);
const CUORE = [250, 1000, 3000, 10000].flatMap((g, k) => [{ f: 0, a: 4 + 4 * (k % 2), p: 0 }, { f: 24, a: 4, p: 1 }, { f: 72, a: 8, p: k % 2 }].map((c) => ({ ...c, T: k % 2 ? 26 : 20, Tf: 4, g, y: 'fresco' })));

// Aggiunti dopo la verifica indipendente: altre ore d'impasto, idratazioni, puntate a mezz'ora, frigo a 2 e 8 °C
const EXTRA = conLieviti([[55, 0.5, 2, '18:37'], [72, 1.5, 8, '18:37'], [80, 2.5, 4, '07:05'], [72, 0, 4, '23:50'], [60, 3, 6, '12:00']]
  .flatMap(([idr, p, Tf, ini]) => [733, 1000].map((g) => ({ f: 24, a: 5, T: 21.5, Tf, g, p, idr, ini }))));
const CUOREX = [{ f: 6, a: 4, p: 2.5, Tf: 2 }, { f: 24, a: 4, p: 0, Tf: 8 }, { f: 4, a: 1, p: 0, Tf: 4 }, { f: 12, a: 3, p: 1.5, Tf: 8 }, { f: 4, a: 3, p: 3, Tf: 4 }]
  .flatMap((c) => [100, 1000, 10000].map((g) => ({ ...c, g, T: 22, y: 'fresco', soglia: 0.2 })));

// --- conto dell'esaminatore ---
function atteso(c) {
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
function cuoreAtteso(c) {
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

// --- pagina ---
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium' });
const cartelle = [], server = [];
async function servi(variante, originale) {
  const dir = await mkdtemp(join(tmpdir(), 'p021-')); cartelle.push(dir);
  if (originale) await cp(join(RAD, 'app'), dir, { recursive: true }); else await prepara(dir, variante);
  const s = await avvia(dir); server.push(s); return { dir, url: s.url };
}
const ORA = '2026-12-08T10:00:00';
async function apri(url, { ora = ORA, errori = [] } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT', timezoneId: 'Europe/Rome' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errori.push(e.message));
  // api/io non esiste sul server statico: il prodotto fa la stessa richiesta
  p.on('console', (m) => { if (m.type() === 'error' && !m.location().url.includes('/api/')) errori.push(m.text()); });
  if (ora) await p.clock.setFixedTime(new Date(ora));
  await p.goto(url);
  await p.waitForFunction(() => document.querySelector('#l-fresco'));
  return { ctx, p, errori };
}
/** Imposta il programma come un utente e legge i testi visibili. */
const caso = (p, c, opz = {}) => p.evaluate(([c, opz]) => {
  const q = (s) => document.querySelector(s), ev = (el, t = 'input') => el.dispatchEvent(new Event(t, { bubbles: true }));
  const t = (s) => { const e = q(s); return e && e.getClientRects().length ? e.textContent.trim() : null; };
  q('input[name="tipo"][value="tonda"]').checked = true;
  q('#impasto').value = c.g; q('#idratazione').value = c.idr ?? 65; q('#tAmbiente').value = c.T; q('#tFrigo').value = c.Tf;
  q('input[name="lievito"][value="' + c.y + '"]').checked = true;
  q('#puntata-attiva').checked = c.p > 0;
  if (c.p) { q('#puntata-ore').value = String(c.p); q('#puntata-pieghe').value = '0'; q('#puntata-intervallo').value = '20'; }
  q('#inizio').value = c.ini ?? '00:00';
  const min = opz.muro ?? Math.round((c.f + c.a) * 60) + (c.ini ?? '00:00').split(':').reduce((s, x) => s * 60 + +x, 0), r = min % 1440;
  q('#giorno').value = String(Math.floor(min / 1440));
  q('#ora-forno').value = String(Math.floor(r / 60)).padStart(2, '0') + ':' + String(r % 60).padStart(2, '0');
  ev(q('#ora-forno')); q('#maturazione').value = String(c.a); ev(q('#maturazione'));
  const prodotto = { dose: document.body.dataset.lievito, ing: q('#ingredienti').innerHTML, liev: q('#lieviti').innerHTML, prog: q('#programma').innerHTML,
    avvisi: [...document.querySelectorAll('[data-avviso]')].map((e) => e.dataset.avviso + e.textContent).join('|'), w: q('#farina-w').textContent };
  if (!q('#simulatore')) return { prodotto };
  const proposti = q('#s-grammi').value;
  if (opz.scritti != null) { if (opz.ritorno) { q('#s-grammi').value = '99'; ev(q('#s-grammi')); } q('#s-grammi').value = String(opz.scritti).replace('.', ','); ev(q('#s-grammi')); }
  const vol = (opz.minuti ?? []).map((n) => { q('#s-ora').value = String(n); ev(q('#s-ora')); return [+q('#s-ora').value, t('#s-volume')]; });
  return { prodotto, proposti, vol, pronta: t('#s-pronta'), fascia: t('#s-fascia'), causa: t('#s-causa'), motivo: t('#s-motivo'), campo: t('#s-campo'), tarato: t('#s-tarato'),
    tenuta: t('#s-tenuta'), teglia: t('#s-teglia'), cuoreS: t('#s-cuore-staglio'), cuoreF: t('#s-cuore-forno') };
}, [c, opz]);
const n2 = (s) => +s.replace(',', '.');

/** Etichette accettate: istante atteso ± 2 min, nel fuso della pagina (il processo gira con TZ=Europe/Rome). */
function etichette(inizio, min) {
  const out = [];
  for (let k = -2; k <= 2; k++) {
    const d = new Date(inizio.getTime() + Math.round(min + k) * 60000), g = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(inizio.getFullYear(), inizio.getMonth(), inizio.getDate())) / 864e5);
    out.push(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + (g ? ' +' + g + ' g' : ''));
  }
  return out;
}
function esamina(c, a, r, inizio, rif, err) {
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
const minuti = (a) => [0.25, 0.5, 0.75, 1, 1.25].map((x) => Math.round(x * a.pronta));
const MEZZANOTTE = new Date('2026-12-08T00:00:00');
const riass = (e) => Object.entries(e).map(([k, l]) => k + ' ' + l.length).join(', ') || 'nessuno';

async function gira(url, rifUrl, casi, casiCuore, err = {}) {
  const { p, ctx, errori } = await apri(url), rif = await apri(rifUrl); const righe = [];
  for (const c of casi) {
    const a = atteso(c), r = await caso(p, c, { scritti: a.scritti, ritorno: c.mod === 'ritorno', minuti: minuti(a) }), o = await caso(rif.p, c);
    righe.push({ c, a, ...esamina(c, a, r, c.ini ? new Date('2026-12-08T' + c.ini + ':00') : MEZZANOTTE, o, err) });
  }
  let dmax = 0;
  for (const c of casiCuore) {
    const r = await caso(p, c), a = c.att ??= cuoreAtteso(c);
    for (const [k, t] of [['staglio', r.cuoreS], ['forno', r.cuoreF]]) {
      const x = /^(-?[\d,]+)–(-?[\d,]+) °C$/.exec(t ?? ''), d = x ? Math.max(Math.abs(n2(x[1]) - a[k][0]), Math.abs(n2(x[2]) - a[k][1])) : 99;
      dmax = Math.max(dmax, d); if (d > (c.soglia ?? 0.5)) (err.cuore ??= []).push(JSON.stringify({ g: c.g, f: c.f, a: c.a, p: c.p, Tf: c.Tf }) + ' ' + k + ' ' + t + ' ≠ ' + a[k].map((y) => y.toFixed(1)));
    }
  }
  await ctx.close(); await rif.ctx.close();
  return { err, righe, dmax, errori };
}

const esiti = {}; const dillo = (...x) => console.log(...x);
try {
  const copia = await servi(null), orig = await servi(null, true);
  const t0 = Date.now(), R = await gira(copia.url, orig.url, [...TUTTI, ...MOD, ...BORDI], CUORE);
  dillo('casi: ' + TUTTI.length + ' + ' + MOD.length + ' modificati + ' + BORDI.length + ' ai bordi; cuore ' + CUORE.length + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)');
  dillo('errori:', riass(R.err)); for (const [k, l] of Object.entries(R.err)) for (const x of l.slice(0, 4)) dillo('  ' + k + ': ' + x);
  const pr = R.righe.slice(0, TUTTI.length), entro = pr.filter((x) => Math.abs(x.a.scarto) <= 60), oltre = pr.filter((x) => Math.abs(x.a.scarto) > 60);
  const vista = (x) => { const v = x.a.risolvi(Math.round(x.a.grezzi * 10) / 10 || 1e-9); return v.pronta - x.a.forno; };
  const visti = pr.map((x) => (Math.round(x.a.grezzi * 10) === 0 ? Infinity : Math.abs(vista(x))));
  dillo('CS9 con i grammi proposti: entro 1 h ' + entro.length + ', oltre 1 h (spiegati) ' + oltre.length + '; con spiegazione (oltre 15 min) ' + pr.filter((x) => Math.abs(x.a.scarto) > 15).length + '; scarto massimo ' + Math.max(...pr.map((x) => Math.abs(x.a.scarto))).toFixed(0) + ' min');
  for (const y of LIEV) dillo('  ' + y + ': oltre 1 h ' + oltre.filter((x) => x.c.y === y).length + ' di ' + pr.length / 3 + '; per impasto ' + [250, 500, 1000, 3000].map((g) => g + ' g: ' + oltre.filter((x) => x.c.y === y && x.c.g === g).length).join(', '));
  dillo("informazione: con i grammi che l'app mostra oggi (0,1 g) oltre 1 h " + visti.filter((x) => x > 60).length + ' di ' + pr.length + ', di cui ' + visti.filter((x) => x === Infinity).length + ' mostrati «0,0 g»');
  dillo('fuori campo mostrato in ' + R.righe.filter((x) => x.fuori).length + ' casi, farina oltre scala in ' + R.righe.filter((x) => x.oltre).length);
  dillo('cuore: scarto massimo ' + R.dmax.toFixed(2) + ' °C');

  // grammi non validi, ritorno al proposto dopo una modifica del modulo, teglia
  const { p, ctx, errori } = await apri(copia.url); const extra = [];
  for (const g of ['', '0', '0,00', '-5', 'abc']) { const r = await caso(p, { ...base, y: 'fresco' }, { scritti: g }); if (r.pronta || r.causa || r.vol.length || !/grammi/.test(r.motivo ?? '')) extra.push('grammi «' + g + '»'); }
  { const c = { ...base, y: 'secco' }; const r0 = await caso(p, c); await caso(p, c, { scritti: 7 }); const r1 = await caso(p, { ...c, g: 1200 }); const r2 = await caso(p, c); if (r2.proposti !== r0.proposti || r1.proposti === '7' || r2.pronta !== r0.pronta) extra.push('ritorno al proposto'); }
  const teglia = await p.evaluate(() => { document.querySelector('input[name="tipo"][value="teglia"]').click(); const v = (s) => document.querySelector(s).getClientRects().length > 0; return [v('#s-teglia'), v('#s-corpo'), document.querySelector('#s-teglia').textContent]; });
  if (!teglia[0] || teglia[1] || !/non è disponibile/.test(teglia[2])) extra.push('teglia');
  await ctx.close(); dillo('grammi non validi, ritorno, teglia:', extra.join('; ') || 'sì');

  // (e) cambio dell'ora: 72 h di orologio e ore reali diverse
  const errE = {};
  for (const [ora, muro, f, a] of [['2027-03-27T10:00:00', 80 * 60, 71, 8], ['2026-10-24T10:00:00', 79 * 60, 72, 8]]) {
    const x = await apri(copia.url, { ora }), y = await apri(orig.url, { ora }), inizio = new Date(ora.slice(0, 11) + '00:00:00');
    for (const c of conLieviti([{ f, a, T: 20, Tf: 4, g: 1000, p: 0 }])) { const at = atteso(c), r = await caso(x.p, c, { muro, minuti: minuti(at) }); esamina(c, at, r, inizio, await caso(y.p, c, { muro }), errE); }
    await x.ctx.close(); await y.ctx.close();
  }
  dillo("cambio dell'ora (marzo e ottobre, 6 casi):", riass(errE)); for (const l of Object.values(errE)) dillo('  ' + l[0]);

  // casi aggiunti dopo la verifica indipendente (fuori dal criterio, riportati a parte)
  const X = await gira(copia.url, orig.url, EXTRA, CUOREX);
  dillo('casi aggiunti: ' + EXTRA.length + ' programmi, cuore ' + CUOREX.length + ' (soglia 0,2 °C): errori ' + riass(X.err) + '; cuore scarto massimo ' + X.dmax.toFixed(2) + ' °C');
  for (const l of Object.values(X.err)) dillo('  ' + l[0]);
  let extraOk = !Object.keys(X.err).length;
  for (const [v, chiave] of Object.entries({ 'da-mezzanotte': 'ora', 'idratazione-65': 'ora', 'puntata-intera': 'ora', 'cuore-senza-puntata': 'cuore', 'panielli-dal-cuore': 'cuore', 'cuore-frigo-4': 'cuore' })) {
    const s = await servi(v), r = await gira(s.url, orig.url, EXTRA, CUOREX); const ok = (r.err[chiave]?.length ?? 0) > 0; extraOk &&= ok;
    dillo('variante aggiunta ' + v + ' (deve cadere: ' + chiave + '): ' + (ok ? 'cade' : 'NON CADE') + ' — ' + riass(r.err));
  }

  // varianti: 21 righe De Santis, un caso di griglia su 5, casi modificati e bordi
  const CAMP = [...conLieviti([...DS, ...GR.filter((_, k) => k % 5 === 0)]), ...MOD, ...BORDI];
  const ATTESE = { 'frigo-ambiente': 'ora', 'senza-puntata': 'ora', 'causa-fissa': 'causa', 'spiega-oltre-1h': 'presenza', 'solo-m': 'volume', 'solo-q': 'volume', 'da-uscita': 'volume', 'senza-tetto': 'volume',
    'cuore-media': 'cuore', 'h-scambiati': 'cuore', 'senza-staglio': 'cuore', 'teq-cuore': 'ora' };
  let varOk = true;
  for (const [v, chiave] of Object.entries(ATTESE)) {
    const s = await servi(v), r = await gira(s.url, orig.url, CAMP, CUORE); const ok = (r.err[chiave]?.length ?? 0) > 0; varOk &&= ok;
    dillo('variante ' + v + ' (deve cadere: ' + chiave + '): ' + (ok ? 'cade' : 'NON CADE') + ' — ' + riass(r.err));
  }

  // punto 4: test del prodotto accanto alla copia, senza e con guasti
  const TEST = ['modello', 'interfaccia', 'guida', 'guida-pagina', 'ricette', 'offline'], t4 = {};
  for (const guasto of [false, true]) {
    const dir = await mkdtemp(join(tmpdir(), 'p021-test-')); cartelle.push(dir);
    await prepara(join(dir, 'app')); if (guasto) for (const [f, da, a] of GUASTI) await cambia(join(dir, 'app', f), da, a);
    await cp(join(RAD, 'test'), join(dir, 'test'), { recursive: true }); await cp(join(RAD, 'package.json'), join(dir, 'package.json'));
    await mkdir(join(dir, 'prototipi/013-w-consigliato-miscela'), { recursive: true }); await cp(join(RAD, 'prototipi/013-w-consigliato-miscela/fonti.csv'), join(dir, 'prototipi/013-w-consigliato-miscela/fonti.csv'));
    await symlink(join(RAD, 'node_modules'), join(dir, 'node_modules'));
    t4[guasto] = {};
    for (const t of TEST) {
      const env = { ...process.env }; delete env.NODE_TEST_CONTEXT; delete env.TZ;
      const o = spawnSync(process.execPath, ['--test', '--test-timeout=120000', '--test-reporter=tap', 'test/' + t + '.test.mjs'], { cwd: dir, encoding: 'utf8', env });
      const q = (k) => +(o.stdout.match(new RegExp('^# ' + k + ' (\\d+)', 'm'))?.[1] ?? -1); t4[guasto][t] = [q('pass'), q('fail')];
      if (!guasto && o.status) dillo(o.stdout.split('\n').filter((l) => /^\s*not ok|error:/.test(l)).slice(0, 8).join('\n'));
    }
    dillo('test del prodotto sulla copia' + (guasto ? ' con guasti' : '') + ' [passati, falliti]:', JSON.stringify(t4[guasto]));
  }
  // offline e larghezza
  const off = await apri(copia.url); await off.p.evaluate(() => navigator.serviceWorker.ready); await off.p.reload(); await caso(off.p, { ...base, y: 'secco', p: 1 });
  await off.p.reload();
  const leggi = () => off.p.evaluate(() => ['#s-grammi', '#s-pronta', '#s-fascia', '#s-volume', '#s-cuore-staglio', '#s-cuore-forno', '#s-tenuta'].map((s) => document.querySelector(s).value ?? document.querySelector(s).textContent));
  const prima = await leggi(); await off.ctx.setOffline(true); await off.p.reload(); const dopo = await leggi(); await off.ctx.setOffline(false);
  const errOff = off.errori.filter((x) => !/ERR_INTERNET_DISCONNECTED/.test(x));
  await caso(off.p, { ...base, y: 'secco', g: 250, f: 72, a: 8 });
  const largo = await off.p.evaluate(() => document.documentElement.scrollWidth);
  await off.p.locator('#simulatore').screenshot({ path: join(process.env.FOTO ?? tmpdir(), 'p021.png') });
  await off.ctx.close();
  const offOk = prima.every((x) => x) && JSON.stringify(prima) === JSON.stringify(dopo), erroriConsole = [...R.errori, ...errori, ...errOff];
  dillo('offline uguale: ' + offOk + ' ' + JSON.stringify(dopo)); dillo('larghezza della pagina a 360 px: ' + largo + '; errori in console: ' + erroriConsole.length, erroriConsole.slice(0, 3).join(' | '));

  // punto 5
  const vel5 = [];
  for (const g of [1000, 10000, 100, 250]) {
    const { ctx, p } = await apri(copia.url, { ora: null }); await caso(p, { f: 72, a: 8, T: 20, Tf: 4, g, p: 1, y: 'fresco' });
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const ms = await p.evaluate(async () => { const o = []; for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 30)); const el = document.querySelector('#tAmbiente'); el.value = String(20 + (i % 2)); const t = performance.now(); el.dispatchEvent(new Event('input', { bubbles: true })); document.body.getBoundingClientRect(); o.push(performance.now() - t); } return o; });
    ms.sort((a, b) => a - b); const med = (ms[9] + ms[10]) / 2; if (g >= 1000) vel5.push(med); dillo((g < 1000 ? '(aggiunto) ' : '') + 'ricalcolo con CPU 4× più lenta, ' + g / 1000 + ' kg, 72 h: mediana ' + med.toFixed(1) + ' ms, massimo ' + ms[19].toFixed(1) + ' ms'); await ctx.close();
  }
  const zero = (...k) => k.every((x) => !R.err[x] && !errE[x]);
  esiti[1] = zero('proposti', 'ora', 'fascia', 'presenza', 'differenza', 'causa', 'CS9') && !extra.length;
  esiti[2] = zero('volume', 'avvisi') && !extra.includes('teglia'); esiti[3] = !R.err.cuore;
  esiti[4] = zero('prodotto') && Object.values(t4.false).every(([a, b]) => a > 0 && b === 0) && Object.values(t4.true).every(([, b]) => b > 0) && offOk && largo <= 360 && !erroriConsole.length;
  esiti[5] = vel5.every((x) => x <= 100); esiti.varianti = varOk; esiti.aggiunti = extraOk;
  dillo('ESITI', JSON.stringify(esiti));
} finally { await browser.close(); for (const s of server) await s.chiudi(); for (const d of cartelle) await rm(d, { recursive: true, force: true }); }
