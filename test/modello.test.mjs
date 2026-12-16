import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as M from '../app/modello.js';
import { griglia } from './dati/griglia-c16.mjs';
const { calcola, CONVERSIONI, wConsigliato, miscela } = M;

const base = { tipo: 'tonda', impasto: 1000, idratazione: 65, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 6 };
const ore = (r, c) => r.eventi.find((e) => e.codice === c)?.ore;

test('la somma degli ingredienti è il peso dell\'impasto', () => {
  for (const tipo of ['tonda', 'teglia']) {
    const g = calcola({ ...base, tipo }).grammi;
    assert.ok(Math.abs(g.farina + g.acqua + g.sale + g.olio + g.fresco - 1000) < 0.01);
  }
});

test('valori predefiniti per tipo', () => {
  assert.deepEqual([calcola(base).percentuali.sale, calcola(base).percentuali.olio], [2.8, 0]);
  const t = calcola({ ...base, tipo: 'teglia' }).percentuali;
  assert.deepEqual([t.sale, t.olio], [2.2, 3]);
});

test('tabella De Santis entro ±25% (21 righe)', () => {
  const DS = [[18,6,0,.38],[20,6,0,.29],[26,6,0,.15],[20,8,0,.21],[22,8,0,.16],[26,8,0,.11],[20,12,0,.13],[22,12,0,.10],
    [18,24,0,.07],[20,24,0,.06],[22,24,0,.04],[26,24,0,.03],
    [18,6,18,.27],[20,6,18,.21],[22,6,18,.16],[18,8,40,.16],[20,8,40,.12],[22,8,40,.10],[18,8,64,.13],[20,8,64,.10],[22,8,64,.08]];
  for (const [ta, ha, hf, d] of DS) {
    const l = calcola({ ...base, idratazione: hf ? 65 : 62, tAmbiente: ta, oreAmbiente: ha, oreFrigo: hf }).percentuali.lievito;
    assert.ok(Math.abs(l / d - 1) <= 0.25, `${ta}°C ${ha}h frigo ${hf}h: ${l} contro ${d}`);
  }
});

test('teglia: ricette N1, N2, T4 tra 0,5% e 1,0%', () => {
  for (const [ta, ha, hf, tf] of [[22, 5, 24, 5], [21, 4, 24, 4], [22, 3.5, 44, 4]]) {
    const l = calcola({ ...base, tipo: 'teglia', idratazione: 80, tAmbiente: ta, oreAmbiente: ha, oreFrigo: hf, tFrigo: tf }).percentuali.lievito;
    assert.ok(l >= 0.5 && l <= 1.0, String(l));
  }
});

test('conversioni tra lieviti', () => {
  const g = calcola(base).grammi;
  assert.equal(g.secco, g.fresco * CONVERSIONI.secco);
  assert.equal(g.istantaneo, g.fresco * 0.33);
});

test('sequenza oraria', () => {
  const t = calcola(base);
  assert.deepEqual([ore(t, 'staglio'), ore(t, 'forno'), ore(t, 'stesura')], [24, 30, undefined]);
  const g = calcola({ ...base, tipo: 'teglia', oreAmbiente: 5 });
  assert.deepEqual([ore(g, 'staglio'), ore(g, 'stesura'), ore(g, 'forno')], [24, 28, 29]);
  // forno di casa: accensione prima del forno, temperatura per tipo
  assert.deepEqual([ore(t, 'accensione'), ore(g, 'accensione')], [29.25, 28.5]);
  assert.match(t.forno.gradi, /massimo/);
  assert.match(g.forno.gradi, /250 °C/);
  assert.match(g.eventi.at(-1).nome, /250 °C/);
  assert.equal(ore(calcola({ ...base, oreFrigo: 0, oreAmbiente: 8 }), 'staglio'), 0.5);
  const e = calcola(base).eventi.map((x) => x.ore);
  assert.deepEqual(e, [...e].sort((a, b) => a - b));
});

