
import { K, velocita, calcola } from '../../app/modello.js';
const RHO=1100,CP=2800,M=[K,1.58];
function corpo({massa,alto,diam,k,h,vetro=0,T0,Tg=T0,g=0.007,DT=20}){
 const vol=massa/RHO,H=alto??vol/(Math.PI*diam**2/4),R=Math.sqrt(vol/(Math.PI*H));
 const nr=Math.max(3,Math.round(R/g)),nz=Math.max(3,Math.round(H/g)),dr=R/nr,dz=H/nz,N=nr*nz;
 const V=new Float64Array(N),cap=new Float64Array(N),bo=new Float64Array(N),G=[];
 for(let i=0;i<nr;i++)for(let j=0;j<nz;j++){const n=i*nz+j,a=Math.PI*(2*i+1)*dr*dr;V[n]=a*dz;cap[n]=V[n]*RHO*CP;
  if(j<nz-1)G.push([n,n+1,k*a/dz]);if(i<nr-1)G.push([n,n+nz,k*2*Math.PI*(i+1)*dr*dz/dr]);
  const s=(A,x)=>A/(1/h+x/2/k);if(j==0)bo[n]+=s(a,dz);if(j==nz-1)bo[n]+=s(a,dz);if(i==nr-1)bo[n]+=s(2*Math.PI*R*dz,dr);}
 const tb=bo.reduce((a,b)=>a+b),T=new Float64Array(N);
 for(let n=0;n<N;n++){const c=vetro*840*bo[n]/tb;T[n]=(cap[n]*T0+c*Tg)/(cap[n]+c);cap[n]+=c;}
 const vt=V.reduce((a,b)=>a+b),q=new Float64Array(N);
 return{DT,passo(Ta){q.fill(0);for(const[a,b,c]of G){const f=c*(T[b]-T[a]);q[a]+=f;q[b]-=f;}let r=0;for(let n=0;n<N;n++){T[n]+=DT*(q[n]+bo[n]*(Ta-T[n]))/cap[n];r+=V[n]*velocita(T[n]);}return r/vt*DT/3600;},media:()=>T.reduce((s,x,n)=>s+x*V[n],0)/vt};}
// fase 1 una volta sola; poi fase 2; teq a ogni passo
function fase(b,p,da,a,acc,fino){const s=acc.s;let t=da,e=s.at(-1);const n=Math.round((a-da)*3600/b.DT);for(let i=0;i<n;i++){t=da+i*b.DT/3600;e+=b.passo(t<p.punt-1e-9?p.Ta:t<p.frigo-1e-9?p.Tf:p.Ta);s.push(e);}return b;}
const quando=(s,ob,DT)=>{const i=s.findIndex(x=>x>=ob);return i<0?NaN:(i-(s[i]-ob)/(s[i]-s[i-1]))*DT/3600};
const leg=(s,t,DT)=>s[Math.min(s.length-1,Math.round(t*3600/DT))];
const P=[];for(const frigo of[12,24,48,72])for(const Tf of[2,4,8])for(const amb of[4,6,8])for(const Ta of[18,20,22,24,26])for(const punt of[0,1]){const c=calcola({tipo:'tonda',impasto:1000,idratazione:65,tAmbiente:Ta,oreFrigo:frigo,tFrigo:Tf,oreAmbiente:amb,puntata:punt?{ore:1,pieghe:0,intervallo:20}:null});const y=c.percentuali.lievito;if(y>=.03&&y<=.4)P.push({id:P.length,frigo,Tf,amb,Ta,punt,ob:c.teq});}
const a=JSON.parse(process.argv[2]);const o=a.o||{};const DT=o.DT||20,out=[];
for(const p of P){ if(a.sub&&p.id%a.sub)continue; const v=a.v,fine=p.frigo+p.amb+14;
 const s0={s:[0]};const m=corpo({massa:1,alto:v.alto,k:v.k,h:v.hi,T0:v.T0,...o});fase(m,p,0,p.frigo,s0);const Tm=m.media(),eU=s0.s.at(-1);
 const dopo=(b)=>{const x={s:[...s0.s]};fase(b,p,p.frigo,fine,x);return x.s;};
 const I=dopo(corpo({massa:.25,alto:.04,k:v.k,h:v.hi,T0:Tm,...o})),ti=quando(I,p.ob,DT);
 const ja=(x)=>corpo({massa:.03,diam:.04,vetro:.1,k:v.k,h:v.hb,...o,...x});
 const f={s:[0]};fase(ja({T0:v.T0}),p,0,fine,f);
 const U=dopo(ja({T0:Tm})),Ug=dopo(ja({T0:Tm,Tg:p.Ta})),Pl=dopo(corpo({massa:.25,diam:.09,vetro:.12,k:v.k,h:v.hb,T0:Tm,Tg:p.Ta,...o}));
 const r={id:p.id,frigo:p.frigo,Ta:p.Ta,ti,dentro:ti<=p.frigo,Vu:M.map(m=>1+(eU/p.ob)**m),F:M.map(m=>1+(leg(f.s,ti,DT)/p.ob)**m),dF:(quando(f.s,p.ob,DT)-ti)*60,
  U:M.map(m=>1+(leg(U,ti,DT)/p.ob)**m-(eU/p.ob)**m),Ug:M.map(m=>1+(leg(Ug,ti,DT)/p.ob)**m-(eU/p.ob)**m),
  sp:(quando(U,p.ob,DT)-ti)*60,spg:(quando(Ug,p.ob,DT)-ti)*60,pl:(quando(Pl,p.ob,DT)-ti)*60};
 // spia non del tutto sgasata: resta il 30% di g; letta con formula additiva (m=K)
 const g=(eU/p.ob)**K; for(const q of[.3,1]){const need=1-g; /* Vsp=(1+q g+D)/(1+q g) => D=need(1+q g) */ const ob2=p.ob*(g+need*(1+q*g))**(1/K); r['res'+q]=(quando(I,ob2,DT)-ti)*60;}
 // errore di -0,1 e -0,2 su Vu
 for(const e of[.1,.2]) r['err'+e]=(quando(I,p.ob*(1+e)**(1/K),DT)-ti)*60;
 out.push(r);}
console.log(JSON.stringify(out));
