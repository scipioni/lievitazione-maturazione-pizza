// C21 prova-simulatore: punti 0–6 del criterio (design.md) e varianti, sul prodotto congelato. Non importa app/. Si lancia da run.sh.
// --ridotto: pochi casi, tutti di P-021, solo per provare gli script; non vale per il verdetto e non apre i programmi nuovi.
process.env.TZ = 'Europe/Rome';
import { chromium } from 'playwright-core';
import { spawn, execFileSync } from 'node:child_process';
import { readdirSync, readlinkSync, readFileSync } from 'node:fs';
import { loadavg } from 'node:os';
import { join } from 'node:path';
import { avvia } from '../server.mjs';
import { copia, pulisci, RADICE, PRODOTTO, RIFERIMENTO } from './copie.mjs';
import * as CASI from './casi.mjs';
import { atteso, cuoreAtteso, esamina, etichette, minuti, n2, controllo } from './esaminatore.mjs';
import { VARIANTI, GUASTI } from './varianti.mjs';

const RIDOTTO = process.argv.includes('--ridotto'), INIZIO = Date.now();
let interrotta = false; // dopo un segnale: nessuna copia nuova e nessuna riga, si aspetta solo la chiusura
const dillo = (...x) => { if (!interrotta) console.log(...x); }, pausa = (ms) => new Promise((r) => setTimeout(r, ms));
const titolo = (x) => dillo('\n== ' + x + ' (' + Math.round((Date.now() - INIZIO) / 1000) + ' s)');
const uno = (l, n) => (RIDOTTO ? l.filter((_, k) => k % n === 0) : l);
const { DS, GR, conLieviti, base, INVALIDI } = CASI;
const P = { TUTTI: uno(CASI.TUTTI, 45), MOD: uno(CASI.MOD, 4), BORDI: uno(CASI.BORDI, 2), DST: CASI.DST, EXTRA: uno(CASI.EXTRA, 2), CUORE: uno(CASI.CUORE, 3), CUOREX: uno(CASI.CUOREX, 3),
  NUOVI: RIDOTTO ? [] : CASI.NUOVI, DIGITATI: RIDOTTO ? CASI.DIGITATI_P021 : CASI.DIGITATI };
// quanti casi chiede il criterio; nel giro ridotto quelli scelti
const ATTESI = RIDOTTO ? Object.fromEntries(Object.entries(P).map(([k, l]) => [k, l.length])) : { TUTTI: 999, MOD: 36, BORDI: 33, DST: 6, EXTRA: 30, CUORE: 12, CUOREX: 15, NUOVI: 36, DIGITATI: 15 };
const TEST_GUASTI = RIDOTTO ? ['modello', 'guida', 'ricette', 'simulatore'] : ['modello', 'interfaccia', 'guida', 'guida-pagina', 'ricette', 'offline', 'simulatore'];

// --- browser e server ---
const server = [], processi = new Set(), ERRORI = []; let browser;
const lancia = () => chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', args: ['--lang=it-IT'], env: { ...process.env, LANG: 'it_IT.UTF-8', LANGUAGE: 'it' } });
const copiaDi = (commit, cambi) => (interrotta ? new Promise(() => {}) : copia(commit, cambi));
async function servi(commit, cambi) { const dir = await copiaDi(commit, cambi), s = await avvia(join(dir, 'app')); server.push(s); return { dir, url: s.url }; }
const ORA = '2026-12-08T10:00:00', MEZZANOTTE = new Date('2026-12-08T00:00:00');
const inizioDi = (c, giorno = '2026-12-08') => new Date(giorno + 'T' + (c.ini ?? '00:00') + ':00');
async function apri(url, { ora = ORA, errori = [], b = browser } = {}) {
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, locale: 'it-IT', timezoneId: 'Europe/Rome' });
  const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => errori.push('pagina: ' + e.message));
  // tolto solo «Failed to load resource» verso /api/: il server statico non ce l'ha
  p.on('console', (m) => { const u = m.location().url; if (m.type() === 'error' && !(m.text().startsWith('Failed to load resource') && u.includes('/api/'))) errori.push('console: ' + m.text() + ' @ ' + u); });
  if (ora) await p.clock.setFixedTime(new Date(ora));
  await p.goto(url);
  await p.waitForFunction(() => document.querySelector('#l-fresco'));
  return { ctx, p, errori };
}
const entro = (prom, ms = 20000) => { let t; return Promise.race([prom, new Promise((_, no) => { t = setTimeout(() => no(new Error('tempo scaduto: ' + ms + ' ms')), ms); })]).finally(() => clearTimeout(t)); };

