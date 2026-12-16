// Punto 4: la guida di P-016 segue la regola con tutte le ore di frigo dello slider.
import { calcola } from '../../app/modello.js';
import { passi } from '../016-fasi-guida/guida.js';
import { REGOLA, fascia, puntataPer } from './regola.mjs';

const INIZIO = Date.UTC(2026, 11, 15, 17, 7);
function controlla(variante, passo = 0.5) {
  const c = { casi: 0, conPuntata: 0, ridotti: 0, senzaPuntata: 0, errori: 0, senzaSbagliata: 0, fuoriAmmessi: 0, primi: [] };
  for (const tipo of ['tonda', 'teglia']) for (let idr = 40; idr <= 120; idr++) for (let F = 0; F <= 72 + 1e-9; F = Math.round((F + passo) * 10) / 10) {
    c.casi++;
    const pu = puntataPer(idr, F, { variante });
    if (!pu) { c.senzaPuntata++; if (F >= 1.5) c.senzaSbagliata++; continue; }
    c.conPuntata++; if (pu.ridotta) c.ridotti++;
    else { const r = fascia(idr); if (!(pu.ore >= r.P[0] && pu.ore <= r.P[1] && pu.pieghe >= r.N[0] && pu.pieghe <= r.N[1] && pu.intervallo >= r.I[0] && pu.intervallo <= r.I[1])) c.fuoriAmmessi++; }
    try {
      const ev = calcola({ tipo, lievito: 'fresco', impasto: 1000, idratazione: idr, tAmbiente: 20, tFrigo: 4, oreFrigo: F, oreAmbiente: 6 }).eventi;
      const ps = passi(ev, pu, INIZIO);
      const frigo = ps.find((s) => s.codici.includes('frigo')).ms, uscita = ps.find((s) => s.codici.includes('uscita')).ms;
      const ultimaPiega = Math.max(INIZIO, ...ps.filter((s) => s.codici.includes('piega')).map((s) => s.ms));
      const nPieghe = ps.filter((s) => s.codici.includes('piega')).length;
      if (!(ultimaPiega < frigo && uscita - frigo >= 3600e3 && nPieghe === pu.pieghe)) throw new Error('vincoli');
    } catch (e) { c.errori++; if (c.primi.length < 3) c.primi.push(`${tipo} ${idr}% F ${F}: ${e.message}`); }
  }
  c.ok = c.errori === 0 && c.senzaSbagliata === 0 && c.fuoriAmmessi === 0;
  return c;
}
const buona = controlla(), guasta = controlla('eccesso');
console.log('regola  ', JSON.stringify(buona));
console.log('eccesso ', JSON.stringify(guasta));
console.log('proposte:', REGOLA.map((r) => `${r.f} ${r.p} h, ${r.n} serie ogni ${r.i} min`).join('; '));
console.log('punto 4', buona.ok && !guasta.ok ? 'sì' : 'no');
// Fuori criterio (non conta): con le ore di frigo a passi di 0,1 h, come quando le dà l'ora del forno, la variante si vede.
const fine = controlla(undefined, 0.1), fineG = controlla('eccesso', 0.1);
console.log('fuori criterio, passo 0,1 h: regola', JSON.stringify(fine));
console.log('fuori criterio, passo 0,1 h: eccesso', JSON.stringify(fineG));
