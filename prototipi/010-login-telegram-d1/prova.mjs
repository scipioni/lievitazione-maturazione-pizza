// Prova di P-010: flusso completo e casi negativi contro wrangler pages dev + finto Telegram
import { salva, osservazione, esportaJSON } from '../../app/ricette.js';
import { execFileSync } from 'node:child_process';
const B = 'http://127.0.0.1:8788';
// righe nel D1 locale (stesso stato di wrangler pages dev)
const conta = (tab) => JSON.parse(execFileSync('npx', ['wrangler', 'd1', 'execute', 'impasto', '--local', '--json', '--command', 'SELECT COUNT(*) AS n FROM ' + tab], { encoding: 'utf8' }))[0].results[0].n;
const esiti = [];
const ok = (nome, cond, info = '') => { esiti.push(!!cond); console.log((cond ? '✔ ' : '✖ ') + nome + (info ? '  [' + info + ']' : '')); };
const prendi = (h, nome) => h.getSetCookie().find((c) => c.startsWith(nome + '='));
const val = (c) => c?.split(';')[0].split('=').slice(1).join('=');

async function accedi(utente, { difetto, stateFalso, ripeti } = {}) {
  const r1 = await fetch(B + '/api/auth/login', { redirect: 'manual' });
  const accesso = val(prendi(r1.headers, 'accesso'));
  const tg = new URL(r1.headers.get('location'));
  tg.searchParams.set('utente', utente);
  if (difetto) tg.searchParams.set('difetto', difetto);
  const r2 = await fetch(tg, { redirect: 'manual' });
  const cb = r2.headers.get('location');
  const cookie = 'accesso=' + (stateFalso ? 'altro' : accesso);
  const r3 = await fetch(cb, { redirect: 'manual', headers: { Cookie: cookie } });
  const s = prendi(r3.headers, 'sessione');
  let r4;
  if (ripeti) r4 = await fetch(cb, { redirect: 'manual', headers: { Cookie: cookie } });
  return { r1, tg, r3, r4, intero: s, sessione: s && val(s) };
}
const io = (s) => fetch(B + '/api/io', { headers: s ? { Cookie: 'sessione=' + s } : {} });
const get = async (s) => (await fetch(B + '/api/ricette', { headers: { Cookie: 'sessione=' + s } })).json();
const put = async (s, lista) => (await fetch(B + '/api/ricette', { method: 'PUT', headers: { Cookie: 'sessione=' + s }, body: esportaJSON(lista) })).json();

// 1. flusso completo
const a = await accedi('1001');
ok('1 login → redirect a /auth con PKCE S256 e scope openid', a.tg.searchParams.get('code_challenge_method') === 'S256' && a.tg.searchParams.get('scope').includes('openid'));
ok('1 callback → 302 con cookie di sessione', a.r3.status === 302 && !!a.sessione, a.r3.status);
ok('1 cookie HttpOnly; Secure; SameSite=Lax', /HttpOnly/.test(a.intero) && /Secure/.test(a.intero) && /SameSite=Lax/.test(a.intero));
const ia = await io(a.sessione);
ok('1 /api/io restituisce l\'utente', ia.status === 200 && (await ia.json()).sub === 'sub-1001');

// 2. senza sessione
ok('2 /api/io senza cookie → 401', (await io()).status === 401);
ok('2 /api/ricette senza cookie → 401', (await fetch(B + '/api/ricette')).status === 401);

// 3. casi negativi
const sessioniPrima = conta('sessioni');
for (const d of ['aud', 'scaduto', 'iss', 'firma', 'alg']) {
  const x = await accedi('1666', { difetto: d });
  ok('3 token con difetto ' + d + ' → 401 senza sessione', x.r3.status === 401 && !x.sessione, x.r3.status + ' ' + (await x.r3.text()));
}
const sf = await accedi('1666', { stateFalso: true });
ok('3 state diverso dal cookie → 400 senza sessione', sf.r3.status === 400 && !sf.sessione, sf.r3.status);
const rp = await accedi('1002', { ripeti: true });
ok('3 stesso callback ripetuto → 400 (il primo era riuscito)', rp.r3.status === 302 && !!rp.sessione && rp.r4.status === 400 && !prendi(rp.r4.headers, 'sessione'), rp.r4.status);

ok('3 nessuna sessione creata dai casi negativi (solo quella del primo callback valido)', conta('sessioni') === sessioniPrima + 1, conta('sessioni') + ' vs ' + (sessioniPrima + 1));

// 4. ricette per utente
let lista = salva([], 'Teglia del sabato', { tipo: 'teglia', lievito: 'secco', impasto: 1000, idratazione: 80, tAmbiente: 20, oreFrigo: 24, tFrigo: 4, oreAmbiente: 5 });
lista[0].osservazioni.push(osservazione({ esito: 'giusto', voto: 4 }));
const p1 = await put(a.sessione, lista);
ok('4 primo invio: 1 nuova', p1.nuove === 1 && p1.ricette.length === 1, JSON.stringify([p1.nuove, p1.aggiornate]));
const g1 = await get(a.sessione);
ok('4 le ricette tornano uguali a quelle inviate', JSON.stringify(g1.ricette) === JSON.stringify(lista) && g1.ricette[0].ingressi.lievito === 'secco' && g1.ricette[0].osservazioni.length === 1);
const p2 = await put(a.sessione, lista);
ok('4 secondo invio uguale: 0 nuove, 0 aggiornate, 0 scritte', p2.nuove === 0 && p2.aggiornate === 0 && p2.scritte === 0);
const b = await accedi('2002');
ok('4 secondo utente: nessuna ricetta', (await get(b.sessione)).ricette.length === 0);
const pb = await put(b.sessione, salva([], 'Teglia del sabato', { tipo: 'tonda', lievito: 'fresco', impasto: 800, idratazione: 65, tAmbiente: 20, oreFrigo: 12, tFrigo: 4, oreAmbiente: 6 }));
ok('4 B salva una ricetta con lo stesso nome di quella di A', pb.nuove === 1 && (await get(b.sessione)).ricette[0].ingressi.tipo === 'tonda');
const ga = await get(a.sessione);
ok('4 le ricette di B non toccano quelle di A', JSON.stringify(ga.ricette) === JSON.stringify(lista));

// 5. secondo dispositivo con un'osservazione in più
const dispositivo2 = structuredClone(g1.ricette);
dispositivo2[0].osservazioni.push(osservazione({ esito: 'troppo', voto: 3 }));
const p3 = await put(a.sessione, dispositivo2);
ok('5 unione: 2 osservazioni, 1 aggiornata', p3.aggiornate === 1 && p3.ricette[0].osservazioni.length === 2);
const p4 = await put(a.sessione, lista);   // il primo dispositivo rimanda la sua versione vecchia
ok('5 il primo dispositivo non perde l\'osservazione del secondo', p4.ricette[0].osservazioni.length === 2);

// 2bis. uscita
await fetch(B + '/api/auth/esci', { method: 'POST', headers: { Cookie: 'sessione=' + a.sessione } });
ok('2 dopo l\'uscita /api/io → 401', (await io(a.sessione)).status === 401);
ok('2 dopo l\'uscita /api/ricette → 401', (await fetch(B + '/api/ricette', { headers: { Cookie: 'sessione=' + a.sessione } })).status === 401);

console.log(esiti.every(Boolean) ? 'TUTTI I PUNTI SUPERATI' : 'PUNTI FALLITI: ' + esiti.filter((x) => !x).length);
process.exit(esiti.every(Boolean) ? 0 : 1);