// --- pagina: programma impostato e testi visibili, come in P-021 ---
const due = (n) => String(n).padStart(2, '0');
function orari(c, muro) {
  const min = muro ?? Math.round((c.f + c.a) * 60) + (c.ini ?? '00:00').split(':').reduce((s, x) => s * 60 + +x, 0), r = min % 1440;
  return { giorno: String(Math.floor(min / 1440)), forno: due(Math.floor(r / 60)) + ':' + due(r % 60) };
}
/** opz: scritti, ritorno, minuti, muro; soloLettura = il programma è già stato digitato. */
const caso = (p, c, opz = {}) => entro(p.evaluate(([c, opz, o]) => {
  const q = (s) => document.querySelector(s), ev = (el, t = 'input') => el.dispatchEvent(new Event(t, { bubbles: true }));
  const t = (s) => { const e = q(s); return e && e.getClientRects().length ? e.textContent.trim() : null; };
  if (!opz.soloLettura) {
    // programma neutro: in C20 i grammi scritti restano se gli ingressi non cambiano
    q('#impasto').value = 777; ev(q('#impasto'));
    q('input[name="tipo"][value="tonda"]').checked = true;
    q('#impasto').value = c.g; q('#idratazione').value = c.idr ?? 65; q('#tAmbiente').value = c.T; q('#tFrigo').value = c.Tf;
    q('input[name="lievito"][value="' + c.y + '"]').checked = true;
    q('#puntata-attiva').checked = c.p > 0;
    if (c.p) { q('#puntata-ore').value = String(c.p); q('#puntata-pieghe').value = '0'; q('#puntata-intervallo').value = '20'; }
    q('#inizio').value = c.ini ?? '00:00'; q('#giorno').value = o.giorno; q('#ora-forno').value = o.forno;
    ev(q('#ora-forno')); q('#maturazione').value = String(c.a); ev(q('#maturazione'));
  }
  const prodotto = { dose: document.body.dataset.lievito, ing: q('#ingredienti').innerHTML, liev: q('#lieviti').innerHTML, prog: q('#programma').innerHTML,
    avvisi: [...document.querySelectorAll('[data-avviso]')].map((e) => e.dataset.avviso + e.textContent).join('|'), w: q('#farina-w').textContent };
  if (!q('#simulatore')) return { prodotto };
  const proposti = q('#s-grammi').value;
  if (opz.scritti != null) { if (opz.ritorno) { q('#s-grammi').value = '99'; ev(q('#s-grammi')); } q('#s-grammi').value = String(opz.scritti).replace('.', ','); ev(q('#s-grammi')); }
  const vol = (opz.minuti ?? []).map((n) => { q('#s-ora').value = String(n); ev(q('#s-ora')); return [+q('#s-ora').value, t('#s-volume')]; });
  return { prodotto, proposti, vol, pronta: t('#s-pronta'), fascia: t('#s-fascia'), causa: t('#s-causa'), motivo: t('#s-motivo'), campo: t('#s-campo'), tarato: t('#s-tarato'),
    tenuta: t('#s-tenuta'), teglia: t('#s-teglia'), cuoreS: t('#s-cuore-staglio'), cuoreF: t('#s-cuore-forno'), largo: document.documentElement.scrollWidth };
}, [c, opz, orari(c, opz.muro)]));

// --- scarti massimi, solo da riportare: il confronto è quello di esamina ---
const nuoviScarti = () => ({ ora: 0, fascia: 0, differenza: 0, volume: 0, largo: 0 });
function distanza(testo, inizio, min) {
  const orologio = (k) => etichette(inizio, min + k)[2];
  for (let k = 0; k <= 1500; k++) if (orologio(k) === testo || orologio(-k) === testo) return k;
  return Infinity;
}
function misura(sc, a, r, inizio) {
  const su = (k, x) => { sc[k] = Math.max(sc[k], x); };
  su('ora', distanza(r.pronta, inizio, a.pronta));
  const f = /^tra (.+) e (.+)$/.exec(r.fascia ?? ''); for (const k of [0, 1]) su('fascia', f ? distanza(f[k + 1], inizio, a.fascia[k]) : Infinity);
  const m = /^(?:(\d+) h)? ?(?:(\d+) min)? (dopo|prima)/.exec(r.causa ?? '');
  if (m) su('differenza', Math.abs((+(m[1] ?? 0) * 60 + +(m[2] ?? 0)) * (m[3] === 'dopo' ? 1 : -1) - a.scarto));
  for (const [n, t] of r.vol) { const v = a.vol(n), x = (t ?? '').match(/\d+,\d+/g)?.map(n2) ?? []; x.forEach((y, k) => su('volume', Math.abs(y - v[k]))); }
  su('largo', r.largo);
}
const vedi = (s) => 'ora ' + s.ora + ' min, fascia ' + s.fascia + ' min, differenza spiegata ' + s.differenza.toFixed(1) + ' min, volume ' + s.volume.toFixed(3) + ', larghezza ' + s.largo + ' px';
const nota = (err, k, x) => (err[k] ??= []).push(x);
const riass = (e) => Object.entries(e).map(([k, l]) => k + ' ' + l.length).join(', ') || 'nessuno';
const dettagli = (e, n = 1) => { for (const [k, l] of Object.entries(e)) for (const x of l.slice(0, n)) dillo('    ' + k + ': ' + x); };
const attesiCuore = new Map(), cuoreDi = (c) => { const k = JSON.stringify(c); if (!attesiCuore.has(k)) attesiCuore.set(k, cuoreAtteso(c)); return attesiCuore.get(k); };

