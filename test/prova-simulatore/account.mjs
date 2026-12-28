// C21 prova-simulatore, punto 7: account e dati. Functions vere, D1 locale e finto Telegram, da copie di cef87ca.
// La stessa sequenza senza simulatore (due volte: controllo) e con il simulatore usato a ogni passo; poi le due varianti sbagliate.
// Uso: node test/prova-simulatore/account.mjs [--sessione-come-cookie]
//   senza opzione si sostituiscono solo i campi nominati nel criterio; l'opzione legge «cookie» anche come la riga
//   della sessione su D1 (sessioni.hash e sessioni.scade). Uscita: 0 tutto sì, 1 no, 2 non concluso.
import { chromium } from 'playwright-core';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { copia, pulisci } from './copie.mjs';

const GRAMMI = '7,77', CURSORE = '300', NOTA = 'bella alveolatura', ORA = new Date('2026-12-08T10:00:00+01:00');
const COME_COOKIE = process.argv.includes('--sessione-come-cookie');
const dillo = (...x) => console.log(...x), pausa = (ms) => new Promise((r) => setTimeout(r, ms));
class Ambiente extends Error {}
const ambiente = async (cosa, fn) => { try { return await fn(); } catch (e) { throw new Ambiente(cosa + ': ' + String(e.stderr || e.message).trim().slice(-400)); } };

