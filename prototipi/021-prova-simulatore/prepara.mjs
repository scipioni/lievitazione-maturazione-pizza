// Copia app/ in una cartella e vi aggiunge il simulatore: due moduli, una sezione, un evento in ui.js, il service worker.
// Le varianti sbagliate sono sostituzioni sulla copia; ogni ancora mancante è un errore.
import { cp, readFile, writeFile, symlink, unlink } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const qui = new URL('.', import.meta.url).pathname, radice = join(qui, '../..');
const SIM = 'simulatore.js', PAG = 'simulatore-pagina.js';
export const VARIANTI = {
  'frigo-ambiente': [[SIM, 'a: oreFrigo, T: tFrigo', 'a: oreFrigo, T: tAmbiente']],
  'senza-puntata': [[SIM, 'const p = puntata?.ore ?? 0;', 'const p = 0;']],
  'causa-fissa': [[SIM, "(proposto ? 'arrotondamento' : 'lievito cambiato')", "'arrotondamento'"]],
  'spiega-oltre-1h': [[SIM, 'SOGLIA_MIN = 15', 'SOGLIA_MIN = 60']],
  'solo-m': [[SIM, 'Q.flatMap((q) =>', '[1].flatMap((q) =>']],
  'solo-q': [[SIM, 'M.map((m) =>', '[1.189].map((m) =>']],
  'da-uscita': [[SIM, 'const teq = teqA(s.tr, ore);', 'const u = s.tr[1]?.a ?? 0, teq = teqA(s.tr, ore) - teqA(s.tr, Math.min(u, ore));']],
  'senza-tetto': [[PAG, "v.min > 2 ? 'più del doppio' : v.max > 2 ?", "false ? '' : false ?"]],
  'cuore-media': [[SIM, 'cuore: () => t[0]', 'cuore: media']],
  'h-scambiati': [[SIM, 'for (const hf of [4.5, 8.5]) for (const ha of [6, 12])', 'for (const hf of [6, 12]) for (const ha of [4.5, 8.5])']],
  'senza-staglio': [[SIM, 'const b = cilindro(Math.min(0.25, kg), 0.04, m.media());', 'const b = m;']],
  // errori trovati dal revisore, che i casi del criterio non vedono
  'da-mezzanotte': [[PAG, 'new Date(ultimo.inizio.getTime()', 'new Date(new Date(ultimo.inizio).setHours(0, 0, 0, 0)']],
  'idratazione-65': [[SIM, '/ r.grammi.farina) * 100', '/ (i.impasto / (1 + (67.8 + r.percentuali.lievito) / 100))) * 100']],
  'puntata-intera': [[SIM, 'const p = puntata?.ore ?? 0;', 'const p = Math.floor(puntata?.ore ?? 0);']],
  'cuore-senza-puntata': [[SIM, 'kg = i.impasto / 1000, p = i.puntata?.ore ?? 0;', 'kg = i.impasto / 1000, p = 0;']],
  'panielli-dal-cuore': [[SIM, '0.04, m.media())', '0.04, m.cuore())']],
  'cuore-frigo-4': [[SIM, 'm.fase(i.tFrigo, hf', 'm.fase(4, hf']],
  // il t_eq segue il cuore della massa (h bassi): passi di 6 min, poi temperatura ambiente
  'teq-cuore': [[SIM, 'const pronta = oraDi(tr, teq2)', 'const pronta = oraCuore(i, tr, teq2)'],
    [SIM, '/** Fascia del volume', `function oraCuore(i, tr, teq2) {
  const kg = i.impasto / 1000, m = cilindro(kg, Math.cbrt(kg / RHO / Math.PI), T0);
  let e = 0;
  for (let n = 0; n < 4000; n++) { const x = tr.find((y) => n / 10 < y.a - 1e-9); m.fase(x.T, x.T < 15 ? 4.5 : 6, 0.1); e += velocita(m.cuore()) / 10; if (e >= teq2) return n / 10; }
  return 400;
}
/** Fascia del volume`]],
};
export const GUASTI = [['modello.js', 'export const K = 1.189', 'export const K = 1.6'],
  ['ricette.js', 'export const TETTO = 30 * 1024', 'export const TETTO = 10'], ['guida.js', 'export function conto(ms) {', 'export function conto(ms) { ms += 3600000;']];
