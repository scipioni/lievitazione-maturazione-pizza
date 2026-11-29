import { test } from 'node:test';
import assert from 'node:assert/strict';
import { salva, osservazione, ricetta, erroreStimato, riepilogo, classifica, quantita, esportaJSON, esportaCSV, importa } from '../app/ricette.js';
import { calcola } from '../app/modello.js';

const teglia = { tipo: 'teglia', lievito: 'fresco', impasto: 1000, idratazione: 80, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 5 };
const R = (nome = 'x', i = teglia) => salva([], nome, i)[0];

test('la ricetta salvata ricorda quantità e lievito nel tipo scelto', () => {
  const r = R('s', { ...teglia, lievito: 'secco' });
  const g = calcola(teglia).grammi;
  assert.equal(r.ingressi.lievito, 'secco');
  assert.ok(Math.abs(r.quantita.lievito - g.secco) < 0.01);
  assert.ok(Math.abs(r.quantita.farina - g.farina) < 0.1);
  assert.equal(quantita({ ...teglia, lievito: 'istantaneo' }).lievito, Math.round(g.istantaneo * 100) / 100);
});

test('errore stimato: teglia pronta 2 h prima = +42,8%, in orario = 0, lievito usato diverso', () => {
  const r = R();
  assert.ok(Math.abs(100 * erroreStimato(r, { scartoOre: -2 }) - 42.8) < 0.2);
  assert.ok(Math.abs(erroreStimato(r, { scartoOre: 0 })) < 0.005);
  assert.equal(erroreStimato(r, { scartoOre: null }), null);
  assert.ok(erroreStimato(r, { scartoOre: 2 }) < 0, 'in ritardo: il modello dà poco lievito');
  // usato il doppio del lievito ed è pronta in orario: il modello dà la metà del necessario
  assert.ok(Math.abs(erroreStimato(r, { scartoOre: 0, lievitoGrammi: 2 * r.quantita.lievito }) + 0.5) < 0.01);
  // usato secco nella quantità equivalente: come il fresco
  const sec = erroreStimato(r, { scartoOre: 0, lievitoTipo: 'secco', lievitoGrammi: r.quantita.lievito * 0.4 });
  assert.ok(Math.abs(sec) < 0.01);
});

test('risalvare con lo stesso nome conserva le osservazioni', () => {
  let l = salva([], 'Sabato', teglia);
  l[0].osservazioni.push(osservazione({ esito: 'giusto' }), osservazione({ esito: 'troppo' }));
  l = salva(l, 'Sabato', { ...teglia, oreFrigo: 48 });
  assert.equal(l.length, 1);
  assert.equal(l[0].ingressi.oreFrigo, 48);
  assert.equal(l[0].osservazioni.length, 2);
});

test('riepilogo e classifica: media ponderata, filtro per tipo', () => {
  const a = R('A'), b = R('B'), c = R('C', { ...teglia, tipo: 'tonda', idratazione: 65 }), d = R('D');
  a.osservazioni = [5, 5, 4].map((v) => osservazione({ esito: 'giusto', voto: v }));
  b.osservazioni = [osservazione({ esito: 'giusto', voto: 5 })];          // una sola prova da 5
  c.osservazioni = [osservazione({ esito: 'poco', voto: 2, data: '2026-01-01' }), osservazione({ esito: 'giusto', voto: 4, data: '2026-02-01' })];
  d.osservazioni = [osservazione({ esito: 'troppo' })];                  // senza voto: fuori classifica
  const s = riepilogo(c);
  assert.deepEqual([s.numero, s.voti, s.votoMedio, s.ultimoEsito], [2, 2, 3, 'giusto']);
  const cl = classifica([a, b, c, d]);
  assert.deepEqual(cl.map((x) => x.ricetta.nome), ['A', 'B', 'C']);
  assert.deepEqual(classifica([a, b, c, d], 'tonda').map((x) => x.ricetta.nome), ['C']);
});

test('osservazioni e ricette non valide si scartano', () => {
  assert.equal(osservazione({ esito: 'boh' }), null);
  assert.equal(osservazione({ esito: 'giusto', voto: 9 }).voto, null);
  assert.equal(osservazione({ esito: 'giusto', lievitoTipo: 'madre' }).lievitoTipo, null);
  assert.equal(ricetta({ nome: '', ingressi: teglia }), null);
  assert.equal(ricetta({ nome: 'a', ingressi: { ...teglia, tipo: 'focaccia' } }), null);
  assert.equal(ricetta({ nome: 'a', ingressi: { ...teglia, lievito: undefined } }).ingressi.lievito, 'fresco');
});

test('CSV: intestazione, una riga per osservazione, virgolette', () => {
  const l = salva([], 'Teglia, "la mia"', teglia);
  l[0].osservazioni.push(osservazione({ esito: 'troppo', voto: 3, scartoOre: -2, farina: 'Petra 5', note: 'bolle,\ngrandi' }), osservazione({ esito: 'giusto' }));
  const csv = esportaCSV(l);
  assert.ok(csv.startsWith('﻿ricetta,tipo,'));
  const righe = csv.slice(1).trim().split('\r\n');
  assert.equal(righe.length, 3);
  assert.ok(righe[1].startsWith('"Teglia, ""la mia""",teglia,1000,80,24,4,5,20,'));
  assert.ok(/,42\.\d,/.test(righe[1]));
  assert.ok(righe[1].includes(',Petra 5,'));
  assert.ok(righe[1].endsWith('"bolle,\ngrandi"'));
});

test('importazione: nuove, unione senza duplicati, ingressi più recenti, file non valido', () => {
  const a = salva([], 'Sabato', teglia, new Date('2026-11-01'));
  a[0].osservazioni.push(osservazione({ esito: 'giusto' }));
  const file = esportaJSON(a);
  const r1 = importa([], file);
  assert.deepEqual([r1.nuove, r1.aggiornate, r1.scartate, r1.lista.length], [1, 0, 0, 1]);
  assert.deepEqual(r1.lista[0].quantita, a[0].quantita);
  const r2 = importa(r1.lista, file);
  assert.deepEqual([r2.nuove, r2.aggiornate, r2.lista[0].osservazioni.length], [0, 0, 1]);
  const b = salva(r1.lista.map((r) => ({ ...r, osservazioni: [...r.osservazioni] })), 'Sabato', { ...teglia, oreFrigo: 40 }, new Date('2026-11-20'));
  b[0].osservazioni.push(osservazione({ esito: 'troppo' }));
  const dati = JSON.parse(esportaJSON(b));
  dati.ricette.push({ nome: 'rotta', ingressi: { tipo: 'x' } });
  const r3 = importa(a, JSON.stringify(dati));
  assert.deepEqual([r3.nuove, r3.aggiornate, r3.scartate], [0, 1, 1]);
  assert.equal(r3.lista[0].ingressi.oreFrigo, 40);
  assert.equal(r3.lista[0].osservazioni.length, 2);
  assert.throws(() => importa(a, 'non json'), /JSON/);
  assert.throws(() => importa(a, '{"formato":"altro","ricette":[]}'), /esportazione/);
});
