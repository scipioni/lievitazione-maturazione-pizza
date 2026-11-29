// P-011 approccio 3: esegue i 6 punti del criterio. node prova.mjs
import * as U from './unione.js';
import { importa, esportaJSON, ricetta as normV1 } from '../../app/ricette.js';

function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rnd = mulberry32(11);
const scegli = (xs) => xs[Math.floor(rnd() * xs.length)];
const canon = (x) => JSON.stringify(x);
const T0 = Date.UTC(2026, 0, 1);
const iso = (t) => new Date(T0 + t * 1000).toISOString();
const NOMI = ['Sabato', 'Teglia', 'Tonda', 'Prova', 'Nuova'];
const ING = [24, 36, 48, 72].map((h) => ({ tipo: 'teglia', lievito: 'fresco', impasto: 1000, idratazione: 80, tAmbiente: 20, oreFrigo: h, tFrigo: 4, oreAmbiente: 5 }));
const Q = (ing) => ({ lievito: ing.oreFrigo / 10 });
const esiti = [];
const punto = (n, ok, info) => { esiti.push(ok); console.log((ok ? '✔ ' : '✖ ') + n + '  [' + info + ']'); };

// Simulazione con oracolo indipendente: per ogni id l'ultima azione vince, sul registro globale.
function simula(ops = 40) {
  let t = 0, nid = 0, rid = 0;
  const D = [[], [], []]; let S = [];
  const rec = {};   // rec[id] = { vivo, morto, nome, nomeT, ingressi, salvataT, cancellata }
  const add = {};   // add[id|oid] = { t, voto }
  const del = {};   // del[id|oid] = t
  const backup = [], snap = [];
  const R = (id) => (rec[id] ??= { vivo: -1, morto: -1, cancellata: -1 });
  for (let k = 0; k < ops; k++) {
    t++;
    const d = Math.floor(rnd() * 3), L = D[d], x = rnd();
    const vis = U.visibili(L), r = vis.length ? scegli(vis) : null;
    if (x < 0.20) {
      const nome = scegli(NOMI), ing = scegli(ING), es = U.daSalvare(L, nome), id = es ? es.id : 'r' + d + '-' + rid++;
      D[d] = U.salva(L, nome, ing, iso(t), Q(ing), id);
      const o = R(id); o.vivo = t; o.ingressi = ing; if (!es || es.eliminata) { o.nome = nome; o.nomeT = t; }
    } else if (x < 0.42 && r) { const oid = 'o' + nid++, voto = 1 + Math.floor(rnd() * 5); D[d] = U.aggiungiOsservazione(L, r.id, { id: oid, voto }, iso(t)); add[r.id + '|' + oid] = { t, voto }; }
    else if (x < 0.50 && r && r.osservazioni.length) { const o = scegli(r.osservazioni); D[d] = U.eliminaOsservazione(L, r.id, o.id, iso(t)); del[r.id + '|' + o.id] = t; }
    else if (x < 0.57 && r) { D[d] = U.eliminaRicetta(L, r.id, iso(t)); const o = R(r.id); o.morto = t; o.cancellata = t; }
    else if (x < 0.64 && r) { const nome = scegli(NOMI); D[d] = U.rinomina(L, r.id, nome, iso(t)); const o = R(r.id); o.nome = nome; o.nomeT = t; }
    else if (x < 0.69) { backup.push(U.esportaFile(L)); }
    else if (x < 0.74 && backup.length) {
      const f = scegli(backup);
      for (const fr of f) { const o = R(fr.id); o.vivo = t; o.ingressi = fr.ingressi; o.nome = fr.nome; o.nomeT = t;
        for (const s of fr.osservazioni) add[fr.id + '|' + s.id] = { t, voto: s.voto }; }
      D[d] = U.ripristinaDaFile(L, f, iso(t));
    } else { S = U.unisciListe(S, D[d]); D[d] = structuredClone(S); }
    if (rnd() < 0.3) snap.push(structuredClone(D[d]));
  }
  for (let g = 0; g < 2; g++) for (let d = 0; d < 3; d++) { S = U.unisciListe(S, D[d]); D[d] = structuredClone(S); }
  return { D, S, log: { rec, add, del }, snap };
}
function oracolo({ rec, add, del }) {
  const out = {};
  for (const [id, r] of Object.entries(rec)) if (r.vivo > r.morto) out[id] = { nome: r.nome, ingressi: r.ingressi, quantita: Q(r.ingressi), oss: [] };
  for (const [k, a] of Object.entries(add)) {
    const [id, oid] = k.split('|');
    if (out[id] && a.t > (del[k] ?? -1) && a.t > rec[id].cancellata) out[id].oss.push([oid, a.voto]);
  }
  for (const v of Object.values(out)) v.oss.sort((p, q) => (p[0] < q[0] ? -1 : 1));
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)));
}
const vista = (S) => Object.fromEntries(U.visibili(S).map((r) => [r.id, { nome: r.nome, ingressi: r.ingressi, quantita: r.quantita, oss: r.osservazioni.map((o) => [o.id, o.voto]) }]));