// --- server ---
const portaLibera = () => new Promise((si, no) => { const s = createServer(); s.on('error', no); s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => si(port)); }); });
const accesi = new Set();
const spegni = () => { for (const p of accesi) try { process.kill(-p.pid, 'SIGKILL'); } catch {} accesi.clear(); };
function accendi(cmd, args, cwd, env) {
  const p = spawn(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  p.detto = ''; for (const s of [p.stdout, p.stderr]) s.on('data', (d) => { p.detto = (p.detto + d).slice(-2000); });
  p.on('error', (e) => { p.detto += e.message; }); accesi.add(p); return p;
}
async function pronto(url, p) {
  for (const fine = Date.now() + 90000; Date.now() < fine && p.exitCode === null; await pausa(300)) try { if ((await fetch(url, { signal: AbortSignal.timeout(5000) })).ok) return; } catch {}
  throw new Error('non risponde ' + url + ' ' + p.detto.slice(-300));
}

// --- sequenza ---
let browser, giri = 0;
async function sequenza(dir, sim) {
  const pTg = await portaLibera(), pApp = await portaLibera(), TG = 'http://127.0.0.1:' + pTg, APP = 'http://127.0.0.1:' + pApp;
  const dati = join(dir, '.d1-' + ++giri), wr = join(dir, 'node_modules/.bin/wrangler'), base = ['--local', '--persist-to', dati];
  const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: 'true', PORTA_TG: String(pTg) };
  const wrangler = (...a) => execFileSync(wr, a, { cwd: dir, env, encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'] });
  const sql = (q) => JSON.parse(wrangler('d1', 'execute', 'impasto', ...base, '--json', '--command', q))[0].results;
  const o = { ls: {}, corpi: [], errori: [], usi: [], url: [], passi: 0 }, contesti = [];
  try {
    await ambiente('migrazioni D1', () => wrangler('d1', 'migrations', 'apply', 'impasto', ...base));
    await ambiente('finto Telegram', () => pronto(TG + '/.well-known/jwks.json', accendi(process.execPath, ['test/finto-telegram.mjs'], dir, env)));
    await ambiente('wrangler pages dev', () => pronto(APP + '/', accendi(wr, ['pages', 'dev', 'app', '--port', String(pApp), '--ip', '127.0.0.1', '--persist-to', dati,
      '--binding', 'TG_BASE=' + TG, '--binding', 'TG_ISSUER=' + TG, '--binding', 'TG_CLIENT_ID=123456', '--binding', 'TG_CLIENT_SECRET=segreto-di-prova'], dir, env)));

    const telefono = async (nome) => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT', timezoneId: 'Europe/Rome', acceptDownloads: true }); contesti.push(ctx);
      const p = await ctx.newPage(), t = { p, nome, dentro: false }; await p.clock.setFixedTime(ORA);
      p.on('pageerror', (e) => o.errori.push(nome + ': ' + e.message));
      p.on('console', (m) => { if (m.type() !== 'error') return; const u = m.location().url;
        if (!t.dentro && u === APP + '/api/io' && /Failed to load resource.*\b401\b/.test(m.text())) return;
        o.errori.push(nome + ': ' + m.text() + ' @ ' + u.replace(APP, '')); });
      p.on('request', (r) => { const u = new URL(r.url()); o.url.push(nome + ': ' + r.method() + ' ' + decodeURIComponent(u.pathname + u.search)); if (u.origin === APP && u.pathname.startsWith('/api/') && r.postData() != null) o.corpi.push({ da: nome, a: r.method() + ' ' + u.pathname, corpo: JSON.parse(r.postData()) }); });
      await p.goto(APP + '/'); await p.waitForSelector('[data-accedi]'); return t;
    };
    // fine della sincronizzazione: niente da inviare e «Sincronizzato» scritto (durante l'invio c'è «Sincronizzazione…»)
    const attendi = (p) => p.waitForFunction(() => { const s = JSON.parse(localStorage.getItem('impasto:sync') ?? '{}');
      return s.ultima && !Object.keys(s.sporche ?? {}).length && /^Sincronizzato/.test(document.querySelector('[data-stato-sync]')?.textContent ?? ''); }, null, { timeout: 20000 });
    const passo = async (t, nome, fn) => {
      await fn?.(t.p); o.passi++;
      if (sim) {
        await t.p.fill('#s-grammi', GRAMMI); await t.p.fill('#s-ora', CURSORE);
        o.usi.push(await t.p.evaluate(() => { const q = (s) => document.querySelector(s); return q('#s-pronta').getClientRects().length > 0 && q('#s-pronta').textContent && q('#s-volume').textContent ? q('#s-grammi').value + ' ' + q('#s-ora').value : 'non visibile'; }));
      }
      if (t.dentro) await attendi(t.p);
      o.ls[t.nome + ' ' + nome] = await t.p.evaluate(() => Object.fromEntries([...Object.entries(localStorage), ...Object.entries(sessionStorage).map(([k, v]) => ['sessionStorage ' + k, v])].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => { try { return [k, JSON.parse(v)]; } catch { return [k, v]; } })));
    };
    const accedi = (t) => async (p) => { await p.click('[data-accedi]'); await p.waitForSelector('[data-utente]'); t.dentro = true; };
    const salva = (nome) => async (p) => { await p.fill('#nome', nome); await p.click('#salva button'); await p.waitForSelector('[aria-label="Osservazioni di ' + nome + '"]'); };
    const scarica = (id) => async (p) => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(id)]); o[id.slice(9)] = { file: d.suggestedFilename(), testo: await readFile(await d.path(), 'utf8') }; };

    const A = await telefono('A');
    await passo(A, 'apertura');
    await passo(A, 'accesso', accedi(A));
    await passo(A, 'programma 1', async (p) => { await p.fill('#impasto', '1200'); await p.fill('#tAmbiente', '22'); });
    await passo(A, 'ricetta Sabato', salva('Sabato'));
    await passo(A, 'programma 2', async (p) => { await p.fill('#impasto', '900'); await p.fill('#idratazione', '70'); });
    await passo(A, 'ricetta Domenica', salva('Domenica'));
    await passo(A, 'osservazione', async (p) => {
      await p.click('[aria-label="Osservazioni di Sabato"]'); const f = p.locator('[data-osserva-form]');
      await f.locator('[name="voto"]').selectOption('4'); await f.locator('[name="quando"]').selectOption('1'); await f.locator('[name="ore"]').fill('1'); await f.locator('[name="note"]').fill(NOTA);
      await f.locator('button[type="submit"]').click(); await p.waitForSelector('[data-osservazione]');
    });
    await passo(A, 'sincronizzazione', (p) => p.click('[data-azione="sincronizza"]'));
    const B = await telefono('B');
    await passo(B, 'apertura');
    await passo(B, 'accesso', accedi(B));
    o.vistoB = (await B.p.locator('[data-carica]').allTextContents()).map((x) => x.replace(/\s+/g, ' ').trim()).sort();
    await passo(A, 'esporta JSON', scarica('#esporta-json'));
    await passo(A, 'esporta CSV', scarica('#esporta-csv'));
    await ambiente('lettura di D1', () => {
      o.d1 = {};
      for (const { name } of sql("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite~_%' ESCAPE '~' AND name NOT LIKE '~_cf~_%' ESCAPE '~' ORDER BY name")) o.d1[name] = sql('SELECT * FROM "' + name + '"');
    });
    return o;
  } finally { for (const c of contesti) await c.close().catch(() => {}); spegni(); }
}

