// Prova a secco dell'esaminatore su dati finti, prima dei dati veri.
import { esamina } from './verifica.mjs';
const riga = (id, fonte, idr, p, s, i, tipo = 'manuale') => ({ id, fonte, tipo, idr_min: String(idr), idr_max: String(idr),
  puntata_h_min: p == null ? '' : String(p), puntata_h_max: p == null ? '' : String(p), serie_min: String(s), serie_max: String(s), serie_alt_min: '', serie_alt_max: '', int_min: String(i), int_max: String(i) });
// A: dati generati dalla regola (dentro, con la tendenza): deve passare 1-3
const A = [[58,0.5,1,15],[60,1,2,30],[64,1,1,30],[65,1,2,20],[66,1.5,2,30],[68,2,3,20],[72,1.5,3,20],[75,2,3,20],[78,2,4,20],[80,2.5,4,15],[82,3,5,20],[85,2,6,15]]
  .map(([h,p,s,i],k) => riga('A'+k, 'fonte'+k, h, p, s, i));
// B: tutti uguali (1 h, 3 serie, 20 min) a ogni idratazione: niente tendenza, deve fallire 3
const B = A.map((r,k) => riga('B'+k, 'fonte'+k, Number(r.idr_min), 1, 3, 20));
// C: A con le serie raddoppiate: deve fallire 2
const C = A.map((r,k) => riga('C'+k, 'fonte'+k, Number(r.idr_min), Number(r.puntata_h_min), 2*Number(r.serie_min)+1, Number(r.int_min)));
for (const [n, d] of [['A (dalla regola)', A], ['B (piatti)', B], ['C (serie doppie)', C]]) {
  const r = esamina(d);
  console.log(n, 'p1', r.p1.ok, 'p2', r.p2.ok, r.p2.quota.toFixed(2), 'p3', r.p3.ok, 'piatta', r.p3.piatta.toFixed(2), 'rho', r.p3.rho.toFixed(2));
}
