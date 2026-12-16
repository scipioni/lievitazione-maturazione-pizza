// Prova a secco dell'esaminatore: 10 ricette sintetiche dal modello con w = 1 e rumore ±10%.
// Uso: node sintetiche.mjs > sintetiche.csv && node verifica.mjs sintetiche.csv

import * as m from '../../app/modello.js';
const casi = [[2,22,24,4,6,21],[3,21,24,4,4,22],[1,22,48,4,6,20],[4,20,12,4,4,21],[2,24,18,4,3,22],[3,22,20,5,5,20],[1.5,23,24,4,2,22],[2,20,36,4,5,21],[4,22,24,4,4,22],[2.5,21,16,4,3,23]];
const out=['id,insieme,fonte,tipo,fresco,hp,Tp,hf,Tf,ha,Ta'];
casi.forEach(([hp,Tp,hf,Tf,ha,Ta],i)=>{const t=hp*m.velocita(Tp)+hf*m.velocita(Tf)+ha*m.velocita(Ta); out.push('S'+i+',A,F'+Math.floor(i/2)+',tonda,'+(m.C*t**-m.K*Math.exp(((i*7)%5-2)*0.05)).toFixed(4)+','+[hp,Tp,hf,Tf,ha,Ta].join(','));});
console.log(out.join('\n'));