// --- sostituzioni: solo i campi del criterio, per nome ---
const CAMPI = { id: ['id'], epoca: ['epoca'], scarto: ['scarto'], maxVisto: ['maxVisto'], ultima: ['ultima'],
  'date di creazione e modifica': ['salvata', 'nomeIl', 'statoIl', 'cancellataIl', 'registrata', 'ripristinata', 'creato', 'applied_at'] };
const NOMI = new Map(Object.entries(CAMPI).flatMap(([v, l]) => l.map((k) => [k, v])));
const sostituiti = new Map();
const segna = (dove, x, v) => { if (x == null) return x; sostituiti.set(dove, (sostituiti.get(dove) ?? 0) + 1); return '<' + v + '>'; };
function pulito(x) {
  if (Array.isArray(x)) { const l = x.map(pulito); return l.length && l.every((r) => r?.ingressi && r.nome) ? l.sort((a, b) => (a.nome < b.nome ? -1 : 1)) : l; }
  if (!x || typeof x !== 'object') return x;
  return Object.fromEntries(Object.entries(x).map(([k, v]) => {
    if (NOMI.has(k)) return [k, segna(k, v, NOMI.get(k))];
    // oggetti che hanno gli id come chiavi
    if (['sporche', 'conflitti', 'eliminate'].includes(k)) return [k, Object.entries(v).map(([i, y]) => [segna(k + ' (chiave)', i, 'id'), k === 'eliminate' ? segna(k + ' (data)', y, 'data') : y])];
    return [k, pulito(v)];
  }));
}
function csv({ file, testo }) {
  const [testa, ...righe] = testo.split('\r\n'), nomi = testa.split(',');
  return { file, testa, righe: righe.map((r) => (testo.includes('"') ? r : Object.fromEntries(r.split(',').map((v, k) => [nomi[k] ?? k, v])))) };
}
function normali(o, sessione) {
  const d1 = Object.fromEntries(Object.entries(o.d1).map(([t, righe]) => [t, righe.map((r) => {
    if (t === 'ricette') return { ...pulito(r), dati: pulito(JSON.parse(r.dati)) };
    if (t === 'meta' && r.chiave === 'epoca') return { ...r, valore: segna('meta.valore (chiave epoca)', r.valore, 'epoca') };
    if (t === 'sessioni' && sessione) return { ...r, hash: segna('sessioni.hash', r.hash, 'cookie'), scade: segna('sessioni.scade', r.scade, 'cookie') };
    if (t === 'd1_migrations') return { ...r, applied_at: segna('applied_at', r.applied_at, 'data') };   // il suo id è un numero d'ordine: resta
    return pulito(r);
  })]));
  d1.ricette?.sort((a, b) => (a.dati.nome < b.dati.nome ? -1 : 1));
  return { localStorage: pulito(o.ls), corpi: o.corpi.map(pulito), D1: d1, 'esportazione JSON': { file: o.json.file, dati: pulito(JSON.parse(o.json.testo)) }, 'esportazione CSV': csv(o.csv),
    'secondo dispositivo': { ricette: pulito(o.ls['B accesso']['impasto:preferite']), visto: o.vistoB } };
}