/** Le verifiche dei punti 1, 2 e 4 su un caso già letto. */
function verifica(c, a, r, inizio, rif, err, sc, chiesti) {
  const e = esamina(c, a, r, inizio, rif, err);
  r.vol.forEach(([n], k) => { if (n !== chiesti[k]) nota(err, 'cursore-rifiuta', JSON.stringify(c) + ' chiesti ' + chiesti[k] + ' min, il cursore dà ' + n); });
  if (r.vol.length !== 5) nota(err, 'non-girato', JSON.stringify(c) + ' volumi letti ' + r.vol.length);
  if (r.largo > 360) nota(err, 'largo', JSON.stringify(c) + ' ' + r.largo + ' px');
  misura(sc, a, r, inizio); return e;
}
/** casi = programmi, o {c, muro, giorno} per il cambio dell'ora. */
async function gira(url, rifUrl, casi, casiCuore, { ora, errori } = {}) {
  const err = {}, sc = nuoviScarti(), righe = []; let dmax = 0, girati = 0, cuori = 0;
  const x = await apri(url, { ora, errori }), y = await apri(rifUrl, { ora });
  for (const v of casi) {
    const c = v.c ?? v, inizio = v.c ? inizioDi(c, v.ora.slice(0, 10)) : c.ini ? inizioDi(c) : MEZZANOTTE;
    try {
      const a = atteso(c), chiesti = minuti(a), r = await caso(x.p, c, { muro: v.muro, scritti: a.scritti, ritorno: c.mod === 'ritorno', minuti: chiesti }), o = await caso(y.p, c, { muro: v.muro });
      righe.push({ c, a, r, ...verifica(c, a, r, inizio, o, err, sc, chiesti) }); girati++;
    } catch (e) { nota(err, 'non-girato', JSON.stringify(c) + ' ' + e.message.split('\n')[0]); }
  }
  for (const c of casiCuore) {
    try {
      const r = await caso(x.p, c), o = await caso(y.p, c), a = cuoreDi(c);
      for (const [k, t] of [['staglio', r.cuoreS], ['forno', r.cuoreF]]) {
        const z = /^(-?[\d,]+)–(-?[\d,]+) °C$/.exec(t ?? ''), d = z ? Math.max(Math.abs(n2(z[1]) - a[k][0]), Math.abs(n2(z[2]) - a[k][1])) : 99;
        dmax = Math.max(dmax, d); if (d > (c.soglia ?? 0.5)) nota(err, 'cuore', JSON.stringify(c) + ' ' + k + ' ' + t + ' ≠ ' + a[k].map((q) => q.toFixed(1)));
      }
      for (const k of Object.keys(o.prodotto)) if (o.prodotto[k] !== r.prodotto[k]) nota(err, 'prodotto', JSON.stringify(c) + ' ' + k);
      cuori++;
    } catch (e) { nota(err, 'cuore-non-girato', JSON.stringify(c) + ' ' + e.message.split('\n')[0]); }
  }
  await x.ctx.close(); await y.ctx.close();
  return { err, sc, righe, dmax, girati, cuori };
}

