// Esaminatore dei punti 1 e 2 di P-016, scritto prima di guida.js.
// Uso: node verifica.mjs [percorso di guida.js] [--varianti]
import { calcola } from '../../app/modello.js';
import { TESTI } from './testi.mjs';

const args = process.argv.slice(2);
const percorso = args.find((a) => !a.startsWith('--')) ?? './guida.js';
const G = await import(new URL(percorso, import.meta.url));
const MIN = 60000, ORA = 3600000;

const INIZI = ['2026-12-15T18:07:00+01:00', '2027-03-26T18:07:00+01:00', '2026-10-23T18:07:00+02:00'];
const PUNTATE = [null, { ore: 1, pieghe: 3, intervallo: 15 }, { ore: 2, pieghe: 3, intervallo: 30 }];
const casi = [];
for (const tipo of ['tonda', 'teglia']) for (const F of [0, 24, 48]) for (const A of [2, 4, 8]) for (const p of PUNTATE) {
  if (F === 0 && p) continue;
  casi.push({ tipo, F, A, p });
}
const ingressi = (c) => ({ tipo: c.tipo, impasto: 1000, idratazione: 65, tAmbiente: 20, tFrigo: 4, oreFrigo: c.F, oreAmbiente: c.A });

/** Istanti attesi, ricavati da calcola e dalle regole scritte in ESITO. */
function attesi(c, inizio) {
  const r = calcola(ingressi(c));
  const az = [];
  for (const e of r.eventi) {
    if (e.codice === 'impasto') {
      if (c.F === 0) az.push(['impasto-ambiente', 0]);
      else if (!c.p) az.push(['impasto-frigo', 0]);
      else {
        az.push(['impasto-puntata', 0]);
        for (let k = 1; k <= c.p.pieghe; k++) az.push(['piega', (k * c.p.intervallo) / 60]);
        az.push(['frigo', c.p.ore]);
      }
    } else az.push([e.codice, e.ore]);
  }
  const per = new Map();
  for (const [cod, ore] of az) { const ms = inizio + Math.round(ore * 60) * MIN; per.set(ms, [...(per.get(ms) ?? []), cod]); }
  return [...per.entries()].sort((a, b) => a[0] - b[0]).map(([ms, codici]) => ({ ms, codici }));
}

function esegui(c, inizio, variante) {
  const r = calcola(ingressi(c));
  return G.passi(r.eventi, c.p, inizio, { variante });
}

const errori = [];
const err = (s) => { if (errori.length < 15) errori.push(s); else errori.length++; };
function punto1(variante) {
  errori.length = 0; let n = 0;
  for (const c of casi) for (const s of INIZI) {
    n++;
    const inizio = Date.parse(s), atteso = attesi(c, inizio), ps = esegui(c, inizio, variante);
    const nome = `${c.tipo} F${c.F} A${c.A} p${c.p ? c.p.ore : 0} ${s}`;
    if (ps.length !== atteso.length) { err(`${nome}: ${ps.length} passi, attesi ${atteso.length}`); continue; }
    for (let k = 0; k < ps.length; k++) {
      const a = atteso[k], q = ps[k];
      if (q.ms !== a.ms) err(`${nome}: passo ${k} a ${new Date(q.ms).toISOString()}, atteso ${new Date(a.ms).toISOString()}`);
      if ([...q.codici].sort().join() !== [...a.codici].sort().join()) err(`${nome}: passo ${k} codici ${q.codici}, attesi ${a.codici}`);
      if (k > 0 && !(q.ms > ps[k - 1].ms)) err(`${nome}: passo ${k} non dopo il precedente (fase di durata zero o fuori ordine)`);
      const ult = q.codici[q.codici.length - 1];
      if (q.fase !== TESTI[ult].fase || q.perche !== TESTI[ult].perche || q.fare !== q.codici.map((x) => TESTI[x].fare).join(' '))
        err(`${nome}: testi del passo ${k} diversi dalla tabella`);
    }
    if (ps[0].ms !== inizio || !ps[ps.length - 1].codici.includes('forno')) err(`${nome}: non va dall'impasto al forno`);
  }
  return { esecuzioni: n, errori: errori.length, primi: errori.slice(0, 5) };
}

