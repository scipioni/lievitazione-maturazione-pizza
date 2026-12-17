// C18 prova-guida: prodotto congelato, copie locali e varianti sbagliate (mai sul prodotto).
import { execFileSync } from 'node:child_process';
import { cp, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const COMMIT = '563908f';
export const SITO = 'https://impasto-pizza.pages.dev/';
export const RADICE = new URL('../../', import.meta.url).pathname;

/** Copia del commit congelato (tutto il repository, come la pubblicazione, che costruisce il CSS dalla radice). Restituisce la cartella app/. */
export async function copiaCongelata() {
  const dir = await mkdtemp(join(tmpdir(), 'c18-'));
  execFileSync('sh', ['-c', `git -C '${RADICE}' archive ${COMMIT} | tar -x -C '${dir}'`]);
  execFileSync('ln', ['-s', join(RADICE, 'node_modules'), join(dir, 'node_modules')]);
  execFileSync(join(RADICE, 'node_modules/.bin/tailwindcss'), ['-i', 'app/stile.src.css', '-o', 'app/stile.css', '--minify'], { cwd: dir, stdio: 'ignore' });
  return { app: join(dir, 'app') + '/', togli: () => rm(dir, { recursive: true, force: true }) };
}

/** Varianti sbagliate: [file, [[da, a], …]]; ogni ancora deve esistere una volta. */
export const VARIANTI = {
  'senza timer': ['ui.js', [['setInterval(aggiornaGuida, 15000);', '']]],
  'senza visibilitychange': ['ui.js', [["document.addEventListener('visibilitychange', guidaVisibile);", '']]],
  'senza salvataggio': ['ui.js', [['const leggiCorso = () => leggi(K_CORSO, null);', 'const leggiCorso = () => window.__corso ?? null;'],
    ['const scriviCorso = (v) => scrivi(K_CORSO, v);', 'const scriviCorso = (v) => { window.__corso = v; };']]],
  'guida.js fuori dalla lista': ['sw.js', [["'guida.js', ", '']]],
  'ora ingenua': ['guida.js', [['const istante = (inizio, ore) => inizio + Math.round(ore * 60) * MIN;',
    'const istante = (inizio, ore) => { const d = new Date(inizio); d.setMinutes(d.getMinutes() + Math.round(ore * 60)); return d.getTime(); };']]],
  "avvio dall'ora del modulo": ['ui.js', [['scriviCorso({ inizio: Date.now(), ingressi: i });', 'scriviCorso({ inizio: inizioData().getTime(), ingressi: i });']]],
  'orari nel fuso fisso Europe/Rome': ['ui.js', [["new Intl.DateTimeFormat('it-IT', { weekday: 'short', hour: '2-digit', minute: '2-digit' })",
    "new Intl.DateTimeFormat('it-IT', { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' })"]]],
  'Termina che non cancella': ['ui.js', [["  if (!confirm(\"Terminare l'impasto in corso? La guida si ferma.\")) return;\n  togliCorso();",
    "  if (!confirm(\"Terminare l'impasto in corso? La guida si ferma.\")) return;"]]],
  'larghezza fissa 400 px': ['index.html', [['<section id="guida" class="', '<section id="guida" style="width:400px" class="']]],
  'senza ACTION:DISPLAY': ['guida.js', [["'BEGIN:VALARM', 'ACTION:DISPLAY', ", "'BEGIN:VALARM', "]]],
  'richiede anche senza spunta': ['ui.js', [["if ($('#g-schermo').checked && leggiCorso()", 'if (leggiCorso()']]],
};

/** Copia congelata con una variante applicata. */
export async function copiaVariante(nome) {
  const c = await copiaCongelata();
  const [f, sost] = VARIANTI[nome];
  let t = await readFile(join(c.app, f), 'utf8');
  for (const [da, a] of sost) {
    if (t.split(da).length !== 2) throw new Error(`variante «${nome}»: ancora non unica in ${f}: ${da}`);
    t = t.replace(da, () => a);
  }
  await writeFile(join(c.app, f), t);
  return c;
}

/** Errore etichettato con la sotto-verifica del criterio. */
export const verifica = (sub, cond, dettaglio = '') => { if (!cond) throw new Error(`[${sub}] ${dettaglio}`); };
export const uguale = (sub, vis, att, cosa) => verifica(sub, JSON.stringify(vis) === JSON.stringify(att), `${cosa}: ${JSON.stringify(vis)} invece di ${JSON.stringify(att)}`);