// --- punto 6: come una persona ---
const valore = (p, s) => p.locator(s).inputValue();
/** Svuota il campo e scrive un tasto alla volta. */
async function campo(p, s, testo) { await p.click(s); await p.keyboard.press('Control+A'); await p.keyboard.press('Delete'); for (const k of testo) await p.keyboard.type(k); }
async function campoOra(p, s, testo) {
  await p.click(s); for (const k of ['ArrowLeft', 'ArrowLeft', 'Backspace', 'ArrowRight', 'Backspace', 'ArrowLeft']) await p.keyboard.press(k);
  for (const k of testo.replace(':', '')) await p.keyboard.type(k);
}
/** Voce di un elenco con le frecce della tastiera. */
async function voce(p, s, v) {
  await p.focus(s); const [ora, meta] = await p.locator(s).evaluate((e, v) => [e.selectedIndex, [...e.options].findIndex((o) => o.value === v)], v);
  if (meta < 0) throw new Error('voce ' + v + ' assente in ' + s);
  for (let k = ora; k !== meta; k += Math.sign(meta - ora)) await p.keyboard.press(meta > ora ? 'ArrowDown' : 'ArrowUp');
}
const it = (x) => String(x).replace('.', ',');
/** Grammi un tasto alla volta: fuoco, testo e, con ferma, ora scelta sul cursore dopo ogni tasto. */
async function grammi(p, testo, c, err, ferma) {
  await p.click('#s-grammi'); await p.keyboard.press('Control+A');
  for (const k of ['Delete', ...testo]) {
    const prima = k === 'Delete' ? '' : grammi.testo; await (k === 'Delete' ? p.keyboard.press(k) : p.keyboard.type(k)); grammi.testo = k === 'Delete' ? '' : prima + k;
    const x = await p.evaluate(() => ({ v: document.querySelector('#s-grammi').value, id: document.activeElement?.id, ora: +document.querySelector('#s-ora').value }));
    if (x.v !== grammi.testo) nota(err, 'testo', JSON.stringify(c) + ' digitato «' + grammi.testo + '», nel campo «' + x.v + '»');
    if (x.id !== 's-grammi') nota(err, 'fuoco', JSON.stringify(c) + ' dopo «' + grammi.testo + '» il fuoco è su ' + (x.id || 'niente'));
    if (ferma != null && x.ora !== ferma) nota(err, 'cursore', JSON.stringify(c) + ' dopo «' + grammi.testo + '» da ' + ferma + ' a ' + x.ora + ' min');
  }
}
async function programma(p, c) {
  const o = orari(c), clic = (nome, v) => p.click('label:has(input[name="' + nome + '"][value="' + v + '"])');
  await campo(p, '#impasto', '777');
  await clic('tipo', 'teglia'); await clic('tipo', 'tonda'); await clic('lievito', 'secco'); await clic('lievito', c.y);
  await campo(p, '#impasto', it(c.g)); await campo(p, '#idratazione', it(c.idr ?? 65)); await campo(p, '#tAmbiente', it(c.T)); if (c.f) await campo(p, '#tFrigo', it(c.Tf));
  await campoOra(p, '#inizio', c.ini ?? '00:00'); await voce(p, '#giorno', o.giorno); await campoOra(p, '#ora-forno', o.forno);
  await p.focus('#maturazione');
  for (let k = 0; k < 400; k++) { const d = c.a - Number(await valore(p, '#maturazione')); if (!d) break; await p.keyboard.press(d > 0 ? 'ArrowUp' : 'ArrowDown'); }
  if (c.p) {
    await p.click('#puntata summary'); await p.click('#puntata-attiva');
    await voce(p, '#puntata-ore', String(c.p)); await campo(p, '#puntata-pieghe', '0'); await voce(p, '#puntata-intervallo', '20');
  }
  const letto = await p.evaluate(() => { const q = (s) => document.querySelector(s), b = q('#maturazione-blocco').dataset, si = q('#puntata-attiva').checked, scelto = (n) => q('input[name="' + n + '"]:checked').value;
    return { tipo: scelto('tipo'), y: scelto('lievito'), g: +q('#impasto').value, idr: +q('#idratazione').value, T: +q('#tAmbiente').value, Tf: +q('#tFrigo').value, ini: q('#inizio').value, giorno: q('#giorno').value,
      forno: q('#ora-forno').value, f: +b.frigo, a: +b.ambiente, puntata: si ? [+q('#puntata-ore').value, +q('#puntata-pieghe').value, +q('#puntata-intervallo').value] : null }; });
  const voluto = { tipo: 'tonda', y: c.y, g: c.g, idr: c.idr ?? 65, T: c.T, Tf: c.f ? c.Tf : 4, ini: c.ini ?? '00:00', giorno: o.giorno, forno: o.forno, f: c.f, a: c.a, puntata: c.p ? [c.p, 0, 20] : null };
  return Object.keys(voluto).filter((k) => JSON.stringify(voluto[k]) !== JSON.stringify(letto[k])).map((k) => k + ' ' + JSON.stringify(letto[k]) + ' invece di ' + JSON.stringify(voluto[k]));
}
async function digitato(p, rifP, c, err, sc) {
  const no = (k, x) => nota(err, k, JSON.stringify(c) + ' ' + x), inizio = inizioDi(c), a = atteso(c); let posizioni = 0;
  const storti = await programma(p, c); if (storti.length) no('digitazione', storti.join('; '));
  const proposti = await valore(p, '#s-grammi');
  if (a.scritti != null) await grammi(p, it(a.scritti), c, err);
  const chiesti = minuti(a), r = await caso(p, c, { soloLettura: true, minuti: chiesti }), o = await caso(rifP, c);
  r.proposti = proposti; verifica(c, a, r, inizio, o, err, sc, chiesti);
  // cursore del volume: mouse a metà e in fondo, poi 10 passi con le frecce
  const cur = p.locator('#s-ora'); await cur.scrollIntoViewIfNeeded();
  const stato = () => p.evaluate(() => ({ val: +document.querySelector('#s-ora').value, max: +document.querySelector('#s-ora').max, ora: document.querySelector('#s-ora-testo').textContent.trim(), volume: document.querySelector('#s-volume').textContent.trim() }));
  const bb = await cur.boundingBox(), y = bb.y + bb.height / 2, xDi = (q) => bb.x + 8 + (bb.width - 16) * q;
  const guarda = async (nome, ok) => {
    const s = await stato(); posizioni++;
    if (!ok(s)) no('trascina', nome + ': valore ' + s.val + ' di ' + s.max);
    if (!etichette(inizio, s.val).includes(s.ora)) no('ora', nome + ': ' + s.val + ' min scritti ' + s.ora); sc.ora = Math.max(sc.ora, distanza(s.ora, inizio, s.val));
    const solo = {}; esamina(c, a, { ...r, vol: [[s.val, s.volume]] }, inizio, o, solo); for (const x of solo.volume ?? []) nota(err, 'volume', x + ' (' + nome + ')');
    return s;
  };
  const trascina = async (q) => { const s = await stato(); await p.mouse.move(xDi(s.val / s.max), y); await p.mouse.down(); await p.mouse.move(q === 1 ? bb.x + bb.width - 1 : xDi(q), y, { steps: 6 }); await p.mouse.up(); };
  await trascina(0.5); await guarda('a metà', (s) => Math.abs(s.val / s.max - 0.5) <= 0.05);
  await trascina(1); const fondo = await guarda('in fondo', (s) => s.val === s.max);
  for (let k = 0; k < 10; k++) await p.keyboard.press('ArrowLeft');
  const s = await guarda('10 passi con le frecce', (s) => s.val === fondo.val - 10);
  await grammi(p, (a.proposti * 2).toFixed(2).replace('.', ','), c, err, s.val);
  return posizioni;
}
async function girare6(url, rifUrl, casi, errori) {
  const err = {}, sc = nuoviScarti(), y = await apri(rifUrl); let girati = 0, posizioni = 0;
  for (const c of casi) {
    const x = await apri(url, { errori });
    try { posizioni += await entro(digitato(x.p, y.p, c, err, sc), 90000); girati++; } catch (e) { nota(err, 'non-girato', JSON.stringify(c) + ' ' + e.message.split('\n')[0]); }
    await x.ctx.close();
  }
  await y.ctx.close(); return { err, sc, girati, posizioni };
}