// --- verifiche ---
function foglie(x, via = '', out = new Map()) {
  if (x && typeof x === 'object') { const e = Object.entries(x); if (!e.length) out.set(via, Array.isArray(x) ? '[]' : '{}'); for (const [k, v] of e) foglie(v, via + ' › ' + k, out); } else out.set(via, JSON.stringify(x));
  return out;
}
const chiaveDi = (via) => (/impasto:ultimi/.test(via) ? 'ultimi' : /quantita › lievito$|› (lievito_g_ricetta|lievito_g_usato|errore_dose_modello_pct)$|› visto › \d+$/.test(via) ? 'ricetta' : /sessioni/.test(via) ? 'sessione' : 'altro');
const differenze = (a, b) => { const x = foglie(a), y = foglie(b); return [...new Set([...x.keys(), ...y.keys()])].filter((k) => x.get(k) !== y.get(k)).map((k) => ({ chiave: chiaveDi(k), testo: k.slice(3) + ': ' + x.get(k) + ' ≠ ' + y.get(k) })); };
// numero isolato: 7,77 o 7.77 non dentro un numero più lungo
const ISOLATO = /(?<![\d.])7[.,]77(?!\d|[.]\d)/;
const cerca = (n) => [...foglie(n)].filter(([k, v]) => ISOLATO.test(v) || ISOLATO.test(k)).map(([k, v]) => ({ chiave: chiaveDi(k), testo: k.slice(3) + ': ' + v }));
function manca(o) {
  const c = (r) => r?.nome === 'Sabato' && r.osservazioni?.some((s) => s.note === NOTA && s.voto === 4 && s.scartoOre === 1), no = [];
  if (!o.corpi.some((x) => x.corpo.ricette?.some(c))) no.push('corpi');
  if (!o.d1.ricette?.some((r) => c(JSON.parse(r.dati)))) no.push('D1');
  if (!JSON.parse(o.json.testo).ricette.some(c)) no.push('esportazione JSON');
  if (!o.csv.testo.split('\r\n').some((r) => r.startsWith('Sabato,') && r.endsWith(',' + NOTA))) no.push('esportazione CSV');
  if (!o.ls['B accesso']['impasto:preferite']?.some(c)) no.push('secondo dispositivo');
  return no.map((x) => ({ chiave: 'altro', testo: x }));
}
/** Verifiche nominate su una coppia di sequenze: [nome, difetti]. */
function confronta(a, b, sessione) {
  const x = normali(a, sessione), y = normali(b, sessione);
  return [...Object.keys(x).map((k) => [k + ' uguale', differenze({ [k]: x[k] }, { [k]: y[k] })]),
    ['7,77 assente', cerca(y)], ['7,77 assente negli indirizzi di tutte le richieste (' + b.url.length + ')', b.url.filter((u) => ISOLATO.test(u)).map((testo) => ({ chiave: 'altro', testo }))], ['ricetta con osservazione presente', [...manca(a), ...manca(b)]],
    ['errori di pagina e console', [...a.errori, ...b.errori].map((testo) => ({ chiave: 'altro', testo }))],
    ['simulatore usato a ogni passo', [a, b].flatMap((o) => (o.usi.length ? [...o.usi.filter((u) => u !== GRAMMI + ' ' + CURSORE), ...(o.usi.length === o.passi ? [] : ['usi ' + o.usi.length + ' di ' + o.passi])] : [])).map((testo) => ({ chiave: 'altro', testo }))]];
}
const chiavi = (v) => new Set(v.flatMap(([, d]) => d.map((x) => x.chiave)));
const stampa = (v, max = 4) => { for (const [n, d] of v) { dillo('  ' + n + ': ' + (d.length ? 'NO (' + d.length + ')' : 'sì')); for (const x of d.slice(0, max)) dillo('    [' + x.chiave + '] ' + x.testo.slice(0, 220)); } };

