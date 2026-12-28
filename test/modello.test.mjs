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
const senzaDosePiccola = (r) => ({ ...r, avvisi: r.avvisi.filter((a) => a.codice !== 'dose-piccola') });
const proposta = (...a) => (typeof M.puntataProposta === 'function' ? M.puntataProposta(...a) : undefined);

test('C16 punto 1: senza puntata il risultato è quello del codice com\'era (f77aa08)', () => {
  const rif = JSON.parse(gunzipSync(readFileSync(new URL('./dati/calcola-f77aa08.json.gz', import.meta.url))));
  const g = griglia();
  assert.equal(rif.length, g.length);
  g.forEach((i, n) => {
    // C22: l'avviso della dose piccola ha soglia e testo nuovi, provati a parte
    const atteso = senzaDosePiccola(rif[n]);
    assert.deepEqual(senzaDosePiccola(calcola(i)), atteso);
    for (const puntata of [null, undefined]) assert.deepEqual(senzaDosePiccola(calcola({ ...i, puntata })), atteso);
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

// --- C19 grammi-lievito-e-testi: criterio in openspec/changes/grammi-lievito-e-testi/design.md ---
test('C19 punto 1 (F): grammi da pesare, 0,01 g sotto 1 g e 0,1 g da 1 g in su', async () => {
  const { grammiDaPesare } = await import('../app/modello.js');
  assert.equal(typeof grammiDaPesare, 'function');
  assert.deepEqual([0.0294, 0.994, 0.996, 1.0484, 1.06, 4.291].map((g) => grammiDaPesare(g)), [0.03, 0.99, 1, 1, 1.1, 4.3]);
});

/** Uscita intera di calcola al commit di partenza (f0cf954), casi A–E del criterio e B con la puntata. */
const USCITE_F0CF954 = [
  { nome: 'A', ingressi: { tipo: 'tonda', impasto: 300, idratazione: 65, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 6 },
    uscita: { ingressi: { tFrigo: 4, tipo: 'tonda', impasto: 300, idratazione: 65, tAmbiente: 20, oreFrigo: 24, oreAmbiente: 6 }, teq: 8.724786496038583,
      percentuali: { idratazione: 65, sale: 2.8, olio: 0, lievito: 0.19182268466831517 },
      grammi: { farina: 178.5801208688114, acqua: 116.07707856472742, sale: 5.000243384326719, olio: 0, fresco: 0.3425571821344762, secco: 0.1370228728537905, istantaneo: 0.11304387010437716 },
      forno: { gradi: 'al massimo (250–300 °C)', modo: 'pietra o acciaio sul ripiano alto, preriscaldati 45 min; cottura 6–8 min', preriscaldo: 0.75 },
      farinaW: { min: 300, max: 350, centro: 325, oltre: false },
      eventi: [
        { codice: 'impasto', nome: 'Impasto e frigo', ore: 0 },
        { codice: 'uscita', nome: 'Uscita dal frigo', ore: 24 },
        { codice: 'staglio', nome: 'Staglio dei panielli', ore: 24 },
        { codice: 'accensione', nome: 'Accendi il forno al massimo (250–300 °C)', ore: 29.25 },
        { codice: 'forno', nome: 'In forno al massimo (250–300 °C)', ore: 30, dettaglio: 'pietra o acciaio sul ripiano alto, preriscaldati 45 min; cottura 6–8 min' },
      ],
      avvisi: [{ codice: 'dose-piccola', testo: "Meno di 1 g di lievito fresco: usa una bilancia da 0,01 g. Oppure sciogli 1 g di lievito in 99 g d'acqua, mescola, usa 34 g di questa soluzione e togli 34 g dall'acqua della ricetta." }] } },
  { nome: 'B', ingressi: { tipo: 'tonda', impasto: 1000, idratazione: 65, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 6 },
    uscita: { ingressi: { tFrigo: 4, tipo: 'tonda', impasto: 1000, idratazione: 65, tAmbiente: 20, oreFrigo: 24, oreAmbiente: 6 }, teq: 8.724786496038583,
      percentuali: { idratazione: 65, sale: 2.8, olio: 0, lievito: 0.19182268466831517 },
      grammi: { farina: 595.2670695627047, acqua: 386.92359521575804, sale: 16.66747794775573, olio: 0, fresco: 1.1418572737815875, secco: 0.456742909512635, istantaneo: 0.3768129003479239 },
      forno: { gradi: 'al massimo (250–300 °C)', modo: 'pietra o acciaio sul ripiano alto, preriscaldati 45 min; cottura 6–8 min', preriscaldo: 0.75 },
      farinaW: { min: 300, max: 350, centro: 325, oltre: false },
      eventi: [
        { codice: 'impasto', nome: 'Impasto e frigo', ore: 0 },
        { codice: 'uscita', nome: 'Uscita dal frigo', ore: 24 },
        { codice: 'staglio', nome: 'Staglio dei panielli', ore: 24 },
        { codice: 'accensione', nome: 'Accendi il forno al massimo (250–300 °C)', ore: 29.25 },
        { codice: 'forno', nome: 'In forno al massimo (250–300 °C)', ore: 30, dettaglio: 'pietra o acciaio sul ripiano alto, preriscaldati 45 min; cottura 6–8 min' },
      ],
      avvisi: [] } },
  { nome: 'C', ingressi: { tipo: 'tonda', impasto: 250, idratazione: 65, tAmbiente: 26, oreFrigo: 72, tFrigo: 4, oreAmbiente: 8 },
    uscita: { ingressi: { tFrigo: 4, tipo: 'tonda', impasto: 250, idratazione: 65, tAmbiente: 26, oreFrigo: 72, oreAmbiente: 8 }, teq: 23.26649357937,
      percentuali: { idratazione: 65, sale: 2.8, olio: 0, lievito: 0.05976051722686393 },
      grammi: { farina: 148.93384765334713, acqua: 96.80700097467563, sale: 4.170147734293719, olio: 0, fresco: 0.0890036376835098, secco: 0.03560145507340392, istantaneo: 0.029371200435558235 },
      forno: { gradi: 'al massimo (250–300 °C)', modo: 'pietra o acciaio sul ripiano alto, preriscaldati 45 min; cottura 6–8 min', preriscaldo: 0.75 },
      farinaW: { min: 350, max: 400, centro: 375, oltre: false },
      eventi: [
        { codice: 'impasto', nome: 'Impasto e frigo', ore: 0 },
        { codice: 'uscita', nome: 'Uscita dal frigo', ore: 72 },
        { codice: 'staglio', nome: 'Staglio dei panielli', ore: 72 },
        { codice: 'accensione', nome: 'Accendi il forno al massimo (250–300 °C)', ore: 79.25 },
        { codice: 'forno', nome: 'In forno al massimo (250–300 °C)', ore: 80, dettaglio: 'pietra o acciaio sul ripiano alto, preriscaldati 45 min; cottura 6–8 min' },
      ],
      avvisi: [{ codice: 'dose-piccola', testo: "Meno di 1 g di lievito fresco: usa una bilancia da 0,01 g. Oppure sciogli 1 g di lievito in 99 g d'acqua, mescola, usa 9 g di questa soluzione e togli 9 g dall'acqua della ricetta." }] } },
  { nome: 'D', ingressi: { tipo: 'teglia', impasto: 1000, idratazione: 80, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 5 },
    uscita: { ingressi: { tFrigo: 4, tipo: 'teglia', impasto: 1000, idratazione: 80, tAmbiente: 20, oreFrigo: 24, oreAmbiente: 5 }, teq: 7.724786496038583,
      percentuali: { idratazione: 80, sale: 2.2, olio: 3, lievito: 0.7981102750398327 },
      grammi: { farina: 537.6398709219552, acqua: 430.11189673756417, sale: 11.828077160283014, olio: 16.129196127658656, fresco: 4.290959052539018, secco: 1.7163836210156074, istantaneo: 1.4160164873378762 },
      forno: { gradi: 'a 250 °C', modo: 'statico, teglia sul fondo per i primi 5 min, poi sul ripiano basso; cottura 15–20 min', preriscaldo: 0.5 },
      farinaW: { min: 294, max: 344, centro: 319, oltre: false },
      eventi: [
        { codice: 'impasto', nome: 'Impasto e frigo', ore: 0 },
        { codice: 'uscita', nome: 'Uscita dal frigo', ore: 24 },
        { codice: 'staglio', nome: 'Staglio in panetti', ore: 24 },
        { codice: 'stesura', nome: 'Stesura in teglia', ore: 28 },
        { codice: 'accensione', nome: 'Accendi il forno a 250 °C', ore: 28.5 },
        { codice: 'forno', nome: 'In forno a 250 °C', ore: 29, dettaglio: 'statico, teglia sul fondo per i primi 5 min, poi sul ripiano basso; cottura 15–20 min' },
      ],
      avvisi: [{ codice: 'teglia-provvisoria', testo: "Dose della teglia provvisoria: le ricette pubblicate vanno da 2 a 6 volte la tonda. Annota com'è andata." }] } },
  { nome: 'E', ingressi: { tipo: 'tonda', impasto: 873, idratazione: 65, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 6 },
    uscita: { ingressi: { tFrigo: 4, tipo: 'tonda', impasto: 873, idratazione: 65, tAmbiente: 20, oreFrigo: 24, oreAmbiente: 6 }, teq: 8.724786496038583,
      percentuali: { idratazione: 65, sale: 2.8, olio: 0, lievito: 0.19182268466831517 },
      grammi: { farina: 519.6681517282412, acqua: 337.7842986233568, sale: 14.550708248390753, olio: 0, fresco: 0.9968414000113259, secco: 0.3987365600045304, istantaneo: 0.32895766200373755 },
      forno: { gradi: 'al massimo (250–300 °C)', modo: 'pietra o acciaio sul ripiano alto, preriscaldati 45 min; cottura 6–8 min', preriscaldo: 0.75 },
      farinaW: { min: 300, max: 350, centro: 325, oltre: false },
      eventi: [
        { codice: 'impasto', nome: 'Impasto e frigo', ore: 0 },
        { codice: 'uscita', nome: 'Uscita dal frigo', ore: 24 },
        { codice: 'staglio', nome: 'Staglio dei panielli', ore: 24 },
        { codice: 'accensione', nome: 'Accendi il forno al massimo (250–300 °C)', ore: 29.25 },
        { codice: 'forno', nome: 'In forno al massimo (250–300 °C)', ore: 30, dettaglio: 'pietra o acciaio sul ripiano alto, preriscaldati 45 min; cottura 6–8 min' },
      ],
      avvisi: [] } },
  { nome: 'B con puntata', ingressi: { tipo: 'tonda', impasto: 1000, idratazione: 65, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 6, puntata: { ore: 1, pieghe: 2, intervallo: 20 } },
    uscita: { ingressi: { tFrigo: 4, tipo: 'tonda', impasto: 1000, idratazione: 65, tAmbiente: 20, oreFrigo: 24, oreAmbiente: 6, puntata: { ore: 1, pieghe: 2, intervallo: 20 } }, teq: 9.611253725370307,
      percentuali: { idratazione: 65, sale: 2.8, olio: 0, lievito: 0.17097474377384803 },
      grammi: { farina: 595.3409519266166, acqua: 386.9716187523008, sale: 16.669546653945265, olio: 0, fresco: 1.0178826671373207, secco: 0.4071530668549283, istantaneo: 0.33590128015531584 },
      forno: { gradi: 'al massimo (250–300 °C)', modo: 'pietra o acciaio sul ripiano alto, preriscaldati 45 min; cottura 6–8 min', preriscaldo: 0.75 },
      farinaW: { min: 303, max: 353, centro: 328, oltre: false },
      puntata: { ore: 1, pieghe: 2, intervallo: 20 },
      eventi: [
        { codice: 'impasto', nome: 'Impasto e puntata', ore: 0, dettaglio: '2 serie di pieghe ogni 20 min' },
        { codice: 'frigo', nome: 'In frigo', ore: 1 },
        { codice: 'uscita', nome: 'Uscita dal frigo', ore: 24 },
        { codice: 'staglio', nome: 'Staglio dei panielli', ore: 24 },
        { codice: 'accensione', nome: 'Accendi il forno al massimo (250–300 °C)', ore: 29.25 },
        { codice: 'forno', nome: 'In forno al massimo (250–300 °C)', ore: 30, dettaglio: 'pietra o acciaio sul ripiano alto, preriscaldati 45 min; cottura 6–8 min' },
      ],
      avvisi: [{ codice: 'puntata-indicativa', testo: "Con la puntata la dose è indicativa: le ore di puntata contano come ore a temperatura ambiente, non ancora provato su un impasto reale. Annota com'è andata." }] } },
];
test('C19 punto 9: l\'uscita di calcola è quella del commit di partenza (f0cf954), con l\'avviso della dose piccola di C22', async (t) => {
  for (const c of USCITE_F0CF954) await t.test('caso ' + c.nome, () => assert.deepEqual(calcola(c.ingressi), c.uscita));
});

// --- C22 correzioni-username-e-teglia (Q52): criterio in openspec/changes/correzioni-username-e-teglia/design.md ---
const BILANCIA = (lievito) => `Meno di 1 g di lievito ${lievito}: usa una bilancia da 0,01 g.`;
const SOLUZIONE = (lievito, g) => BILANCIA(lievito) + ` Oppure sciogli 1 g di lievito in 99 g d'acqua, mescola, usa ${g} g di questa soluzione e togli ${g} g dall'acqua della ricetta.`;
test('C22 punto 7: avviso della dose piccola per il lievito scelto, con la soluzione', async (t) => {
  const caso = (nome, i, atteso) => t.test(nome, () => assert.deepEqual(calcola({ ...base, ...i }).avvisi.filter((a) => a.codice === 'dose-piccola').map((a) => a.testo), atteso));
  await caso('(F) 300 g fresco', { impasto: 300, lievito: 'fresco' }, [SOLUZIONE('fresco', 34)]);
  await caso('(F) 300 g secco', { impasto: 300, lievito: 'secco' }, [SOLUZIONE('secco attivo', 14)]);
  await caso('(F) 300 g istantaneo', { impasto: 300, lievito: 'istantaneo' }, [SOLUZIONE('istantaneo', 11)]);
  await caso('(F) 300 g senza lievito indicato', { impasto: 300 }, [SOLUZIONE('fresco', 34)]);
  await caso('(F) 250 g fresco', { impasto: 250, lievito: 'fresco' }, [SOLUZIONE('fresco', 29)]);
  await caso('(F) 500 g fresco', { impasto: 500, lievito: 'fresco' }, [SOLUZIONE('fresco', 57)]);
  await caso('1000 g fresco: nessun avviso', { lievito: 'fresco' }, []);
  await caso('(F) 1000 g secco', { lievito: 'secco' }, [SOLUZIONE('secco attivo', 46)]);
  await caso('(F) 1000 g istantaneo', { lievito: 'istantaneo' }, [SOLUZIONE('istantaneo', 38)]);
  await caso('(F) 873 g fresco, mostrato 1,0 g: nessun avviso', { impasto: 873, lievito: 'fresco' }, []);
  const breve = { impasto: 100, oreFrigo: 0, lievito: 'fresco' };
  await caso('(F) soluzione oltre l\'acqua', { ...breve, idratazione: 55, oreAmbiente: 1, tAmbiente: 26 }, [BILANCIA('fresco')]);
  await caso('(F) 39 g contro 38,59 g d\'acqua', { ...breve, oreAmbiente: 2, tAmbiente: 24 }, [BILANCIA('fresco')]);
  await caso('(F) meno di 1 g di soluzione', { impasto: 100, oreFrigo: 72, oreAmbiente: 24, tAmbiente: 26, lievito: 'istantaneo' }, [BILANCIA('istantaneo')]);
});
test('C22 punto 8: il lievito scelto cambia solo l\'avviso della dose piccola', () => {
  const resto = (r) => { const { ingressi: { lievito, ...ingressi }, ...x } = senzaDosePiccola(r); return { ...x, ingressi }; };
  for (const i of griglia()) for (const puntata of [undefined, P(1, 2, 20)]) {
    const rif = resto(calcola({ ...i, puntata }));
    for (const lievito of ['fresco', 'secco', 'istantaneo']) {
      const r = calcola({ ...i, puntata, lievito });
      assert.equal(r.ingressi.lievito, lievito);
      assert.deepEqual(resto(r), rif);
    }
  }
});