// 7 casi con gli orari scritti a mano in ESITO.md
const T = (s) => Date.parse(s);
const MANO = [
  ['H1', { tipo: 'tonda', F: 24, A: 4, p: PUNTATE[1] }, '2026-12-15T18:07+01:00', ['2026-12-15T18:07+01:00', '2026-12-15T18:22+01:00', '2026-12-15T18:37+01:00', '2026-12-15T18:52+01:00', '2026-12-15T19:07+01:00', '2026-12-16T18:07+01:00', '2026-12-16T21:22+01:00', '2026-12-16T22:07+01:00']],
  ['H2', { tipo: 'teglia', F: 48, A: 2, p: null }, '2026-12-15T18:07+01:00', ['2026-12-15T18:07+01:00', '2026-12-17T18:07+01:00', '2026-12-17T19:07+01:00', '2026-12-17T19:37+01:00', '2026-12-17T20:07+01:00']],
  ['H3', { tipo: 'tonda', F: 0, A: 8, p: null }, '2026-12-15T18:07+01:00', ['2026-12-15T18:07+01:00', '2026-12-15T18:37+01:00', '2026-12-16T01:22+01:00', '2026-12-16T02:07+01:00']],
  ['H4', { tipo: 'tonda', F: 48, A: 4, p: PUNTATE[1] }, '2027-03-26T18:07+01:00', ['2027-03-26T18:07+01:00', '2027-03-26T18:22+01:00', '2027-03-26T18:37+01:00', '2027-03-26T18:52+01:00', '2027-03-26T19:07+01:00', '2027-03-28T19:07+02:00', '2027-03-28T22:22+02:00', '2027-03-28T23:07+02:00']],
  ['H5', { tipo: 'tonda', F: 48, A: 4, p: null }, '2026-10-23T18:07+02:00', ['2026-10-23T18:07+02:00', '2026-10-25T17:07+01:00', '2026-10-25T20:22+01:00', '2026-10-25T21:07+01:00']],
  ['H6', { tipo: 'tonda', F: 0, A: 8, p: null }, '2026-10-24T19:37+02:00', ['2026-10-24T19:37+02:00', '2026-10-24T20:07+02:00', '2026-10-25T02:52+02:00', '2026-10-25T02:37+01:00']],
  ['H7', { tipo: 'teglia', F: 24, A: 4, p: PUNTATE[2] }, '2026-12-15T18:07+01:00', ['2026-12-15T18:07+01:00', '2026-12-15T18:37+01:00', '2026-12-15T19:07+01:00', '2026-12-15T19:37+01:00', '2026-12-15T20:07+01:00', '2026-12-16T18:07+01:00', '2026-12-16T21:07+01:00', '2026-12-16T21:37+01:00', '2026-12-16T22:07+01:00']],
];
// codici d'azione dei casi a mano, dalle regole di ESITO (aggiunti dopo la verifica indipendente: prima si confrontavano solo gli istanti)
const P = ['impasto-puntata', 'piega', 'piega', 'piega', 'frigo'], US = 'uscita+staglio';
const CODICI = { H1: [...P, US, 'accensione', 'forno'], H2: ['impasto-frigo', US, 'stesura', 'accensione', 'forno'],
  H3: ['impasto-ambiente', 'staglio', 'accensione', 'forno'], H4: [...P, US, 'accensione', 'forno'], H5: ['impasto-frigo', US, 'accensione', 'forno'],
  H6: ['impasto-ambiente', 'staglio', 'accensione', 'forno'], H7: [...P, US, 'stesura', 'accensione', 'forno'] };
function mano(variante) {
  const fuori = [];
  for (const [id, c, s, ore] of MANO) {
    const ps = esegui(c, T(s), variante);
    const got = ps.map((q) => q.ms), exp = ore.map(T);
    const cod = ps.map((q) => [...q.codici].sort().join('+')), codExp = CODICI[id].map((x) => x.split('+').sort().join('+'));
    if (got.length !== exp.length || got.some((v, k) => v !== exp[k]) || cod.join() !== codExp.join()) fuori.push(id);
  }
  return fuori;
}

function punto2(variante) {
  errori.length = 0; let n = 0, minuti = 0;
  for (const c of casi) for (const s of INIZI) {
    n++;
    const inizio = Date.parse(s), atteso = attesi(c, inizio), ps = esegui(c, inizio);
    const fine = atteso[atteso.length - 1].ms;
    for (let t = inizio - 10 * MIN; t <= fine + 10 * MIN; t += MIN) {
      minuti++;
      const st = G.stato(ps, t, { variante });
      let k = -1; for (let j = 0; j < atteso.length; j++) if (atteso[j].ms <= t) k = j;
      const tipoAtteso = k < 0 ? 'prima' : k === atteso.length - 1 ? 'finito' : 'fase';
      if (st.tipo !== tipoAtteso) { err(`${s} ${c.tipo} F${c.F} t=${new Date(t).toISOString()}: ${st.tipo}, atteso ${tipoAtteso}`); continue; }
      if (tipoAtteso === 'fase' && st.indice !== k) err(`t=${new Date(t).toISOString()}: fase ${st.indice}, attesa ${k}`);
      if (tipoAtteso !== 'finito') {
        const prossima = atteso[k + 1].ms;
        if (st.prossima !== prossima || st.mancano !== prossima - t) err(`t=${new Date(t).toISOString()}: prossima/mancano sbagliati`);
      }
    }
  }
  return { esecuzioni: n, minuti, errori: errori.length, primi: errori.slice(0, 5) };
}

const out = { casi: casi.length, punto1: punto1(), mano: mano(), punto2: punto2() };
out.esito1 = out.casi === 42 && out.punto1.esecuzioni === 126 && out.punto1.errori === 0 && out.mano.length === 0;
out.esito2 = out.punto2.esecuzioni === 126 && out.punto2.minuti > 0 && out.punto2.errori === 0;
if (args.includes('--varianti')) {
  out.varianti = {};
  for (const v of ['sposta15', 'piega-mancante', 'ora-ingenua']) {
    const p1 = punto1(v), m = mano(v);
    out.varianti[v] = { punto1Fallisce: p1.errori > 0 || m.length > 0, errori: p1.errori, mano: m };
  }
  const p2 = punto2('confine-vecchio');
  out.varianti['confine-vecchio'] = { punto2Fallisce: p2.errori > 0, errori: p2.errori };
}
console.log(JSON.stringify(out, null, 1));