// --- comandi: gruppo di processi proprio, chiuso anche se scade ---
function esegui(cmd, args, cwd, ms) {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT; delete env.TZ;
  return new Promise((fatto) => {
    const f = spawn(cmd, args, { cwd, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] }); let out = '', scaduto = false; processi.add(f.pid);
    const via = () => { try { process.kill(-f.pid, 'SIGKILL'); } catch {} };
    const t = setTimeout(() => { scaduto = true; via(); }, ms); f.stdout.on('data', (d) => (out += d)); f.stderr.on('data', (d) => (out += d));
    f.on('error', (e) => { out += e.message; }); f.on('close', (stato) => { clearTimeout(t); via(); processi.delete(f.pid); if (!interrotta) fatto({ stato, out, scaduto }); });
  });
}
const conta = (out, k) => +(out.match(new RegExp('^(?:#|ℹ) ' + k + ' (\\d+)', 'm'))?.[1] ?? -1);
/** Test falliti davvero in un'uscita TAP: senza tempi scaduti e senza quelli saltati per un errore di preparazione. */
const fallitiVeri = (tap) => tap.split(/^(?=\s*(?:not )?ok \d)/m).filter((b) => /^\s*not ok/.test(b) && !/tempo scaduto|timeout|timed out|hookFailed|cancelledByParent|subtestsFailed/i.test(b)).length;

const git = (...a) => execFileSync('git', a, { cwd: RADICE, encoding: 'utf8', timeout: 30000 }).trim(), CONGELATI = ['app', 'server', 'functions', 'migrations'];
function congelato(quando) {
  const diff = git('diff', PRODOTTO, '--', ...CONGELATI), extra = git('ls-files', '--others', '--exclude-standard', '--', ...CONGELATI), ignorati = git('ls-files', '--others', '--ignored', '--exclude-standard', '--', ...CONGELATI);
  dillo(quando + ': git diff ' + PRODOTTO + ' ' + (diff ? 'NON vuoto:\n' + diff.slice(0, 2000) : 'vuoto') + '; file non tracciati: ' + (extra || 'nessuno') + '; ignorati da git (non usati dalla prova): ' + (ignorati.replaceAll('\n', ', ') || 'nessuno'));
  return !diff && !extra;
}

const esiti = {}, varianti = {}; let finito = false;
/** Chiude tutto; cerca anche i processi rimasti con la cartella di lavoro in una copia di questa prova. */
let chiusura; const chiudi = (cartelle) => (chiusura ??= chiudiTutto(cartelle));
async function chiudiTutto(cartelle) {
  await browser?.close().catch(() => {}); for (const pid of processi) try { process.kill(-pid, 'SIGKILL'); } catch {}
  for (const s of server) await Promise.race([s.chiudi(), pausa(2000)]);
  const rimasti = []; for (const pid of readdirSync('/proc').filter((x) => /^\d+$/.test(x) && +x !== process.pid)) try { const d = readlinkSync('/proc/' + pid + '/cwd'); if (cartelle.some((c) => d.startsWith(c))) { rimasti.push(pid + ' ' + readFileSync('/proc/' + pid + '/cmdline', 'utf8').replaceAll('\0', ' ').slice(0, 100)); process.kill(+pid, 'SIGKILL'); } } catch {}
  await pulisci(); return rimasti;
}
const DIR = []; const servito = async (commit, cambi) => { const s = await servi(commit, cambi); DIR.push(s.dir); return s; };
process.stdout.on('error', () => {}); // se chi legge l'uscita è stato chiuso, si pulisce lo stesso
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { dillo('PROVA INTERROTTA da ' + s); interrotta = true; chiudi(DIR).finally(() => process.exit(143)); });

