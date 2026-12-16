// Punto 5 di P-016: scrive il .ics del caso H1, una copia guasta e gli istanti attesi (dall'esaminatore, non dalla funzione).
import { writeFile } from 'node:fs/promises';
import { calcola } from '../../app/modello.js';
import { passi, ics } from './guida.js';
const inizio = Date.parse('2026-12-15T18:07:00+01:00');
const r = calcola({ tipo: 'tonda', impasto: 1000, idratazione: 65, tAmbiente: 20, tFrigo: 4, oreFrigo: 24, oreAmbiente: 4 });
const testo = ics(passi(r.eventi, { ore: 1, pieghe: 3, intervallo: 15 }, inizio), { adesso: inizio, id: 'h1' });
const attesi = ['2026-12-15T18:07+01:00', '2026-12-15T18:22+01:00', '2026-12-15T18:37+01:00', '2026-12-15T18:52+01:00', '2026-12-15T19:07+01:00',
  '2026-12-16T18:07+01:00', '2026-12-16T21:22+01:00', '2026-12-16T22:07+01:00'].map((s) => Date.parse(s) / 1000); // H1 a mano, ESITO.md
await writeFile('h1.ics', testo);
await writeFile('h1-guasto.ics', testo.replace('\r\nDTSTAMP', '\nDTSTAMP').replace('ACTION:DISPLAY\r\n', ''));
await writeFile('h1-attesi.json', JSON.stringify(attesi));
