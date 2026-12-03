import { test } from 'node:test';
import assert from 'node:assert/strict';
import { salva, osservazione, ricetta, erroreStimato, riepilogo, classifica, quantita, esportaJSON, esportaCSV, importa, elenco, aggiungiOsservazione, eliminaOsservazione, eliminaRicetta, TETTO } from '../app/ricette.js';
import { unisciListe } from '../app/unione.js';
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
  let l = salva([], 'Teglia, "la mia"', teglia);
  l = aggiungiOsservazione(l, l[0].id, { esito: 'troppo', voto: 3, scartoOre: -2, farina: 'Petra 5', note: 'bolle,\ngrandi' }, new Date('2026-11-01'));
  l = aggiungiOsservazione(l, l[0].id, { esito: 'giusto' }, new Date('2026-11-02'));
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
  let a = salva([], 'Sabato', teglia, new Date('2026-11-01'));
  a = aggiungiOsservazione(a, a[0].id, { esito: 'giusto' }, new Date('2026-11-02'));
  const file = esportaJSON(a);
  const r1 = importa([], file);
  assert.deepEqual([r1.nuove, r1.aggiornate, r1.scartate, r1.lista.length], [1, 0, 0, 1]);
  assert.deepEqual(r1.lista[0].quantita, a[0].quantita);
  const r2 = importa(r1.lista, file);
  assert.deepEqual([r2.nuove, r2.aggiornate, r2.lista[0].osservazioni.length], [0, 0, 1]);
  let b = salva(r1.lista, 'Sabato', { ...teglia, oreFrigo: 40 }, new Date('2026-11-20'));
  b = aggiungiOsservazione(b, b[0].id, { esito: 'troppo' }, new Date('2026-11-21'));
  const dati = JSON.parse(esportaJSON(b));
  dati.ricette.push({ nome: 'rotta', ingressi: { tipo: 'x' } });
  const r3 = importa(a, JSON.stringify(dati));
  assert.deepEqual([r3.nuove, r3.aggiornate, r3.scartate], [0, 1, 1]);
  assert.equal(r3.lista[0].ingressi.oreFrigo, 40);
  assert.equal(r3.lista[0].osservazioni.length, 2);
  assert.throws(() => importa(a, 'non json'), /JSON/);
  assert.throws(() => importa(a, '{"formato":"altro","ricette":[]}'), /esportazione/);
});

test('C8: dati salvati prima di C8 (senza id) si leggono e si uniscono per nome', () => {
  const vecchia = { nome: 'Sabato', ingressi: teglia, salvata: '2026-10-01T10:00:00.000Z', osservazioni: [{ id: 'v1', esito: 'giusto', data: '2026-10-02T12:00:00.000Z' }] };
  const r = ricetta(vecchia);
  assert.equal(r.id, 'nome:Sabato');
  assert.equal(r.nomeIl, vecchia.salvata);
  assert.deepEqual(r.osservazioni.map((o) => o.id), ['v1']);
  assert.deepEqual(elenco([r]).map((x) => x.nome), ['Sabato']);
});

test('C8: cancellazioni con data (D18): ricetta e osservazione non tornano unendo dati vecchi', () => {
  let l = salva([], 'Sabato', teglia, new Date('2026-11-01'));
  const id = l[0].id;
  l = aggiungiOsservazione(l, id, { id: 'a', esito: 'giusto' }, new Date('2026-11-02'));
  l = aggiungiOsservazione(l, id, { id: 'b', esito: 'troppo' }, new Date('2026-11-03'));
  const vecchia = structuredClone(l);
  l = eliminaOsservazione(l, id, 'a', new Date('2026-11-04'));
  assert.deepEqual(unisciListe(l, vecchia).find((r) => r.id === id).osservazioni.map((o) => o.id), ['b']);
  l = eliminaRicetta(l, id, new Date('2026-11-05'));
  assert.equal(elenco(unisciListe(l, vecchia)).length, 0);
  assert.equal(elenco(l).length, 0);
  // risalvare con lo stesso nome la fa rivivere, senza le osservazioni di prima
  l = salva(l, 'Sabato', { ...teglia, oreFrigo: 48 }, new Date('2026-11-06'));
  assert.equal(l.length, 1);
  assert.equal(elenco(l)[0].id, id);
  assert.deepEqual(elenco(l)[0].osservazioni, []);
  assert.equal(elenco(l)[0].ingressi.oreFrigo, 48);
});

