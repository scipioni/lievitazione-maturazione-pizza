// C18 prova-guida: comando unico (run.sh). Punti 0–4 del criterio sul sito pubblicato, sulla copia intatta e sulle varianti.
process.env.TZ = 'Europe/Rome';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { avvia } from '../server.mjs';
import { COMMIT, SITO, RADICE, copiaCongelata, copiaVariante } from './comune.mjs';
import { punto1 } from './banco.mjs';
import { prova } from './pagina.mjs';
import { punto4 } from './wakelock.mjs';
import { T, FARE, MANO } from './attesi.mjs';

const log = (titolo, x) => console.log('== ' + titolo + '\n' + (typeof x === 'string' ? x : JSON.stringify(x, null, 1)));
const tmp = await mkdtemp(join(tmpdir(), 'c18r-'));
const esito = {};

// --- punto 0: stessi byte ---
async function stessiByte(quando) {
  const c = await copiaCongelata();
  try {
    const sw = await readFile(join(c.app, 'sw.js'), 'utf8');
    const lista = [...sw.match(/const FILE = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    const diversi = [];
    for (const f of [...lista, 'sw.js']) {
      const r = await fetch(new URL(f, SITO), { cache: 'no-store' });
      const sito = Buffer.from(await r.arrayBuffer());
      const locale = await readFile(join(c.app, f === './' ? 'index.html' : f));
      if (r.status !== 200 || !sito.equals(locale)) diversi.push(`${f} (HTTP ${r.status}, ${sito.length} contro ${locale.length} byte)`);
    }
    const porcelain = execFileSync('git', ['-C', RADICE, 'status', '--porcelain', '--', 'app', 'server', 'functions', 'migrations']).toString();
    const testa = execFileSync('git', ['-C', RADICE, 'rev-parse', '--short', 'origin/main']).toString().trim();
    let deploy = null;
    try { deploy = execFileSync('sh', ['-c', 'cd "$0" && timeout 60 npx wrangler pages deployment list --project-name impasto-pizza --environment production 2>/dev/null | grep -m1 -oE "[0-9a-f]{8}-[0-9a-f-]{27}"', RADICE]).toString().trim(); } catch { /* senza wrangler */ }
    return { quando, file: lista.length + 1, diversi, porcelain: porcelain || '(vuoto)', origin_main: testa, deploy, ok: diversi.length === 0 && porcelain === '' };
  } finally { await c.togli(); }
}

/** Un fallimento di rete si ripete una volta (regola del criterio). */
const DI_RETE = /net::ERR_|HTTP 5\d\d| 5\d\d \(/;
async function provaSito(url) {
  const prima = await prova(url);
  const rete = Object.entries(prima.esiti).filter(([, v]) => v !== true && DI_RETE.test(v)).map(([k]) => k);
  if (!rete.length) return { ...prima, ripetuti: [] };
  const seconda = await prova(url, rete);
  return { esiti: { ...prima.esiti, ...seconda.esiti }, ics: prima.ics ?? seconda.ics, ripetuti: rete, primo_tentativo: prima.esiti,
    non_concluso: Object.values(seconda.esiti).some((v) => v !== true && DI_RETE.test(v)) };
}

// --- punto 3: .ics ---
const ATT_ICS = { dtstart: MANO.H1[2].map(([s]) => new Date(T(s)).toISOString().replace('.000Z', 'Z')), summary: MANO.H1[2].map(([, c]) => c.map((x) => FARE[x]).join(' ')) };
await writeFile(join(tmp, 'attesi.json'), JSON.stringify(ATT_ICS));
async function controllaIcs(testo, nome) {
  const f = join(tmp, nome);
  await writeFile(f, testo);
  return JSON.parse(execFileSync('uv', ['run', '-q', join(RADICE, 'test/prova-guida/controlla_ics.py'), f, join(tmp, 'attesi.json')]).toString());
}

try {
  esito.p0_inizio = await stessiByte('inizio'); log('punto 0, inizio', esito.p0_inizio);
  esito.p1 = await punto1(); log('punto 1 (banco di P-016)', esito.p1);

  esito.p2_sito = await provaSito(SITO);
  log('punti 2 sul sito ' + SITO, { esiti: esito.p2_sito.esiti, ripetuti: esito.p2_sito.ripetuti, primo_tentativo: esito.p2_sito.primo_tentativo });
  const icsSito = esito.p2_sito.ics;
  esito.p3_sito = icsSito ? { nome: icsSito.nome, ...(await controllaIcs(icsSito.testo, 'sito.ics')) } : { ok: false, difetti: ['nessun file scaricato'] };
  esito.p3_guasto = await controllaIcs(await readFile(join(RADICE, 'prototipi/016-fasi-guida/h1-guasto.ics')), 'guasto.ics');
  log('punto 3: .ics del sito e file guasto di P-016', { sito: esito.p3_sito, guasto: esito.p3_guasto });

  esito.p4_sito = await punto4(SITO); log('punto 4 sul sito', esito.p4_sito);

  // --- copia locale intatta ---
  {
    const c = await copiaCongelata(); const s = await avvia(c.app);
    try {
      const r = await prova(s.url);
      esito.intatta = { esiti: r.esiti, ics: r.ics ? (await controllaIcs(r.ics.testo, 'intatta.ics')).ok : false, wakelock: (await punto4(s.url)).ok };
    } finally { await s.chiudi(); await c.togli(); }
    log('copia locale intatta (deve passare tutto)', esito.intatta);
  }

  // --- varianti ---
  const PAGINA = [
    ['senza timer', ['a', 'b'], ['d']], ['senza visibilitychange', ['d'], []], ['senza salvataggio', ['e'], []],
    ['guida.js fuori dalla lista', ['e-cache'], []], ['ora ingenua', ['c'], []], ["avvio dall'ora del modulo", ['f'], []],
    ['orari nel fuso fisso Europe/Rome', ['g'], []], ['Termina che non cancella', ['h'], []], ['larghezza fissa 400 px', ['i'], []],
  ];
  esito.varianti = {};
  for (const [nome, fall, pass] of PAGINA) {
    const c = await copiaVariante(nome); const s = await avvia(c.app);
    try {
      const scen = [...new Set([...fall, ...pass].map((x) => x.split('-')[0]))];
      const r = await prova(s.url, scen);
      const ok = fall.every((x) => typeof r.esiti[x.split('-')[0]] === 'string' && r.esiti[x.split('-')[0]].startsWith('[2' + x + ']'))
        && pass.every((x) => r.esiti[x] === true);
      esito.varianti[nome] = { esiti: r.esiti, deve_fallire: fall, deve_passare: pass, come_atteso: ok };
    } finally { await s.chiudi(); await c.togli(); }
  }
  for (const [nome, sub] of [['senza visibilitychange', '4-ritorno'], ['richiede anche senza spunta', '4-ciclo']]) {
    const c = await copiaVariante(nome); const s = await avvia(c.app);
    try { const r = await punto4(s.url); esito.varianti[nome + ' (punto 4)'] = { esito: r.ok, deve_fallire: sub, come_atteso: typeof r.ok === 'string' && r.ok.startsWith('[' + sub + ']') }; }
    finally { await s.chiudi(); await c.togli(); }
  }
  {
    const c = await copiaVariante('senza ACTION:DISPLAY'); const s = await avvia(c.app);
    try { const r = await prova(s.url, ['a']); const k = r.ics ? await controllaIcs(r.ics.testo, 'variante.ics') : { ok: 'nessun file' };
      esito.varianti['senza ACTION:DISPLAY (punto 3)'] = { esito: k, come_atteso: k.ok === false && k.difetti.some((d) => /ACTION/.test(d)) }; }
    finally { await s.chiudi(); await c.togli(); }
  }
  log('varianti sbagliate (ciascuna deve fallire nella sua sotto-verifica)', esito.varianti);

  esito.p0_fine = await stessiByte('fine'); log('punto 0, fine', esito.p0_fine);
} finally { await rm(tmp, { recursive: true, force: true }); }

const tutti = (o) => Object.values(o).every((v) => v === true);
const punti = {
  0: esito.p0_inizio?.ok && esito.p0_fine?.ok,
  1: esito.p1?.ok,
  2: esito.p2_sito && tutti(esito.p2_sito.esiti) && tutti(esito.intatta.esiti) && Object.entries(esito.varianti).filter(([k]) => !/punto/.test(k)).every(([, v]) => v.come_atteso),
  3: esito.p3_sito?.ok === true && esito.p3_sito?.nome === 'impasto.ics' && esito.p3_guasto?.ok === false && esito.intatta.ics === true && esito.varianti['senza ACTION:DISPLAY (punto 3)']?.come_atteso,
  4: esito.p4_sito?.ok === true && esito.intatta.wakelock === true && esito.varianti['senza visibilitychange (punto 4)']?.come_atteso && esito.varianti['richiede anche senza spunta (punto 4)']?.come_atteso,
};
log('sintesi dei punti 0–4', { punti, non_concluso: !!esito.p2_sito?.non_concluso });