const VARIANTI = {
  ultimi: [['app/ui.js', "  if (!s) return;\n  $('#s-pronta')", "  scrivi(K_ULTIMI, { ...ingressi(), sim: $('#s-grammi').value });\n  if (!s) return;\n  $('#s-pronta')"]],
  ricetta: [['app/ui.js', 'cambia((l, ora) => salva(l, nome, ingressi(), ora));', 'cambia((l, ora) => salva(l, nome, ingressi(), ora).map((r) => (r.nome === nome ? { ...r, quantita: { ...r.quantita, lievito: grammiScritti() } } : r)));']],
};
let uscita = 2;
const basta = () => { spegni(); pulisci().finally(() => process.exit(2)); };
process.on('SIGINT', basta); process.on('SIGTERM', basta);
try {
  browser = await ambiente('Chromium', () => chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', args: ['--lang=it-IT'], env: { ...process.env, LANG: 'it_IT.UTF-8' } }));
  const gira = async (nome, dir, sim) => { const t = Date.now(), o = await sequenza(dir, sim); dillo('sequenza ' + nome + ': ' + o.passi + ' passi, ' + o.corpi.length + ' corpi, ' + o.usi.length + ' usi del simulatore, ' + Math.round((Date.now() - t) / 1000) + ' s'); return o; };
  const prod = await ambiente('copia', () => copia());
  const s1 = await gira('senza 1', prod, false), s2 = await gira('senza 2', prod, false), con = await gira('con', prod, true);
  dillo('righe di D1: ' + Object.entries(con.d1).map(([t, r]) => t + ' ' + r.length).join(', '));
  const coppie = {};
  for (const [v, cambi] of Object.entries(VARIANTI)) {
    const dir = await ambiente('copia ' + v, () => copia(undefined, cambi));
    try { coppie[v] = [await gira(v + ' senza', dir, false), await gira(v + ' con', dir, true)]; } catch (e) { if (e instanceof Ambiente) throw e; coppie[v] = e; }
  }
  const valuta = (sessione) => {
    const controllo = confronta(s1, s2, sessione), prova = confronta(s1, con, sessione), noti = chiavi(controllo);
    const varianti = Object.entries(coppie).map(([v, c]) => {
      if (c instanceof Error) return { v, cade: false, perche: 'sequenza interrotta: ' + c.message.split('\n')[0] };
      const ver = confronta(...c, sessione), k = chiavi(ver), altre = [...k].filter((x) => x !== v && !noti.has(x));
      return { v, ver, cade: k.has(v) && !altre.length, perche: 'chiavi: ' + ([...k].join(', ') || 'nessuna') };
    });
    return { controllo, prova, varianti, esito: noti.size ? 'non concluso' : chiavi(prova).size ? 'no' : 'sì', nette: varianti.every((x) => x.cade) };
  };
  const altra = valuta(!COME_COOKIE); sostituiti.clear(); const E = valuta(COME_COOKIE);
  dillo('campi sostituiti (del criterio):'); for (const [v, l] of Object.entries(CAMPI)) dillo('  ' + v + ': ' + l.join(', '));
  dillo('  cookie: ' + (COME_COOKIE ? 'sessioni.hash, sessioni.scade (opzione --sessione-come-cookie)' : 'nessun campo con questo nome nei dati'));
  dillo('  trovati: ' + [...sostituiti].map(([k, n]) => k + ' ' + n).join(', '));
  dillo('controllo (senza 1 e senza 2):'); stampa(E.controllo);
  dillo('prova (senza 1 e con):'); stampa(E.prova);
  for (const x of E.varianti) { dillo('variante ' + x.v + ' (deve cadere: ' + x.v + ')'); if (x.ver) stampa(x.ver.filter(([, d]) => d.length), 2); }
  dillo('informazione, ' + (COME_COOKIE ? 'alla lettera' : 'con sessioni.hash e sessioni.scade letti come «cookie»') + ': punto 7 ' + altra.esito + ', varianti ' + altra.varianti.map((x) => x.v + ' ' + (x.cade ? 'cade' : 'NON CADE')).join(', '));
  dillo('PUNTO 7: ' + (E.esito === 'non concluso' ? 'no — non concluso: il controllo differisce per ' + [...chiavi(E.controllo)].join(', ') : E.esito));
  for (const x of E.varianti) dillo('variante ' + x.v + ': ' + (x.cade ? 'cade' : 'NON CADE') + ' — ' + x.perche);
  uscita = E.esito === 'non concluso' ? 2 : E.esito === 'sì' && E.nette ? 0 : 1;
} catch (e) {
  if (e instanceof Ambiente) dillo('PUNTO 7: no — non concluso (ambiente): ' + e.message);
  else { dillo('PUNTO 7: no — sequenza interrotta (prodotto o script): ' + e.stack.split('\n').slice(0, 6).join('\n')); uscita = 1; }
} finally { await browser?.close().catch(() => {}); spegni(); await pulisci(); }
process.exitCode = uscita;