test('C8: importare un backup riporta ricette e osservazioni cancellate; reimportare non cambia nulla', () => {
  let l = salva([], 'Sabato', teglia, new Date('2026-11-01'));
  const id = l[0].id;
  l = aggiungiOsservazione(l, id, { id: 'a', esito: 'giusto' }, new Date('2026-11-02'));
  const backup = esportaJSON(l);
  assert.ok(!backup.includes('eliminate'), 'il file per l\'utente non ha i segni di cancellazione');
  l = eliminaRicetta(l, id, new Date('2026-11-05'));
  const r = importa(l, backup, new Date('2026-11-06'));
  assert.deepEqual([r.nuove, r.aggiornate], [1, 0]);
  assert.deepEqual(elenco(r.lista)[0].osservazioni.map((o) => o.id), ['a']);
  const r2 = importa(r.lista, backup, new Date('2026-11-07'));
  assert.deepEqual([r2.nuove, r2.aggiornate], [0, 0]);
  // osservazione cancellata e poi reimportata: torna
  const l3 = eliminaOsservazione(r2.lista, id, 'a', new Date('2026-11-08'));
  const r3 = importa(l3, backup, new Date('2026-11-09'));
  assert.deepEqual([r3.nuove, r3.aggiornate], [0, 1]);
  assert.deepEqual(elenco(r3.lista)[0].osservazioni.map((o) => o.id), ['a']);
});

test('C8: tetto della ricetta (30 KB)', () => {
  let l = salva([], 'Piena', teglia, new Date('2026-11-01'));
  const id = l[0].id;
  assert.throws(() => { for (let k = 0; k < 200; k++) l = aggiungiOsservazione(l, id, { esito: 'giusto', note: 'n'.repeat(500) }, new Date(Date.UTC(2026, 10, 2, 0, k))); }, /Ricetta piena/);
  assert.ok(new TextEncoder().encode(JSON.stringify(l[0])).length <= TETTO);
});

// --- C10 farina-w-miscela: i W delle due farine nella ricetta (D13, D20, U12) ---
test('C10: la ricetta ricorda i W delle due farine; senza W o con W non validi resta valida', () => {
  const r = R('farine', { ...teglia, w1: 240, w2: 400 });
  assert.deepEqual([r.ingressi.w1, r.ingressi.w2], [240, 400]);
  assert.deepEqual(ricetta(JSON.parse(JSON.stringify(r))).ingressi, r.ingressi);
  assert.ok(!('w1' in R().ingressi) && !('w2' in R().ingressi));
  for (const i of [{ w1: 240 }, { w1: 40, w2: 400 }, { w1: '240', w2: '400' }, { w1: 240, w2: null }]) {
    const x = ricetta({ nome: 'a', ingressi: { ...teglia, ...i } });
    assert.ok(x && !('w1' in x.ingressi) && !('w2' in x.ingressi), JSON.stringify(i));
  }
  // i W non cambiano le quantità salvate
  assert.deepEqual(r.quantita, R().quantita);
});

test('C10: JSON di andata e ritorno con i W, file senza W, colonne del CSV', () => {
  let l = salva([], 'Con', { ...teglia, w1: 240, w2: 400 }, new Date('2026-12-01'));
  l = salva(l, 'Senza', teglia, new Date('2026-12-02'));
  for (const r of [...l]) l = aggiungiOsservazione(l, r.id, { esito: 'giusto' }, new Date('2026-12-03'));
  const file = esportaJSON(l);
  const dopo = elenco(importa([], file).lista);
  assert.deepEqual(dopo.find((r) => r.nome === 'Con').ingressi, l.find((r) => r.nome === 'Con').ingressi);
  assert.ok(!('w1' in dopo.find((r) => r.nome === 'Senza').ingressi));
  // file esportato prima di questa funzione: stesso formato, nessun W
  const vecchio = JSON.stringify({ formato: 'impasto-pizza', versione: JSON.parse(file).versione, ricette: [{ nome: 'Vecchia', ingressi: teglia, salvata: '2026-11-01T00:00:00.000Z', osservazioni: [] }] });
  const imp = importa([], vecchio);
  assert.deepEqual([imp.nuove, imp.scartate], [1, 0]);
  const righe = esportaCSV(l).slice(1).trim().split('\r\n').map((x) => x.split(','));
  const c1 = righe[0].indexOf('farina_w1'), c2 = righe[0].indexOf('farina_w2');
  assert.ok(c1 > 0 && c2 === c1 + 1 && righe[0].indexOf('t_ambiente_c') === c1 - 1);
  const riga = (nome) => righe.find((x) => x[0] === nome);
  assert.deepEqual([riga('Con')[c1], riga('Con')[c2]], ['240', '400']);
  assert.deepEqual([riga('Senza')[c1], riga('Senza')[c2]], ['', '']);
});
