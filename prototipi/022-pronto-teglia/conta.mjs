// P-022: punti del criterio dalle due codifiche di frasi.json. Uso: node conta.mjs
import { readFileSync } from 'node:fs';
const righe = JSON.parse(readFileSync(new URL('frasi.json', import.meta.url)));
const con = righe.filter((r) => r.schema === 'con');
const stesso = (r, c) => r.prima[c] === r.seconda[c];
for (const r of righe) for (const c of ['segno', 'fase', 'riferimento', 'legata']) if (!stesso(r, c)) console.log(`disaccordo ${r.gruppo} (${r.schema} panetto), ${c}: ${r.prima[c]} / ${r.seconda[c]}`);
const segno = con.filter((r) => r.prima.segno !== 'solo ore' || r.seconda.segno !== 'solo ore');
const pc = (a, b) => `${a}/${b} = ${(100 * a / b).toFixed(0)}%`;
const h1 = (r, stretta) => ['prima', 'seconda'].every((k) => r[k].segno === 'doppio' && r[k].fase === 'panetto' && (!stretta || r[k].riferimento === 'formatura'));
console.log(`gruppi con panetto ${con.length}, con un segno ${segno.length}: ${segno.map((r) => r.gruppo).join(', ')}`);
for (const [nome, s] of [['stretta (decide): il testo parla del pezzo formato', true], ['larga: anche "l\'impasto" detto nell\'appretto dei panetti', false]]) {
  const h = con.filter((r) => h1(r, s)), l = h.filter((r) => r.prima.legata === 'si' && r.seconda.legata === 'si');
  const p = [con.length >= 8 && segno.length >= 5, h.length / segno.length >= 0.6, h.length / con.length >= 0.4, l.length / h.length >= 0.75];
  console.log(`\nlettura ${nome}\n  H1: ${h.map((r) => r.gruppo).join(', ')}`);
  console.log(`  1 ${p[0] ? 'sì' : 'no'} | 2 ${pc(h.length, segno.length)} ${p[1] ? 'sì' : 'no'} | 3 ${pc(h.length, con.length)} ${p[2] ? 'sì' : 'no'} | 4 ${pc(l.length, h.length)} ${p[3] ? 'sì' : 'no'}`);
  const altro = segno.filter((r) => r.prima.segno === 'non di volume').length / segno.length;
  console.log('  verdetto: ' + (!p[0] ? 'non concluso' : p.every(Boolean) ? 'confermata' : altro >= 0.6 || h.length / segno.length < 0.4 ? 'smentita' : 'parziale'));
}