test('avvisi', () => {
  assert.deepEqual(calcola(base).avvisi, []);
  const cod = (i) => calcola({ ...base, ...i }).avvisi.map((a) => a.codice);
  assert.ok(cod({ oreAmbiente: 2 }).includes('ambiente-corto'));
  assert.ok(cod({ oreFrigo: 80 }).includes('fuori-intervallo'));
  assert.ok(cod({ tipo: 'teglia' }).includes('teglia-provvisoria'));
  // C10: l'avviso oltre 48 h è sostituito da quello oltre la scala delle farine (D19)
  assert.ok(!cod({ oreFrigo: 48 }).some((c) => c.startsWith('farina')));
  assert.ok(cod({ oreFrigo: 72, oreAmbiente: 12 }).includes('farina-oltre'));
  assert.ok(cod({ impasto: 300 }).includes('dose-piccola'));
});

test('ingressi non validi', () => {
  for (const i of [{ impasto: 0 }, { oreFrigo: -1 }, { oreFrigo: 0, oreAmbiente: 0 }, { idratazione: 20 }, { tipo: 'focaccia' }, { tAmbiente: NaN }]) {
    assert.throws(() => calcola({ ...base, ...i }), RangeError);
  }
});

// --- C10 farina-w-miscela (D19, D20, P-013) ---
const w = (oreFrigo, oreAmbiente, idratazione = 65, tipo = 'tonda') => { const f = calcola({ ...base, tipo, oreFrigo, oreAmbiente, idratazione }).farinaW; return [f.min, f.max]; };

test('W consigliato: esempi della specifica', () => {
  assert.deepEqual(w(24, 6), [300, 350]);
  assert.deepEqual(w(0, 8), [259, 309]);
  assert.deepEqual(w(48, 6), [333, 383]);
  assert.deepEqual(w(0, 6, 80, 'teglia'), [275, 325]);
  assert.deepEqual(w(72, 24), [350, 400]);
  assert.equal(calcola({ ...base, oreFrigo: 72, oreAmbiente: 24 }).farinaW.oltre, true);
  assert.equal(calcola(base).farinaW.centro, 325);
});

test('W consigliato: non cala con le ore né con l\'idratazione, resta in 180–400', () => {
  const f = (a, b, c) => wConsigliato({ oreFrigo: a, oreAmbiente: b, idratazione: c });
  for (let fr = 0; fr <= 72; fr += 2) for (let am = 2; am <= 24; am += 0.5) for (let id = 55; id <= 90; id += 5) {
    const x = f(fr, am, id);
    assert.ok(x.min >= 180 && x.max <= 400 && x.max - x.min === 50, JSON.stringify([fr, am, id, x]));
    for (const y of [f(fr + 2, am, id), f(fr, am + 0.5, id), f(fr, am, id + 5)]) assert.ok(y.min >= x.min && y.max >= x.max, JSON.stringify([fr, am, id]));
  }
});

test('W consigliato: fasce delle schede dei mulini (banco di P-013) entro 31 W', () => {
  const [t, ...righe] = readFileSync(new URL('../prototipi/013-w-consigliato-miscela/fonti.csv', import.meta.url), 'utf8').trim().split('\n');
  const k = t.split(',');
  const fasce = righe.map((r) => Object.fromEntries(r.split(',').map((v, n) => [k[n], v]))).filter((f) => f.cond !== 'nd');
  assert.ok(fasce.length >= 20);
  let massima = 0;
  for (const f of fasce) {
    const x = wConsigliato({ oreFrigo: +f.frigo, oreAmbiente: +f.amb, idratazione: f.idratazione === '' ? 60 : +f.idratazione });
    const d = x.max < +f.w_lo ? +f.w_lo - x.max : x.min > +f.w_hi ? x.min - +f.w_hi : 0;
    massima = Math.max(massima, d);
    assert.ok(d <= 31, f.id + ': ' + d);
  }
  assert.equal(massima, 31); // la distanza misurata in P-013 (Dallagiovanna, 16 h a temperatura ambiente)
});

test('miscela di due farine: media pesata, senza estrapolare', () => {
  assert.deepEqual(miscela(600, 240, 400, 330), { g1: 263, g2: 337, w: (263 * 240 + 337 * 400) / 600, raggiunto: true });
  const inv = miscela(600, 400, 240, 330); // ordine scambiato: stessi grammi a meno dell'arrotondamento
  assert.ok(inv.g1 + inv.g2 === 600 && Math.abs(inv.g1 - 337) <= 1 && Math.abs(inv.w - 330) < 1 && inv.raggiunto);
  assert.deepEqual(miscela(600, 220, 260, 325), { g1: 0, g2: 600, w: 260, raggiunto: false });
  assert.deepEqual(miscela(600, 360, 400, 325), { g1: 600, g2: 0, w: 360, raggiunto: false });
  assert.deepEqual(miscela(600, 300, 300, 325), { g1: 600, g2: 0, w: 300, raggiunto: false });
});

