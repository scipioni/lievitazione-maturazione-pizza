// Griglia del punto 1 del criterio di C16 (openspec/changes/puntata-modello/design.md):
// senza puntata calcola() deve dare lo stesso risultato del codice com'era (f77aa08).
// Il file di riferimento si è generato una volta, prima del codice di C16, con:
//   git worktree add <cartella> f77aa08
//   node test/dati/griglia-c16.mjs <cartella>/app/modello.js > test/dati/calcola-f77aa08.json.gz
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

export function griglia() {
  const out = [];
  for (const tipo of ['tonda', 'teglia']) for (const idratazione of [55, 65, 80]) for (const oreFrigo of [0, 6, 24, 48])
    for (const oreAmbiente of [2, 6, 12]) for (const tAmbiente of [16, 18, 22, 28]) for (const tFrigo of [2, 4, 8])
      for (const w of [{}, { w1: 240, w2: 400 }])
        out.push({ tipo, impasto: 1000, idratazione, tAmbiente, oreFrigo, tFrigo, oreAmbiente, ...w });
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { calcola } = await import(pathToFileURL(process.argv[2]).href);
  process.stdout.write(gzipSync(JSON.stringify(griglia().map((i) => calcola(i)))));
}