// 2 e 3
let nonConv = 0, diff = 0, primo = '';
const stati = [];
for (let s = 0; s < 400; s++) {
  const { D, S, log, snap } = simula();
  if (!D.every((x) => canon(x) === canon(S))) nonConv++;
  const a = canon(vista(S)), b = canon(oracolo(log));
  if (a !== b) { diff++; if (!primo) primo = a.slice(0, 300) + ' VS ' + b.slice(0, 300); }
  stati.push(...snap);
}
punto('2 convergenza', nonConv === 0, nonConv + ' simulazioni non convergenti su 400');
punto('3 intenzione = oracolo (nomi, ingressi, quantità, osservazioni con contenuto)', diff === 0, diff + ' differenze su 400' + (primo ? ' — ' + primo : ''));

// 1 leggi dell'unione: stati simulati e stati casuali con date uguali, id duplicati, corpi in conflitto, formato vecchio
const statoCasuale = () => Array.from({ length: Math.floor(rnd() * 4) }, () => {
  const t = () => iso(Math.floor(rnd() * 3));
  const vecchio = rnd() < 0.2;
  const base = { nome: scegli(NOMI), ingressi: scegli(ING), quantita: { lievito: Math.floor(rnd() * 3) }, salvata: t(),
    osservazioni: Array.from({ length: Math.floor(rnd() * 4) }, () => ({ id: 'k' + Math.floor(rnd() * 4), registrata: t(), ...(rnd() < 0.3 ? { ripristinata: t() } : {}), voto: Math.floor(rnd() * 3) })) };
  return vecchio ? base : { ...base, id: 'i' + Math.floor(rnd() * 3), nomeIl: t(), eliminata: rnd() < 0.3, statoIl: t(), cancellataIl: rnd() < 0.4 ? t() : null,
    eliminate: Object.fromEntries(Array.from({ length: Math.floor(rnd() * 3) }, () => ['k' + Math.floor(rnd() * 4), t()])) };
});
let rotte = 0;
for (let k = 0; k < 6000; k++) {
  const g = () => U.unisciListe([], k % 2 ? scegli(stati) : statoCasuale());
  const a = g(), b = g(), c = g();
  if (canon(U.unisciListe(a, b)) !== canon(U.unisciListe(b, a))) rotte++;
  if (canon(U.unisciListe(U.unisciListe(a, b), c)) !== canon(U.unisciListe(a, U.unisciListe(b, c)))) rotte++;
  if (canon(U.unisciListe(a, a)) !== canon(a)) rotte++;
}
punto('1 commutativa, associativa, idempotente', rotte === 0, rotte + ' eccezioni su 6000 coppie e terne (metà simulate, metà casuali), idempotenza contro lo stato stesso');