test('miscela nel piano: facoltativa, sulla farina del piano, mai sulle dosi', () => {
  const senza = calcola(base);
  assert.equal(senza.miscela, undefined);
  const con = calcola({ ...base, w1: 240, w2: 400 });
  assert.deepEqual(con.grammi, senza.grammi);
  assert.deepEqual(con.eventi, senza.eventi);
  assert.equal(con.miscela.g1 + con.miscela.g2, Math.round(senza.grammi.farina));
  assert.ok(Math.abs(con.miscela.w - 325) <= 1 && con.miscela.raggiunto);
  // un solo W: nessuna miscela e nessun avviso
  const uno = calcola({ ...base, w1: 240 });
  assert.equal(uno.miscela, undefined);
  assert.deepEqual(uno.avvisi, []);
  assert.deepEqual(calcola({ ...base, w1: 240, w2: NaN }).avvisi, []);
  // W fuori da 90–450: avviso, nessuna miscela, dosi invariate
  for (const i of [{ w1: 40, w2: 400 }, { w1: 240, w2: 900 }, { w1: 40 }]) {
    const r = calcola({ ...base, ...i });
    assert.deepEqual(r.avvisi.map((a) => a.codice), ['w-non-valido']);
    assert.equal(r.miscela, undefined);
    assert.deepEqual(r.grammi, senza.grammi);
  }
});

