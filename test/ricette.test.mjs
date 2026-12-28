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

test('errore stimato: tonda pronta 2 h prima = +36,5%, in orario = 0, lievito usato diverso', () => {
  const r = R('x', { ...teglia, tipo: 'tonda', idratazione: 65, oreAmbiente: 6 }); // la teglia non si stima (D28, C19)
  assert.ok(Math.abs(100 * erroreStimato(r, { scartoOre: -2 }) - 36.5) < 0.2);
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
  let l = salva([], 'Tonda, "la mia"', { ...teglia, tipo: 'tonda', idratazione: 65, oreAmbiente: 6 });
  l = aggiungiOsservazione(l, l[0].id, { esito: 'troppo', voto: 3, scartoOre: -2, farina: 'Petra 5', note: 'bolle,\ngrandi' }, new Date('2026-11-01'));
  l = aggiungiOsservazione(l, l[0].id, { esito: 'giusto' }, new Date('2026-11-02'));
  const csv = esportaCSV(l);
  assert.ok(csv.startsWith('﻿ricetta,tipo,'));
  const righe = csv.slice(1).trim().split('\r\n');
  assert.equal(righe.length, 3);
  assert.ok(righe[1].startsWith('"Tonda, ""la mia""",tonda,1000,65,24,4,6,20,'));
  assert.ok(/,36\.\d,/.test(righe[1]));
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

// --- C16 puntata-modello: punti 6 e 7 del criterio (openspec/changes/puntata-modello/design.md) ---
const P = (ore, pieghe, intervallo) => ({ ore, pieghe, intervallo });
const tonda = { tipo: 'tonda', lievito: 'fresco', impasto: 1000, idratazione: 65, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 6 };
const vicinoPct = (e, atteso, msg) => assert.ok(Math.abs(100 * e - atteso) <= 0.5, `${msg}: ${100 * e} contro ${atteso}`);

test('C16 punto 6: errore stimato con la puntata', () => {
  // non regressione: senza puntata in orario l'errore è nullo
  const s = salva([], 's', tonda)[0];
  assert.ok(Math.abs(erroreStimato(s, { scartoOre: 0 })) < 0.005);
  // nuove
  let l = salva([], 't', { ...tonda, puntata: P(1, 2, 20) });
  const r = l[0];
  assert.deepEqual(r.ingressi.puntata, P(1, 2, 20));
  assert.ok(Math.abs(erroreStimato(r, { scartoOre: 0 })) < 0.005, 'in orario');
  const casi = [[{ scartoOre: 0, lievitoGrammi: 1.14 }, -10.9, 'dose senza puntata'], [{ scartoOre: 1, tReale: 18 }, 9.6, '1 h di ritardo a 18 °C'],
    [{ scartoOre: -7 }, 220.2, 'anticipo di 7 h']];
  // reinterpretato dopo la prima esecuzione (design.md, esito del punto 6): i valori letterali valgono per la formula,
  // con le quantità esatte; la ricetta dell'app ha il lievito arrotondato a 0,01 g (1,02 invece di 1,0179 g), che sposta
  // 1 + errore dello 0,2%: entro lo 0,5% da quella esatta
  const c = calcola(r.ingressi);
  const esatta = { ...r, quantita: { ...r.quantita, farina: c.grammi.farina, lievito: c.grammi.fresco } };
  for (const [o, atteso, msg] of casi) {
    vicinoPct(erroreStimato(esatta, o), atteso, msg + ' (quantità esatte)');
    const rel = (1 + erroreStimato(r, o)) / (1 + erroreStimato(esatta, o)) - 1;
    assert.ok(Math.abs(rel) <= 0.005, msg + ': ' + rel);
  }
  casi.forEach(([o], n) => { l = aggiungiOsservazione(l, r.id, { esito: 'giusto', ...o }, new Date(Date.UTC(2026, 11, 1 + n))); });
  const righe = esportaCSV(l).slice(1).trim().split('\r\n');
  const k = righe[0].split(',').indexOf('errore_dose_modello_pct');
  assert.deepEqual(righe.slice(1).map((x) => +x.split(',')[k]), [-10.9, 9.6, 220.2].map((v, n) => Math.round(1000 * erroreStimato(l[0], l[0].osservazioni.find((o) => o.registrata === new Date(Date.UTC(2026, 11, 1 + n)).toISOString()))) / 10));
  const errori = l[0].osservazioni.map((o) => erroreStimato(l[0], o));
  assert.ok(Math.abs(riepilogo(l[0]).erroreMedio - errori.reduce((a, b) => a + b, 0) / 3) < 1e-12, 'errore medio');
  vicinoPct(riepilogo(l[0]).erroreMedio, (-10.9 + 9.6 + 220.2) / 3, 'errore medio');
});

test('C16 punto 7: la puntata nei dati', async () => {
  const { ingressiValidi } = await import('../app/ricette.js');
  const p = P(1.5, 3, 25), con = { ...tonda, puntata: p };
  const t1 = new Date('2026-12-01T10:00:00Z'), t2 = new Date('2026-12-02T10:00:00Z');
  // non regressione: un file precedente, senza puntata, si importa senza scarti e si rilegge identico
  let vecchie = salva([], 'Vecchia', tonda, t1);
  vecchie = aggiungiOsservazione(vecchie, vecchie[0].id, { esito: 'giusto', scartoOre: 0 }, t2);
  const fileVecchio = esportaJSON(vecchie);
  const iv = importa([], fileVecchio);
  assert.deepEqual([iv.nuove, iv.scartate], [1, 0]);
  assert.deepEqual([iv.lista[0].ingressi, iv.lista[0].quantita, iv.lista[0].osservazioni.map((o) => o.id)], [vecchie[0].ingressi, vecchie[0].quantita, vecchie[0].osservazioni.map((o) => o.id)]);
  // nuove: salva e rilettura
  const l = salva([], 'Con', con, t1);
  assert.deepEqual(l[0].ingressi.puntata, p);
  assert.deepEqual(ricetta(JSON.parse(JSON.stringify(l[0]))).ingressi.puntata, p);
  // JSON in una lista vuota
  assert.deepEqual(importa([], esportaJSON(l)).lista[0].ingressi.puntata, p);
  // sopra la stessa ricetta senza puntata: il file più recente vince, il più vecchio no
  const senza = salva([], 'S', tonda, t1);
  const nuova = salva(senza, 'S', con, t2);
  const ra = importa(senza, esportaJSON(nuova));
  assert.equal(ra.aggiornate, 1);
  assert.deepEqual(ra.lista[0].ingressi.puntata, p);
  const vecchiaCon = salva([], 'S', con, t1);
  const recenteSenza = salva(vecchiaCon, 'S', tonda, t2);
  const rb = importa(recenteSenza, esportaJSON(vecchiaCon));
  assert.equal(rb.aggiornate, 0);
  assert.equal(rb.lista[0].ingressi.puntata, undefined);
  // stringhe convertite, chiavi in più scartate
  assert.deepEqual(ingressiValidi({ ...tonda, puntata: { ore: '1.5', pieghe: '3', intervallo: '25', extra: 1 } }).puntata, p);
  // CSV: tre colonne dopo farina_w2
  let due = salva(salva([], 'A', con, t1), 'B', tonda, t2);
  for (const r of due) due = aggiungiOsservazione(due, r.id, { esito: 'giusto' }, t2);
  const righe = esportaCSV(due).slice(1).trim().split('\r\n').map((x) => x.split(','));
  const k = righe[0].indexOf('farina_w2');
  assert.deepEqual(righe[0].slice(k + 1, k + 4), ['puntata_ore', 'pieghe_serie', 'pieghe_intervallo_min']);
  const riga = (n) => righe.find((x) => x[0] === n);
  assert.deepEqual(riga('A').slice(k + 1, k + 4), ['1.5', '3', '25']);
  assert.deepEqual(riga('B').slice(k + 1, k + 4), ['', '', '']);
  // puntata non valida per le ore della ricetta: si rilegge senza, con le osservazioni e le quantità ricalcolate
  const finta = { farina: 600, acqua: 390, sale: 17, olio: 0, lievito: 0.5 };
  const rotta = ricetta({ nome: 'R', ingressi: { ...tonda, oreFrigo: 2, puntata: p }, quantita: finta, salvata: t1.toISOString(),
    osservazioni: [{ id: 'o1', esito: 'giusto', data: t2.toISOString() }] });
  assert.ok(rotta);
  assert.equal(rotta.ingressi.puntata, undefined);
  assert.deepEqual(rotta.osservazioni.map((o) => o.id), ['o1']);
  assert.deepEqual(rotta.quantita, quantita({ ...tonda, oreFrigo: 2 }));
});

// --- C19 grammi-lievito-e-testi: criterio in openspec/changes/grammi-lievito-e-testi/design.md ---
// ricette come le scrive la versione 12 nel localStorage: caso D (teglia) e caso B (tonda, fresco)
const TEGLIA_V12 = '{"id":"c19-teglia","nome":"Teglia D","nomeIl":"2026-12-01T10:00:00.000Z","ingressi":{"tipo":"teglia","lievito":"fresco","impasto":1000,"idratazione":80,"tAmbiente":20,"oreFrigo":24,"tFrigo":4,"oreAmbiente":5},"quantita":{"farina":537.6,"acqua":430.1,"sale":11.83,"olio":16.13,"lievito":4.29},"salvata":"2026-12-01T10:00:00.000Z","eliminata":false,"statoIl":"2026-12-01T10:00:00.000Z","cancellataIl":null,"osservazioni":[{"id":"prima","data":"2026-12-03T11:00:00.000Z","esito":"troppo","voto":3,"lievitoTipo":"fresco","lievitoGrammi":null,"scartoOre":-2,"tReale":null,"farina":"","note":"","registrata":"2026-12-03T20:00:00.000Z"},{"id":"orario","data":"2026-12-05T11:00:00.000Z","esito":"giusto","voto":5,"lievitoTipo":"fresco","lievitoGrammi":null,"scartoOre":0,"tReale":null,"farina":"","note":"","registrata":"2026-12-05T20:00:00.000Z"}],"eliminate":{}}';
const TONDA_V12 = '{"id":"c19-tonda","nome":"Tonda B","nomeIl":"2026-12-01T10:00:00.000Z","ingressi":{"tipo":"tonda","lievito":"fresco","impasto":1000,"idratazione":65,"tAmbiente":20,"oreFrigo":24,"tFrigo":4,"oreAmbiente":6},"quantita":{"farina":595.3,"acqua":386.9,"sale":16.67,"olio":0,"lievito":1.14},"salvata":"2026-12-01T10:00:00.000Z","eliminata":false,"statoIl":"2026-12-01T10:00:00.000Z","cancellataIl":null,"osservazioni":[{"id":"prima","data":"2026-12-03T11:00:00.000Z","esito":"troppo","voto":3,"lievitoTipo":"fresco","lievitoGrammi":null,"scartoOre":-2,"tReale":null,"farina":"","note":"","registrata":"2026-12-03T20:00:00.000Z"},{"id":"dopo","data":"2026-12-05T11:00:00.000Z","esito":"poco","voto":4,"lievitoTipo":"fresco","lievitoGrammi":null,"scartoOre":2,"tReale":null,"farina":"","note":"","registrata":"2026-12-05T20:00:00.000Z"},{"id":"doppio","data":"2026-12-07T11:00:00.000Z","esito":"giusto","voto":5,"lievitoTipo":"fresco","lievitoGrammi":2.28,"scartoOre":0,"tReale":null,"farina":"","note":"","registrata":"2026-12-07T20:00:00.000Z"}],"eliminate":{}}';
const oss19 = (r, id) => r.osservazioni.find((o) => o.id === id);
/** Valori di una colonna del CSV, letta per nome (nessun campo di queste ricette ha virgole). */
const colonna = (r, nome) => {
  const righe = esportaCSV([r]).slice(1).trim().split('\r\n').map((x) => x.split(','));
  const k = righe[0].indexOf(nome);
  assert.ok(k >= 0, 'colonna ' + nome);
  return righe.slice(1).map((x) => x[k]);
};
const entro = (x, atteso, tol) => {
  assert.equal(typeof x, 'number');
  assert.ok(Math.abs(x - atteso) <= tol, x + ' contro ' + atteso);
};

test('C19 punto 5: campo non toccato, tonda in orario: grammi nulli ed errore entro ±0,5%', () => {
  let l = salva([], 'B', { ...tonda, lievito: 'fresco' }, new Date('2026-12-01'));
  l = aggiungiOsservazione(l, l[0].id, { esito: 'giusto', lievitoTipo: 'fresco', lievitoGrammi: null, scartoOre: 0 }, new Date('2026-12-02'));
  const [o] = l[0].osservazioni;
  assert.equal(o.lievitoGrammi, null);
  entro(100 * erroreStimato(l[0], o), 0, 0.5);
});

test('C19 punto 6 (F): teglia senza errore della dose', async (t) => {
  const r = ricetta(JSON.parse(TEGLIA_V12));
  await t.test('stima nulla 2 h prima', () => assert.equal(erroreStimato(r, oss19(r, 'prima')), null));
  await t.test('stima nulla in orario', () => assert.equal(erroreStimato(r, oss19(r, 'orario')), null));
  await t.test('errore medio nullo', () => assert.equal(riepilogo(r).erroreMedio, null));
  await t.test('errore_dose_modello_pct vuoto nel CSV', () => assert.deepEqual(colonna(r, 'errore_dose_modello_pct'), ['', '']));
});

test('C19 punto 6: per la teglia restano scarto, intestazione del CSV, voti ed esiti', () => {
  const r = ricetta(JSON.parse(TEGLIA_V12));
  assert.deepEqual(colonna(r, 'scarto_ore'), ['-2', '0']);
  assert.equal(esportaCSV([r]).split('\r\n')[0], '\uFEFFricetta,tipo,impasto_g,idratazione_pct,ore_frigo,t_frigo_c,ore_ambiente,t_ambiente_c,farina_w1,farina_w2,'
    + 'puntata_ore,pieghe_serie,pieghe_intervallo_min,farina_g,lievito_tipo,lievito_g_ricetta,lievito_modello_fresco_pct,data,esito,voto,lievito_tipo_usato,'
    + 'lievito_g_usato,scarto_ore,t_reale_c,farina_usata,errore_dose_modello_pct,note');
  const s = riepilogo(r);
  assert.deepEqual([s.votoMedio, s.punteggio, s.esiti], [4, 3.5, { poco: 0, giusto: 1, troppo: 1 }]);
});

test('C19 punto 7: tonda invariata, stima, errore medio e CSV', () => {
  const r = ricetta(JSON.parse(TONDA_V12));
  entro(100 * erroreStimato(r, oss19(r, 'prima')), 36.5, 0.2);
  entro(100 * erroreStimato(r, oss19(r, 'dopo')), -21.6, 0.2);
  entro(100 * erroreStimato(r, oss19(r, 'doppio')), -50, 1);
  entro(100 * riepilogo(r).erroreMedio, -11.7, 0.5);
  const csv = colonna(r, 'errore_dose_modello_pct');
  assert.ok(csv.length === 3 && csv.every((x) => x !== ''), csv.join(' | '));
  [[36.5, 0.2], [-21.6, 0.2], [-50, 1]].forEach(([v, tol], n) => entro(+csv[n], v, tol));
});

/** Quantità salvate al commit di partenza (f0cf954) per i casi del criterio, con ciascun lievito. */
const QUANTITA_F0CF954 = [
  ['A', { tipo: 'tonda', impasto: 300, idratazione: 65, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 6 }, {
    fresco: { farina: 178.6, acqua: 116.1, sale: 5, olio: 0, lievito: 0.34 },
    secco: { farina: 178.6, acqua: 116.1, sale: 5, olio: 0, lievito: 0.14 },
    istantaneo: { farina: 178.6, acqua: 116.1, sale: 5, olio: 0, lievito: 0.11 },
  }],
  ['B', { tipo: 'tonda', impasto: 1000, idratazione: 65, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 6 }, {
    fresco: { farina: 595.3, acqua: 386.9, sale: 16.67, olio: 0, lievito: 1.14 },
    secco: { farina: 595.3, acqua: 386.9, sale: 16.67, olio: 0, lievito: 0.46 },
    istantaneo: { farina: 595.3, acqua: 386.9, sale: 16.67, olio: 0, lievito: 0.38 },
  }],
  ['C', { tipo: 'tonda', impasto: 250, idratazione: 65, tAmbiente: 26, oreFrigo: 72, tFrigo: 4, oreAmbiente: 8 }, {
    fresco: { farina: 148.9, acqua: 96.8, sale: 4.17, olio: 0, lievito: 0.09 },
    secco: { farina: 148.9, acqua: 96.8, sale: 4.17, olio: 0, lievito: 0.04 },
    istantaneo: { farina: 148.9, acqua: 96.8, sale: 4.17, olio: 0, lievito: 0.03 },
  }],
  ['D', { tipo: 'teglia', impasto: 1000, idratazione: 80, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 5 }, {
    fresco: { farina: 537.6, acqua: 430.1, sale: 11.83, olio: 16.13, lievito: 4.29 },
    secco: { farina: 537.6, acqua: 430.1, sale: 11.83, olio: 16.13, lievito: 1.72 },
    istantaneo: { farina: 537.6, acqua: 430.1, sale: 11.83, olio: 16.13, lievito: 1.42 },
  }],
  ['E', { tipo: 'tonda', impasto: 873, idratazione: 65, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 6 }, {
    fresco: { farina: 519.7, acqua: 337.8, sale: 14.55, olio: 0, lievito: 1 },
    secco: { farina: 519.7, acqua: 337.8, sale: 14.55, olio: 0, lievito: 0.4 },
    istantaneo: { farina: 519.7, acqua: 337.8, sale: 14.55, olio: 0, lievito: 0.33 },
  }],
  ['B con puntata', { tipo: 'tonda', impasto: 1000, idratazione: 65, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 6, puntata: { ore: 1, pieghe: 2, intervallo: 20 } }, {
    fresco: { farina: 595.3, acqua: 387, sale: 16.67, olio: 0, lievito: 1.02 },
    secco: { farina: 595.3, acqua: 387, sale: 16.67, olio: 0, lievito: 0.41 },
    istantaneo: { farina: 595.3, acqua: 387, sale: 16.67, olio: 0, lievito: 0.34 },
  }],
];
test('C19 punto 9: le quantità della ricetta salvata sono quelle del commit di partenza (f0cf954)', async (t) => {
  for (const [nome, ingressi, attese] of QUANTITA_F0CF954) await t.test('caso ' + nome, () => {
    for (const lievito of ['fresco', 'secco', 'istantaneo']) assert.deepEqual(salva([], nome, { ...ingressi, lievito })[0].quantita, attese[lievito], lievito);
  });
});
