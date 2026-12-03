import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calcola, CONVERSIONI, wConsigliato, miscela } from '../app/modello.js';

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