// --- C16 puntata-modello (D23, Q35): criterio in openspec/changes/puntata-modello/design.md ---
const P = (ore, pieghe, intervallo) => ({ ore, pieghe, intervallo });
const vicino = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} contro ${b}`);
const codici = (r) => r.avvisi.map((a) => a.codice);
const proposta = (...a) => (typeof M.puntataProposta === 'function' ? M.puntataProposta(...a) : undefined);

test('C16 punto 1: senza puntata il risultato è quello del codice com\'era (f77aa08)', () => {
  const rif = JSON.parse(gunzipSync(readFileSync(new URL('./dati/calcola-f77aa08.json.gz', import.meta.url))));
  const g = griglia();
  assert.equal(rif.length, g.length);
  g.forEach((i, n) => {
    assert.deepEqual(calcola(i), rif[n]);
    for (const puntata of [null, undefined]) assert.deepEqual(calcola({ ...i, puntata }), rif[n]);
  });
});

test('C16 punto 2: dose e W con la puntata contata a temperatura ambiente', () => {
  const teglia = { ...base, tipo: 'teglia', idratazione: 80, tAmbiente: 22, oreAmbiente: 5 };
  // non regressione
  vicino(calcola(base).grammi.fresco, 1.14, 0.005);
  vicino(calcola(teglia).grammi.fresco, 3.58, 0.005);
  assert.ok(!codici(calcola({ ...base, oreFrigo: 72, oreAmbiente: 9 })).includes('farina-oltre'));
  // nuove
  let r = calcola({ ...base, puntata: P(1, 2, 20) });
  vicino(r.grammi.fresco, 1.02, 0.005, 'fresco'); vicino(r.teq, 9.611, 0.001, 'teq');
  assert.deepEqual([r.farinaW.min, r.farinaW.max], [303, 353]);
  r = calcola({ ...base, puntata: P(2.5, 3, 25) });
  vicino(r.grammi.fresco, 0.87, 0.005, 'fresco'); vicino(r.teq, 10.941, 0.001, 'teq');
  assert.deepEqual([r.farinaW.min, r.farinaW.max], [308, 358]);
  r = calcola({ ...teglia, puntata: P(2, 4, 20) });
  vicino(r.grammi.fresco, 2.74, 0.005, 'fresco'); vicino(r.teq, 11.291, 0.001, 'teq');
  assert.deepEqual([r.farinaW.min, r.farinaW.max], [301, 351]);
  const m = calcola({ ...base, w1: 240, w2: 400, puntata: P(1, 2, 20) }).miscela;
  assert.deepEqual([m.g1, m.g2], [268, 327]);
  assert.ok(codici(calcola({ ...base, oreFrigo: 72, oreAmbiente: 9, puntata: P(3, 0, 20) })).includes('farina-oltre'));
});

const fuoriEventi = (r) => r.eventi.filter((e) => e.codice !== 'impasto' && e.codice !== 'frigo');
const avvisiBase = (r) => codici(r).filter((c) => c !== 'dose-piccola' && c !== 'farina-oltre').sort();
function eventiConPuntata(i, p, dettaglio) {
  const s = calcola(i), c = calcola({ ...i, puntata: p });
  const ctx = JSON.stringify([i, p]);
  assert.deepEqual(fuoriEventi(c), fuoriEventi(s), ctx);
  assert.equal(c.eventi.length, s.eventi.length + 1, ctx);
  assert.deepEqual(c.eventi[0], { codice: 'impasto', nome: 'Impasto e puntata', ore: 0, dettaglio }, ctx);
  assert.deepEqual(c.eventi[1], { codice: 'frigo', nome: 'In frigo', ore: p.ore }, ctx);
  assert.deepEqual(c.puntata, p, ctx);
  assert.deepEqual(avvisiBase(c), [...avvisiBase(s), 'puntata-indicativa'].sort(), ctx);
}
const dettaglio = (p) => (p.pieghe ? p.pieghe + ' serie di pieghe ogni ' + p.intervallo + ' min' : 'senza pieghe');

test('C16 punto 3: eventi e uscite con la puntata', () => {
  // non regressione: senza puntata il primo evento è «Impasto e frigo», nessun evento frigo
  assert.equal(calcola(base).eventi[0].nome, 'Impasto e frigo');
  assert.ok(!calcola(base).eventi.some((e) => e.codice === 'frigo'));
  // nuove
  eventiConPuntata(base, P(1, 2, 20), '2 serie di pieghe ogni 20 min');
  eventiConPuntata(base, P(2.5, 3, 25), '3 serie di pieghe ogni 25 min');
  eventiConPuntata(base, P(1, 1, 25), '1 serie di pieghe ogni 25 min');
  eventiConPuntata(base, P(3, 0, 20), 'senza pieghe');
  eventiConPuntata({ ...base, tipo: 'teglia', idratazione: 80, tAmbiente: 22, oreAmbiente: 5 }, P(2, 4, 20), '4 serie di pieghe ogni 20 min');
  eventiConPuntata({ ...base, w1: 240, w2: 400 }, P(1, 2, 20), '2 serie di pieghe ogni 20 min');
  let n = 0;
  for (const i of griglia().filter((x) => x.oreFrigo >= 6)) {
    const pr = proposta(i.idratazione, i.oreFrigo);
    assert.ok(pr, 'proposta mancante ' + JSON.stringify(i));
    eventiConPuntata(i, pr, dettaglio(pr));
    eventiConPuntata(i, P(3, 6, 25), '6 serie di pieghe ogni 25 min');
    n++;
  }
  assert.equal(n, 1296);
});

const VALIDE = [
  [{}, P(0.5, 1, 15)], [{}, P(3, 2, 20)], [{ oreFrigo: 3 }, P(2, 2, 20)], [{}, P(1, 0, 20)], [{}, P(3, 6, 25)],
  [{}, P(1, 2, 10)], [{}, P(1, 1, 45)], [{}, P(1, 2, 25)],
];
const NON_VALIDE = [
  [{ oreFrigo: 0, oreAmbiente: 8 }, P(1, 2, 20), /frigo/], [{ oreFrigo: 2 }, P(1.5, 2, 20), /frigo/], [{ oreFrigo: 2.25 }, P(1.5, 2, 20), /frigo/],
  [{}, P(0.4, 0, 20), /durata/], [{}, P(3.5, 2, 20), /durata/], [{}, P(1.25, 1, 20), /durata/],
  [{}, P(2, 7, 10), /numero di serie/], [{}, P(1, -1, 20), /numero di serie/], [{}, P(1, 1.5, 20), /numero di serie/],
  [{}, P(1, 1, 50), /intervallo/], [{}, P(1, 1, 9), /intervallo/], [{}, P(1, 1, 12), /intervallo/],
  [{}, P(1, 3, 20), /oltre la puntata/],
  [{}, P('1', 2, 20), /formato/], [{}, P(NaN, 2, 20), /formato/], [{}, P(Infinity, 2, 20), /formato/], [{}, { pieghe: 2, intervallo: 20 }, /formato/],
  [{}, 1, /formato/], [{}, 'x', /formato/], [{}, [1, 2, 20], /formato/],
];

test('C16 punto 4: puntate valide e non valide', () => {
  // non regressione: gli stessi ingressi senza puntata non lanciano e non hanno avvisi della puntata
  for (const [i] of [...VALIDE, ...NON_VALIDE]) assert.ok(!codici(calcola({ ...base, ...i })).some((c) => c.startsWith('puntata')));
  // nuove
  for (const [i, p] of VALIDE) {
    const r = calcola({ ...base, ...i, puntata: p });
    assert.ok(codici(r).includes('puntata-indicativa') && !codici(r).includes('puntata-non-valida'), JSON.stringify([i, p]));
    assert.deepEqual(r.puntata, p);
  }
  for (const [i, p, motivo] of NON_VALIDE) {
    const ctx = JSON.stringify([i, p, String(motivo)]);
    const s = calcola({ ...base, ...i });
    let r;
    assert.doesNotThrow(() => { r = calcola({ ...base, ...i, puntata: p }); }, ctx);
    const nv = r.avvisi.filter((a) => a.codice === 'puntata-non-valida');
    assert.equal(nv.length, 1, ctx);
    assert.match(nv[0].testo, motivo, ctx);
    assert.ok(!codici(r).includes('puntata-indicativa'), ctx);
    assert.equal(r.puntata, undefined, ctx);
    assert.ok(!r.eventi.some((e) => e.codice === 'frigo'), ctx);
    assert.deepEqual([r.grammi, r.teq, r.farinaW, r.eventi], [s.grammi, s.teq, s.farinaW, s.eventi], ctx);
  }
});

/** Regola di §7 scritta a parte: fascia, poi la puntata scende a mezz'ore finché restano 1 h di frigo, poi le serie. */
function regola(idr, frigo) {
  const [ore, pieghe, intervallo] = idr < 62 ? [0.5, 1, 15] : idr < 70 ? [1, 2, 20] : idr < 78 ? [1.5, 3, 20] : [2, 4, 20];
  let p = ore;
  while (p >= 0.5 && frigo - p < 1) p -= 0.5;
  if (p < 0.5) return null;
  let s = pieghe;
  while (s > 0 && s * intervallo >= p * 60) s--;
  return { ore: p, pieghe: s, intervallo };
}

test('C16 punto 5: puntata proposta dalla regola di §7', () => {
  // non regressione: il calcolo senza puntata non dipende dalla proposta
  assert.deepEqual(calcola(base).avvisi, []);
  // nuove
  assert.equal(typeof M.puntataProposta, 'function');
  const casi = [[61.9, 24, P(0.5, 1, 15)], [62, 24, P(1, 2, 20)], [69.9, 24, P(1, 2, 20)], [70, 24, P(1.5, 3, 20)], [77.9, 24, P(1.5, 3, 20)],
    [78, 24, P(2, 4, 20)], [80, 2, P(1, 2, 20)], [65, 1.5, P(0.5, 1, 20)], [65, 1.4, null], [65, 0, null]];
  for (const [idr, f, atteso] of casi) assert.deepEqual(M.puntataProposta(idr, f), atteso, idr + '% ' + f + ' h');
  for (let idr = 50; idr <= 90; idr += 0.5) for (let min = 0; min <= 72 * 60; min++) {
    const f = min / 60, pr = M.puntataProposta(idr, f);
    assert.deepEqual(pr, regola(idr, f), idr + '% ' + min + ' min');
    assert.equal(pr != null, f >= 1.5, idr + '% ' + min + ' min');
    if (pr) {
      const r = calcola({ ...base, idratazione: idr, oreFrigo: f, puntata: pr });
      assert.ok(codici(r).includes('puntata-indicativa') && !codici(r).includes('puntata-non-valida'), idr + '% ' + min + ' min');
    }
  }
});