// 4 scenari
const sync = (S, d) => { const n = U.unisciListe(S, d); return [n, structuredClone(n)]; };
let tt = 100; const n = () => iso(++tt);
const ids = (L, nome) => U.perNome(L, nome)?.osservazioni.map((o) => o.id) ?? null;
const scen = {};
{ let S = [], A = [], B = [];
  A = U.salva(A, 'Sabato', ING[0], n(), Q(ING[0]), 's1'); A = U.aggiungiOsservazione(A, 's1', { id: 'x1' }, n());
  [S, A] = sync(S, A); [S, B] = sync(S, B);
  A = U.eliminaRicetta(A, 's1', n()); [S, A] = sync(S, A); [S, B] = sync(S, B); [S, A] = sync(S, A);
  scen.a = !U.visibili(A).length && !U.visibili(B).length; }
{ let S = [], A = [], B = [];
  A = U.salva(A, 'Sabato', ING[0], n(), Q(ING[0]), 's1'); A = U.aggiungiOsservazione(A, 's1', { id: 'x1' }, n()); A = U.aggiungiOsservazione(A, 's1', { id: 'x2' }, n());
  [S, A] = sync(S, A); [S, B] = sync(S, B);
  A = U.eliminaOsservazione(A, 's1', 'x1', n()); [S, A] = sync(S, A); [S, B] = sync(S, B); [S, A] = sync(S, A);
  scen.b = canon(ids(B, 'Sabato')) === '["x2"]' && canon(A) === canon(B); }
{ let S = [], A = [], B = [];
  A = U.salva(A, 'Sabato', ING[0], n(), Q(ING[0]), 's1'); A = U.aggiungiOsservazione(A, 's1', { id: 'vecchia' }, n());
  [S, A] = sync(S, A); [S, B] = sync(S, B);
  B = U.aggiungiOsservazione(B, 's1', { id: 'prima' }, n());
  A = U.eliminaRicetta(A, 's1', n());
  B = U.aggiungiOsservazione(B, 's1', { id: 'offline' }, n());
  [S, A] = sync(S, A); [S, B] = sync(S, B); [S, A] = sync(S, A);
  const nascosta = !U.visibili(B).length;
  A = U.salva(A, 'Sabato', ING[1], n(), Q(ING[1]), 'nuovo'); [S, A] = sync(S, A); [S, B] = sync(S, B);
  scen.c = nascosta && canon(ids(B, 'Sabato')) === '["offline"]'; }
{ let S = [], A = [], B = [];
  A = U.salva(A, 'Sabato', ING[0], n(), Q(ING[0]), 's1'); A = U.aggiungiOsservazione(A, 's1', { id: 'b1' }, n());
  const file = U.esportaFile(A);
  [S, A] = sync(S, A); [S, B] = sync(S, B);
  A = U.eliminaRicetta(A, 's1', n()); [S, A] = sync(S, A); [S, B] = sync(S, B);
  const C = structuredClone(B);
  B = U.ripristinaDaFile(B, file, n()); [S, B] = sync(S, B); [S, A] = sync(S, A);
  scen.d = [A, B, U.unisciListe(C, S)].every((L) => canon(ids(L, 'Sabato')) === '["b1"]'); }
{ let S = [], A = [], B = [];   // rinomina con B offline: r2 prima, r3 dopo
  A = U.salva(A, 'Vecchio', ING[0], n(), Q(ING[0]), 'v'); A = U.aggiungiOsservazione(A, 'v', { id: 'r1' }, n());
  [S, A] = sync(S, A); [S, B] = sync(S, B);
  B = U.aggiungiOsservazione(B, 'v', { id: 'r2' }, n());
  A = U.rinomina(A, 'v', 'Nuovo', n());
  B = U.aggiungiOsservazione(B, 'v', { id: 'r3' }, n());
  [S, A] = sync(S, A); [S, B] = sync(S, B); [S, A] = sync(S, A);
  scen.e = canon(U.visibili(B).map((r) => [r.nome, r.ingressi.oreFrigo, r.osservazioni.map((o) => o.id)])) === '[["Nuovo",24,["r1","r2","r3"]]]' && canon(A) === canon(B); }
{ const ordine = (primaA) => {   // b2: ripristino e salvataggio concorrenti, due ordini
    let S = [], A = [], B = [], t = 500; const m = () => iso(++t);
    A = U.salva(A, 'Sabato', ING[0], m(), Q(ING[0]), 's1'); const f = U.esportaFile(A); [S, A] = sync(S, A); [S, B] = sync(S, B);
    B = U.salva(B, 'Sabato', ING[3], m(), Q(ING[3]), 'x'); A = U.ripristinaDaFile(A, f, m());
    if (primaA) { [S, A] = sync(S, A); [S, B] = sync(S, B); } else { [S, B] = sync(S, B); [S, A] = sync(S, A); }
    [S, A] = sync(S, A); [S, B] = sync(S, B);
    return canon(U.visibili(S));
  };
  scen.b2 = ordine(true) === ordine(false); }
{ let S = [], A = [], B = [];   // e2: rinomine concorrenti
  A = U.salva(A, 'X', ING[0], n(), Q(ING[0]), 'x'); A = U.aggiungiOsservazione(A, 'x', { id: 'o1' }, n());
  [S, A] = sync(S, A); [S, B] = sync(S, B);
  A = U.rinomina(A, 'x', 'Y', n()); B = U.rinomina(B, 'x', 'Z', n());
  [S, A] = sync(S, A); [S, B] = sync(S, B); [S, A] = sync(S, A);
  scen.e2 = canon(U.visibili(A).map((r) => [r.nome, r.osservazioni.map((o) => o.id)])) === '[["Z",["o1"]]]' && canon(A) === canon(B); }
{ let L = [];                   // e3: rinomina sul nome di una ricetta esistente: nessuna sovrascrittura
  L = U.salva(L, 'A', ING[0], n(), Q(ING[0]), 'a'); L = U.salva(L, 'B', ING[3], n(), Q(ING[3]), 'b');
  L = U.rinomina(L, 'a', 'B', n());
  scen.e3 = canon(U.visibili(L).map((r) => [r.id, r.nome, r.ingressi.oreFrigo])) === '[["a","B",24],["b","B",72]]'; }
{ let S = [], A = [], B = [];   // x3: cancellazione e rinomina concorrenti, poi risalvataggio con il vecchio nome
  A = U.salva(A, 'Sabato', ING[0], n(), Q(ING[0]), 's1'); [S, A] = sync(S, A); [S, B] = sync(S, B);
  A = U.eliminaRicetta(A, 's1', n()); B = U.rinomina(B, 's1', 'Tonda', n());
  [S, A] = sync(S, A); [S, B] = sync(S, B); [S, A] = sync(S, A);
  A = U.salva(A, 'Sabato', ING[3], n(), Q(ING[3]), 'nuovo'); [S, A] = sync(S, A); [S, B] = sync(S, B);
  scen.x3 = canon(U.visibili(B).map((r) => [r.nome, r.ingressi.oreFrigo])) === '[["Sabato",72]]'; }
