import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcola, CONVERSIONI } from '../app/modello.js';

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
  assert.ok(cod({ oreFrigo: 48 }).includes('farina-forte'));
  assert.ok(cod({ impasto: 300 }).includes('dose-piccola'));
});

test('ingressi non validi', () => {
  for (const i of [{ impasto: 0 }, { oreFrigo: -1 }, { oreFrigo: 0, oreAmbiente: 0 }, { idratazione: 20 }, { tipo: 'focaccia' }, { tAmbiente: NaN }]) {
    assert.throws(() => calcola({ ...base, ...i }), RangeError);
  }
});
