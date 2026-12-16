// Copia app/ in una cartella e vi aggiunge la guida (P-016): un modulo, una sezione, il service worker con i file nuovi.
import { cp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const qui = new URL('.', import.meta.url).pathname;
export async function prepara(dest) {
  await cp(join(qui, '../../app'), dest, { recursive: true });
  // testi.mjs diventa testi.js: il server statico del progetto dà il tipo JavaScript solo ai .js
  await cp(join(qui, 'testi.mjs'), join(dest, 'testi.js'));
  await writeFile(join(dest, 'guida.js'), (await readFile(join(qui, 'guida.js'), 'utf8')).replace("'./testi.mjs'", "'./testi.js'"));
  await cp(join(qui, 'guida-pagina.js'), join(dest, 'guida-pagina.js'));
  const bottone = 'min-h-11 rounded-xl px-4 font-semibold';
  const sezione = `
    <section id="guida" class="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-farina-200" aria-labelledby="t-guida">
      <h2 id="t-guida" class="text-lg font-bold text-stone-900">Guida passo per passo</h2>
      <div class="mt-3 grid grid-cols-3 gap-2 text-sm">
        <label>Puntata<select id="g-puntata" class="block h-11 w-full rounded-xl border border-farina-200"><option value="0">no</option><option value="0.5">30 min</option><option value="1">1 h</option><option value="1.5">1 h 30</option><option value="2">2 h</option></select></label>
        <label>Pieghe<input id="g-pieghe" type="number" min="0" max="6" value="3" class="block h-11 w-full rounded-xl border border-farina-200"></label>
        <label>Ogni<select id="g-intervallo" class="block h-11 w-full rounded-xl border border-farina-200"><option value="15">15 min</option><option value="20">20 min</option><option value="30">30 min</option></select></label>
      </div>
      <button id="g-avvia" type="button" class="mt-3 w-full bg-pomodoro-500 text-white ${bottone}">Avvia l'impasto adesso</button>
      <p id="g-errore" class="text-sm text-pomodoro-700"></p>
      <div id="g-vista" class="mt-3"></div>
      <div class="mt-3 flex flex-wrap gap-2">
        <button id="g-calendario" type="button" class="bg-farina-100 ${bottone}">Aggiungi al calendario</button>
        <label class="flex min-h-11 items-center gap-2"><input id="g-schermo" type="checkbox" class="size-5"> Schermo acceso</label>
        <button id="g-termina" type="button" class="bg-farina-100 ${bottone}">Termina</button>
      </div>
    </section>`;
  const indice = join(dest, 'index.html');
  let html = await readFile(indice, 'utf8');
  const ancora = '<section class="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-farina-200" aria-labelledby="t-pref">';
  if (!html.includes(ancora)) throw new Error('ancora della sezione non trovata');
  html = html.replace(ancora, sezione + '\n    ' + ancora).replace('<script type="module" src="ui.js"></script>', '<script type="module" src="ui.js"></script>\n  <script type="module" src="guida-pagina.js"></script>');
  await writeFile(indice, html);
  const swp = join(dest, 'sw.js');
  let sw = await readFile(swp, 'utf8');
  sw = sw.replace("'impasto-v9'", "'impasto-v10'").replace("'sincronia.js',", "'sincronia.js', 'guida.js', 'testi.js', 'guida-pagina.js',");
  if (!sw.includes('guida-pagina.js')) throw new Error('lista FILE del service worker non aggiornata');
  await writeFile(swp, sw);
}