try {
  if (Intl.DateTimeFormat().resolvedOptions().timeZone !== 'Europe/Rome') throw new Error('serve TZ=Europe/Rome');
  titolo('Punto 0: prodotto congelato' + (RIDOTTO ? ' — GIRO RIDOTTO, non vale per il verdetto' : ''));
  const prima = congelato("all'inizio"), k = await controllo();
  dillo('conto contro P-021: ' + k.casi + ' casi su 999, diversi ' + k.diversi + ', scarto massimo dell\'ora ' + k.max + ' min; gruppi di casi diversi: ' + (k.casiDiversi.join(', ') || 'nessuno') + '; righe diverse: ' + k.righe.length);
  for (const r of k.righe) dillo('  ' + r);

  browser = await lancia(); dillo('Chromium ' + browser.version() + ', Node ' + process.version);
  const prod = await servito(PRODOTTO), rif = await servito(RIFERIMENTO);

  titolo('Punti 1–4: casi impostati nella pagina');
  const G = {};
  G.base = await gira(prod.url, rif.url, [...P.TUTTI, ...P.MOD, ...P.BORDI], P.CUORE, { errori: ERRORI });
  G.ora = { err: {}, sc: nuoviScarti(), girati: 0, righe: [] };
  for (const ora of new Set(P.DST.map((x) => x.ora))) {
    const g = await gira(prod.url, rif.url, P.DST.filter((x) => x.ora === ora), [], { ora, errori: ERRORI });
    G.ora.girati += g.girati; for (const [q, l] of Object.entries(g.err)) (G.ora.err[q] ??= []).push(...l); for (const q of Object.keys(g.sc)) G.ora.sc[q] = Math.max(G.ora.sc[q], g.sc[q]);
  }
  G.aggiunti = await gira(prod.url, rif.url, P.EXTRA, P.CUOREX, { errori: ERRORI });
  G.nuovi = P.NUOVI.length ? await gira(prod.url, rif.url, P.NUOVI, P.NUOVI.filter((c) => c.y === 'fresco'), { errori: ERRORI }) : { err: {}, sc: nuoviScarti(), girati: 0, righe: [] };
  const quanti = { base: ATTESI.TUTTI + ATTESI.MOD + ATTESI.BORDI, ora: ATTESI.DST, aggiunti: ATTESI.EXTRA, nuovi: ATTESI.NUOVI };
  const NOMI = { base: 'P-021 (' + ATTESI.TUTTI + ' + ' + ATTESI.MOD + ' modificati + ' + ATTESI.BORDI + ' ai bordi)', ora: "cambio dell'ora", aggiunti: 'aggiunti dal revisore di P-021', nuovi: '36 NUOVI' + (RIDOTTO ? ' (non eseguiti nel giro ridotto)' : '') };
  for (const [n, g] of Object.entries(G)) { dillo(NOMI[n] + ': eseguiti ' + g.girati + ' di ' + quanti[n] + '; errori: ' + riass(g.err)); dettagli(g.err); if (g.girati) dillo('  scarti massimi: ' + vedi(g.sc)); }
  const cs9 = (nome, righe) => { const s = righe.map((x) => Math.abs(x.a.scarto)); if (s.length) dillo('CS9 con i grammi proposti, ' + nome + ': ' + s.length + ' casi, entro 1 h ' + s.filter((x) => x <= 60).length + ', oltre 1 h ' + s.filter((x) => x > 60).length + ', oltre 15 min ' + s.filter((x) => x > 15).length + ', scarto massimo ' + Math.max(...s).toFixed(0) + ' min'); };
  cs9('P-021', G.base.righe.filter((x) => !x.c.mod && !x.c.dose && P.TUTTI.includes(x.c))); cs9('aggiunti', G.aggiunti.righe); cs9('36 nuovi', G.nuovi.righe);
  for (const { c, a, r, fuori, oltre } of G.nuovi.righe) dillo('  nuovo ' + [c.f + '+' + c.a + ' h', c.T + '/' + (c.f ? c.Tf : '–') + ' °C', c.g + ' g', c.idr + '%', 'puntata ' + c.p, c.ini, c.y, r.proposti + ' g', 'pronto ' + r.pronta, 'scarto ' + a.scarto.toFixed(0) + ' min', 'cuore ' + r.cuoreS + ', ' + r.cuoreF].join(' | ') + (fuori ? ' | fuori campo' : '') + (oltre ? ' | oltre scala' : ''));

  // grammi non validi, ritorno alla proposta, teglia
  const vari = {}; let fatti = 0; const x = await apri(prod.url, { errori: ERRORI }), y = await apri(rif.url);
  const provaVari = async (nome, f) => { try { const e = await f(); if (e) nota(vari, nome, e); fatti++; } catch (e) { nota(vari, nome, 'non girato: ' + e.message.split('\n')[0]); } };
  const uguali = (a, b) => Object.keys(b.prodotto).filter((q) => a.prodotto[q] !== b.prodotto[q]).join(', '), fresco = { ...base, y: 'fresco' };
  for (const g of INVALIDI) await provaVari('grammi', async () => {
    const r = await caso(x.p, fresco, { scritti: g }), o = await caso(y.p, fresco); const d = uguali(r, o); if (d) nota(vari, 'prodotto', 'grammi «' + g + '»: ' + d);
    return (r.pronta || r.fascia || r.causa || !/grammi/.test(r.motivo ?? '')) && '«' + g + '»: ' + JSON.stringify([r.pronta, r.fascia, r.causa, r.motivo]);
  });
  await provaVari('ritorno', async () => {
    const c = { ...base, y: 'secco' }, r0 = await caso(x.p, c); await caso(x.p, c, { scritti: 7 }); const r1 = await caso(x.p, { ...c, g: 1200 }), r2 = await caso(x.p, c);
    return (r2.proposti !== r0.proposti || r2.pronta !== r0.pronta || n2(r1.proposti) !== atteso({ ...c, g: 1200 }).proposti) && JSON.stringify([r0.proposti, r1.proposti, r2.proposti, r0.pronta, r2.pronta]);
  });
  await provaVari('teglia', async () => {
    // stesso programma nelle due pagine, poi il clic: prima il lievito scelto era diverso
    for (const q of [x.p, y.p]) { await caso(q, fresco); await q.evaluate(() => document.querySelector('input[name="tipo"][value="teglia"]').click()); }
    const r = await caso(x.p, fresco, { soloLettura: true }), o = await caso(y.p, fresco, { soloLettura: true }), d = uguali(r, o); if (d) nota(vari, 'prodotto', 'teglia: ' + d);
    const altri = ['pronta', 'fascia', 'causa', 'motivo', 'campo', 'tarato', 'tenuta', 'cuoreS', 'cuoreF'].filter((q) => r[q]);
    return (!/non è disponibile/.test(r.teglia ?? '') || altri.length) && JSON.stringify([r.teglia, altri]);
  });
  await x.ctx.close(); await y.ctx.close();
  dillo('grammi non validi (5), ritorno alla proposta, teglia: eseguiti ' + fatti + ' di 7; errori: ' + riass(vari)); dettagli(vari);

  const senza = (...q) => Object.values(G).every((g) => q.every((z) => !g.err[z])), tutti = Object.entries(quanti).every(([n, q]) => G[n].girati === q) && senza('non-girato');
  dillo('cuore: eseguiti ' + G.base.cuori + ' di ' + ATTESI.CUORE + ' (soglia 0,5 °C), scarto massimo ' + G.base.dmax.toFixed(2) + ' °C; ' + G.aggiunti.cuori + ' di ' + ATTESI.CUOREX + ' (soglia 0,2 °C), scarto massimo ' + G.aggiunti.dmax.toFixed(2) + ' °C' + (G.nuovi.cuori == null ? '' : '; 12 programmi nuovi, controllo in più: ' + G.nuovi.cuori + ' di 12 (soglia 0,5 °C), scarto massimo ' + G.nuovi.dmax.toFixed(2) + ' °C'));
  esiti[1] = tutti && senza('proposti', 'ora', 'fascia', 'presenza', 'differenza', 'causa', 'CS9') && fatti === 7 && !vari.grammi && !vari.ritorno && !vari.teglia;
  esiti[2] = tutti && senza('volume', 'avvisi', 'cursore-rifiuta') && !vari.teglia;
  esiti[3] = G.base.cuori === ATTESI.CUORE && G.aggiunti.cuori === ATTESI.CUOREX && senza('cuore', 'cuore-non-girato');

  titolo('Punto 6: valori digitati' + (RIDOTTO ? ' (programmi di P-021)' : ''));
  const S = await girare6(prod.url, rif.url, P.DIGITATI, ERRORI);
  dillo('programmi digitati: eseguiti ' + S.girati + ' di ' + ATTESI.DIGITATI + '; posizioni del cursore: ' + S.posizioni + ' di ' + 3 * ATTESI.DIGITATI + '; errori: ' + riass(S.err)); dettagli(S.err); dillo('  scarti massimi: ' + vedi(S.sc));
  esiti[6] = S.girati === ATTESI.DIGITATI && S.posizioni === 3 * ATTESI.DIGITATI && !Object.keys(S.err).length;
  // «un errore di ora, fascia, causa, presenza o volume nel punto 6 conta come punto 1 o 2»
  const come1 = ['ora', 'fascia', 'causa', 'presenza'].filter((q) => S.err[q]), come2 = S.err.volume ? ['volume'] : [];
  if (come1.length) { esiti[1] = false; dillo('  conta come punto 1: ' + come1.join(', ')); } if (come2.length) { esiti[2] = false; dillo('  conta come punto 2: volume'); }

  titolo('Punto 4: niente rotto');
  const off = await apri(prod.url, { errori: ERRORI }); let offOk = false;
  try {
    await entro(off.p.evaluate(() => navigator.serviceWorker.ready.then(() => 1))); await off.p.reload(); await caso(off.p, { ...base, y: 'secco', p: 1 }); await off.p.reload();
    const leggi = () => off.p.evaluate(() => ['#s-grammi', '#s-pronta', '#s-fascia', '#s-volume', '#s-cuore-staglio', '#s-cuore-forno', '#s-tenuta', '#ingredienti', '#lieviti', '#programma'].map((s) => document.querySelector(s).value ?? document.querySelector(s).textContent.replace(/\s+/g, ' ').trim()));
    const a = await leggi(); await off.ctx.setOffline(true); await off.p.reload(); const inRete = await off.p.evaluate(() => navigator.onLine), b = await leggi();
    offOk = !inRete && a.every((q) => q) && JSON.stringify(a) === JSON.stringify(b);
    dillo('ricarica senza rete, testi uguali: ' + (offOk ? 'sì' : 'no ' + JSON.stringify(a)) + ' ' + JSON.stringify(b.slice(0, 7)) + '; navigator.onLine: ' + inRete);
  } catch (e) { dillo('ricarica senza rete non girata: ' + e.message.split('\n')[0]); }
  await off.ctx.close();
  const errProd = [...Object.values(G).flatMap((g) => g.err.prodotto ?? []), ...(vari.prodotto ?? []), ...(S.err.prodotto ?? [])];
  const largo = Math.max(...Object.values(G).map((g) => g.sc.largo), S.sc.largo);
  dillo('dose, ingredienti, lieviti, programma, avvisi e W diversi da ' + RIFERIMENTO + ': ' + errProd.length + (errProd.length ? ' — ' + errProd[0] : '')); dillo('larghezza massima della pagina a 360 px: ' + largo);
  const T = await copiaDi(PRODOTTO); DIR.push(T); dillo('carico della macchina prima di npm test, che misura anche la velocità: ' + loadavg().map((q) => q.toFixed(2)).join(', ')); const nt = await esegui('npm', ['test'], T, 480000);
  const ntOk = nt.stato === 0 && !nt.scaduto && conta(nt.out, 'pass') > 0 && conta(nt.out, 'fail') === 0;
  dillo('npm test sulla copia: uscita ' + nt.stato + (nt.scaduto ? ' (TEMPO SCADUTO)' : '') + ', test ' + conta(nt.out, 'tests') + ', passati ' + conta(nt.out, 'pass') + ', falliti ' + conta(nt.out, 'fail') + ', annullati ' + conta(nt.out, 'cancelled') + ', saltati ' + conta(nt.out, 'skipped'));
  if (!ntOk) dillo(nt.out.split('\n').filter((l) => /✖|not ok|Error/.test(l)).slice(0, 20).join('\n') || nt.out.slice(-1500));
  const M = await copiaDi(PRODOTTO, GUASTI); DIR.push(M); let guastiOk = true;
  for (const t of [...TEST_GUASTI, ...(RIDOTTO ? [] : ['sync', 'account'])]) {
    const o = await esegui(process.execPath, ['--test', '--test-timeout=120000', '--test-reporter=tap', 'test/' + t + '.test.mjs'], M, 300000), veri = fallitiVeri(o.out), serve = TEST_GUASTI.includes(t), ok = !o.scaduto && veri > 0;
    if (serve) guastiOk &&= ok;
    dillo('  con i tre guasti, ' + t + ': passati ' + conta(o.out, 'pass') + ', falliti ' + conta(o.out, 'fail') + ', di cui non per tempo scaduto ' + veri + (o.scaduto ? ' (TEMPO SCADUTO)' : '') + (serve ? ' → ' + (ok ? 'cade' : 'NON CADE') : ' (non richiesto dal criterio)'));
  }

  titolo('Varianti sbagliate');
  const CAMP = RIDOTTO ? [...P.TUTTI, ...P.MOD, ...P.BORDI] : [...conLieviti([...DS, ...GR.filter((_, q) => q % 5 === 0)]), ...CASI.MOD, ...CASI.BORDI];
  const scelte = Object.entries(VARIANTI).filter(([n]) => !RIDOTTO || ['frigo-ambiente', 'puntata-intera', 'causa-fissa', 'spiega-oltre-1h', 'solo-m', 'cuore-senza-puntata', 'grammi-riscritti', 'cursore-al-forno'].includes(n));
  for (const [n, v] of scelte) {
    let r;
    try {
      const s = await servito(PRODOTTO, v.cambi);
      r = v.campione === 'digitato' ? await girare6(s.url, rif.url, CASI.DIGITATI_P021) : await gira(s.url, rif.url, ...(v.campione === 'base' ? [CAMP, P.CUORE] : [P.EXTRA, P.CUOREX]));
    } catch (e) { r = { err: { ['variante non girata: ' + e.message.split('\n')[0]]: [''] } }; }
    const l = r.err[v.chiave] ?? []; varianti[n] = l.length > 0;
    dillo(n + ' (' + v.chiave + '): ' + (varianti[n] ? 'cade' : 'NON CADE') + ' — ' + v.chiave + ' ' + l.length + '; tutte le chiavi: ' + riass(r.err)); if (l.length) dillo('    ' + l[0]);
  }

  titolo('Punto 5: velocità, da sola'); await browser.close(); browser = await lancia();
  dillo('carico della macchina prima della misura (1, 5, 15 min): ' + loadavg().map((q) => q.toFixed(2)).join(', '));
  const v5 = [];
  for (const g of [1000, 10000]) {
    // orologio vero: quello fermo bloccherebbe performance.now
    const { ctx, p } = await apri(prod.url, { ora: null, errori: ERRORI }); await caso(p, { f: 72, a: 8, T: 20, Tf: 4, g, p: 1, y: 'fresco' });
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    // si parte da 21 °C: ogni ricalcolo cambia gli ingressi, quindi è completo, cuore compreso
    const ms = await entro(p.evaluate(async () => { const o = []; for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 30)); const el = document.querySelector('#tAmbiente'); el.value = String(21 - (i % 2)); const t = performance.now(); el.dispatchEvent(new Event('input', { bubbles: true })); document.body.getBoundingClientRect(); o.push(performance.now() - t); } return o; }), 60000);
    ms.sort((a, b) => a - b); const med = (ms[9] + ms[10]) / 2; v5.push(med); dillo('CPU 4 volte più lenta, 72 h di frigo, ' + g / 1000 + ' kg: ricalcoli ' + ms.length + ' di 20, mediana ' + med.toFixed(1) + ' ms, minimo ' + ms[0].toFixed(1) + ', massimo ' + ms[19].toFixed(1) + ' ms'); await ctx.close();
  }
  esiti[5] = v5.length === 2 && v5.every((q) => q > 0 && q <= 100);
  dillo('errori di pagina e di console in tutte le pagine del prodotto: ' + ERRORI.length); for (const e of [...new Set(ERRORI)].slice(0, 5)) dillo('    ' + e);
  esiti[4] = tutti && !errProd.length && !Object.values(G).some((g) => g.err.largo || g.err['cuore-non-girato']) && largo > 0 && largo <= 360 && offOk && ntOk && guastiOk && !ERRORI.length;
  titolo('Punto 0, alla fine'); esiti[0] = congelato('alla fine') && prima && k.si; finito = true;
} catch (e) { dillo('PROVA INTERROTTA: ' + e.stack); } finally {
  const rimasti = await chiudi(DIR); if (rimasti.length) dillo('processi rimasti, chiusi ora: ' + rimasti.join(' | '));
  titolo('Esiti' + (RIDOTTO ? ' del GIRO RIDOTTO: non valgono per il verdetto' : ''));
  for (let n = 0; n <= 6; n++) dillo('PUNTO ' + n + ': ' + (esiti[n] ? 'sì' : 'no'));
  const cadute = Object.values(varianti).filter(Boolean).length, volute = RIDOTTO ? 8 : 20; dillo('VARIANTI: cadono ' + cadute + ' di ' + volute);
  process.exitCode = finito && [0, 1, 2, 3, 4, 5, 6].every((n) => esiti[n]) && cadute === volute ? 0 : 1;
}