async function cambia(f, da, a) {
  const t = await readFile(f, 'utf8');
  if (t.split(da).length !== 2) throw new Error('ancora non trovata una volta sola in ' + f + ': ' + da);
  await writeFile(f, t.replace(da, () => a));
}
const riga = 'mt-3 text-sm text-stone-600', titolo = 'text-xs font-medium text-stone-500';
const SEZIONE = `<section id="simulatore" class="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-farina-200" aria-labelledby="t-sim">
      <h2 id="t-sim" class="text-sm font-semibold uppercase tracking-wide text-stone-500">Simulatore dell'impasto</h2>
      <p id="s-teglia" class="hidden ${riga}">Il simulatore non è disponibile per la teglia.</p>
      <div id="s-corpo" class="hidden">
        <label class="mt-3 block ${titolo}">Grammi di <span id="s-lievito"></span> che pesi
          <input id="s-grammi" type="text" inputmode="decimal" autocomplete="off" class="mt-1 block h-12 w-full rounded-xl border border-farina-200 px-3 text-lg font-semibold text-stone-900"></label>
        <p id="s-motivo" class="hidden mt-3 text-sm font-medium text-pomodoro-700" role="alert"></p>
        <div id="s-ore">
          <p class="mt-3 text-sm text-stone-600">Impasto pronto alle <strong id="s-pronta" class="text-xl tabular-nums text-stone-900"></strong> <span id="s-fascia" class="block tabular-nums"></span></p>
          <p id="s-causa" class="hidden mt-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200"></p>
          <label class="mt-3 block ${titolo}">Volume alle <span id="s-ora-testo" class="tabular-nums"></span>
            <input id="s-ora" type="range" min="0" step="1" class="block h-11 w-full accent-pomodoro-500"></label>
          <p class="text-lg font-bold tabular-nums text-stone-900" id="s-volume"></p>
        </div>
        <p id="s-campo" class="hidden ${riga}">Fuori dal campo del modello (lievito 0,03–0,4%, ambiente 18–26 °C): valori ancora meno sicuri.</p>
        <p class="${riga}">Cuore dell'impasto, stima: allo staglio <span id="s-cuore-staglio" class="tabular-nums"></span>, al forno <span id="s-cuore-forno" class="tabular-nums"></span>. Non cambia l'ora.</p>
        <p id="s-tenuta" class="${riga}"></p>
        <p id="s-tarato" class="mt-3 text-xs text-stone-500">Simulazione indicativa, non tarata su impasti reali: guarda l'impasto, non solo l'ora.</p>
      </div>
    </section>`;
export async function prepara(dest, variante) {
  await cp(join(radice, 'app'), dest, { recursive: true });
  for (const f of [SIM, PAG]) await cp(join(qui, f), join(dest, f));
  const html = join(dest, 'index.html'), ui = join(dest, 'ui.js'), sw = join(dest, 'sw.js');
  const ancora = '<section class="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-farina-200" aria-labelledby="t-pref">';
  await cambia(html, ancora, SEZIONE + '\n    ' + ancora);
  // prima di ui.js: il primo ricalcolo parte al suo caricamento
  await cambia(html, '<script type="module" src="ui.js"></script>', '<script type="module" src="simulatore-pagina.js"></script>\n  <script type="module" src="ui.js"></script>');
  await cambia(ui, "motivoAvvio('Per avviare la guida: ' + e.message);", "motivoAvvio('Per avviare la guida: ' + e.message);\n    document.dispatchEvent(new CustomEvent('impasto:calcolo', { detail: { errore: e.message } }));");
  await cambia(ui, "$('#risultati').classList.remove('hidden');", "$('#risultati').classList.remove('hidden');\n  document.dispatchEvent(new CustomEvent('impasto:calcolo', { detail: { i, r, inizio: inizioData() } }));");
  await cambia(ui, 'const VERSIONE = { n: 12,', 'const VERSIONE = { n: 13,');
  await cambia(sw, "'impasto-v12'", "'impasto-v13'");
  await cambia(sw, "'sincronia.js',", "'sincronia.js', 'simulatore.js', 'simulatore-pagina.js',");
  if (variante) for (const [f, da, a] of VARIANTI[variante]) await cambia(join(dest, f), da, a);
  // il CSS va ricreato dentro la copia: @source "./" guarda la sua cartella
  if (variante) return;
  await symlink(join(radice, 'node_modules'), join(dest, 'node_modules')); // solo per risolvere tailwindcss
  execFileSync(join(radice, 'node_modules/.bin/tailwindcss'), ['-i', join(dest, 'stile.src.css'), '-o', join(dest, 'stile.css'), '--minify'], { cwd: radice, stdio: 'pipe' });
  await unlink(join(dest, 'node_modules'));
}
export { cambia };