punto('4 scenari a–e (+ b2, e2, e3, x3)', Object.values(scen).every(Boolean), Object.entries(scen).map(([k, v]) => k + (v ? '✔' : '✖')).join(' '));

// 5 compatibilità con importa() sul formato attuale (senza id)
let incomp = 0, esempio = '';
for (let k = 0; k < 500; k++) {
  const gen = () => NOMI.filter(() => rnd() < 0.6).map((nome) => normV1({ nome, ingressi: scegli(ING), salvata: iso(1000 + Math.floor(rnd() * 1e6)),
    osservazioni: [...new Map(Array.from({ length: Math.floor(rnd() * 4) }, () => { const id = 'c' + Math.floor(rnd() * 12); return [id, { id, esito: 'giusto', data: '2026-01-01T00:00:00.000Z' }]; })).values()] }));
  const a = gen(), b = gen();
  const v1 = importa(a, esportaJSON(b)).lista;
  const v2 = U.unisciListe(a, b);
  const vv = (L) => canon(L.filter((r) => !r.eliminata).map((r) => [r.nome, r.ingressi, r.quantita, r.salvata, [...r.osservazioni].sort((x, y) => (x.id < y.id ? -1 : 1))]).sort((x, y) => (x[0] < y[0] ? -1 : 1)));
  if (vv(v1) !== vv(v2)) { incomp++; if (!esempio) esempio = vv(v1).slice(0, 150) + ' VS ' + vv(v2).slice(0, 150); }
}
punto('5 compatibilità con importa() (contenuto completo)', incomp === 0, incomp + ' differenze su 500' + (esempio ? ' — ' + esempio : ''));

// 6 dimensione: 200 ricette × 20 osservazioni, 30% cancellate; note tipiche (45 caratteri) e al massimo dell'app (500)
function dimensione(lungNota) {
  let L = [], t6 = 5000;
  for (let k = 0; k < 200; k++) {
    const id = 'r' + k;
    L = U.salva(L, 'Ricetta ' + k, ING[k % 4], iso(++t6), Q(ING[k % 4]), id);
    for (let j = 0; j < 20; j++) L = U.aggiungiOsservazione(L, id, { id: crypto.randomUUID(), data: iso(t6), esito: 'giusto', voto: 4, lievitoTipo: 'fresco', lievitoGrammi: 2.5, scartoOre: -1, tReale: 21, farina: 'f'.repeat(lungNota === 500 ? 60 : 20), note: 'n'.repeat(lungNota) }, iso(++t6));
    if (k % 10 < 3) L = U.eliminaRicetta(L, id, iso(++t6));
  }
  return new TextEncoder().encode(JSON.stringify({ formato: 'impasto-pizza', versione: 2, ricette: L })).length;
}
const d45 = dimensione(45), d500 = dimensione(500);
punto('6 dimensione (lettura più severa: note al massimo)', d500 < 1_000_000, 'note di 45 caratteri ' + (d45 / 1024).toFixed(0) + ' KB; note di 500 ' + (d500 / 1024).toFixed(0) + ' KB');

console.log(esiti.every(Boolean) ? 'TUTTI I PUNTI SUPERATI' : 'PUNTI FALLITI: ' + esiti.filter((x) => !x).length);
process.exit(esiti.every(Boolean) ? 0 : 1);
