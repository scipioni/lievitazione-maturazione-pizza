// C21 prova-simulatore: copie del repository a un commit, in cartelle temporanee. Mai modifiche al prodotto.
import { mkdtemp, readFile, writeFile, symlink, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const RADICE = new URL('../..', import.meta.url).pathname;
export const PRODOTTO = 'cef87ca';     // versione 14, congelata
export const RIFERIMENTO = 'f3369fd';  // versione 13, senza simulatore
const cartelle = [];

/** Sostituzione di testo: l'ancora deve trovarsi una volta sola. */
export async function cambia(file, da, a) {
  const t = await readFile(file, 'utf8'), n = t.split(da).length - 1;
  if (n !== 1) throw new Error(`ancora trovata ${n} volte in ${file}: ${da}`);
  await writeFile(file, t.replace(da, () => a));
}

/** Copia intera del commit, con node_modules collegato e CSS generato; cambi = [[file relativo alla radice, da, a], …]. */
export async function copia(commit = PRODOTTO, cambi = []) {
  const dir = await mkdtemp(join(tmpdir(), 'c21-'));
  cartelle.push(dir);
  const tar = execFileSync('git', ['archive', '--format=tar', commit], { cwd: RADICE, maxBuffer: 1 << 29 });
  execFileSync('tar', ['-x', '-C', dir], { input: tar });
  for (const [f, da, a] of cambi) await cambia(join(dir, f), da, a);
  await symlink(join(RADICE, 'node_modules'), join(dir, 'node_modules'));
  execFileSync(join(RADICE, 'node_modules/.bin/tailwindcss'), ['-i', join(dir, 'app/stile.src.css'), '-o', join(dir, 'app/stile.css'), '--minify'], { cwd: dir, stdio: 'pipe', timeout: 60000 });
  return dir;
}

export async function pulisci() {
  for (const d of cartelle.splice(0)) await rm(d, { recursive: true, force: true });
}
