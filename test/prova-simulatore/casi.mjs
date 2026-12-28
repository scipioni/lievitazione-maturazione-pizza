// C21 prova-simulatore: programmi di prova. La parte di P-021 è copiata da prototipi/021-prova-simulatore/prova.mjs (il punto 0 la confronta).
// f, a = ore di frigo e di ambiente; T, Tf = °C; g = impasto; idr = idratazione (65); p = ore di puntata; ini = ora d'impasto (00:00); y = lievito
export const LIEV = ['fresco', 'secco', 'istantaneo'];

// --- casi di P-021 ---
export const DS = [[18,6,0],[20,6,0],[26,6,0],[20,8,0],[22,8,0],[26,8,0],[20,12,0],[22,12,0],[18,24,0],[20,24,0],[22,24,0],[26,24,0],
  [18,6,18],[20,6,18],[22,6,18],[18,8,40],[20,8,40],[22,8,40],[18,8,64],[20,8,64],[22,8,64]]
  .map(([T, a, f]) => ({ f, a, T, Tf: 4, g: 1000, p: 0 }));
export const GR = [];
for (const f of [0, 12, 24, 48, 72]) for (const a of [4, 8]) for (const T of [18, 22, 26]) for (const g of [250, 500, 1000, 3000])
  for (const p of f ? [0, 1, 3] : [0]) GR.push({ f, a, T, Tf: 4, g, p });
export const conLieviti = (l) => l.flatMap((c) => LIEV.map((y) => ({ ...c, y })));
export const TUTTI = conLieviti([...DS, ...GR]);
export const TRE = [{ f: 24, a: 4, T: 20, Tf: 4, g: 1000, p: 0 }, { f: 0, a: 8, T: 22, Tf: 4, g: 1000, p: 0 }, { f: 48, a: 8, T: 20, Tf: 4, g: 500, p: 1 }];
export const MOD = conLieviti(TRE.flatMap((c) => ['meta', 'doppio', 'piu', 'ritorno'].map((mod) => ({ ...c, mod }))));
export const base = { f: 24, a: 4, T: 20, Tf: 4, g: 1000, p: 0 };
export const BORDI = conLieviti([...[17, 18, 26, 27].map((T) => ({ ...base, T })), ...[2, 8].map((Tf) => ({ ...base, Tf })),
  ...[0.0299, 0.0301, 0.3999, 0.4001].map((dose) => ({ ...base, dose })), { ...base, f: 72, a: 20 }]);
export const CUORE = [250, 1000, 3000, 10000].flatMap((g, k) => [{ f: 0, a: 4 + 4 * (k % 2), p: 0 }, { f: 24, a: 4, p: 1 }, { f: 72, a: 8, p: k % 2 }].map((c) => ({ ...c, T: k % 2 ? 26 : 20, Tf: 4, g, y: 'fresco' })));

// Aggiunti dopo la verifica indipendente: altre ore d'impasto, idratazioni, puntate a mezz'ora, frigo a 2 e 8 °C
export const EXTRA = conLieviti([[55, 0.5, 2, '18:37'], [72, 1.5, 8, '18:37'], [80, 2.5, 4, '07:05'], [72, 0, 4, '23:50'], [60, 3, 6, '12:00']]
  .flatMap(([idr, p, Tf, ini]) => [733, 1000].map((g) => ({ f: 24, a: 5, T: 21.5, Tf, g, p, idr, ini }))));
export const CUOREX = [{ f: 6, a: 4, p: 2.5, Tf: 2 }, { f: 24, a: 4, p: 0, Tf: 8 }, { f: 4, a: 1, p: 0, Tf: 4 }, { f: 12, a: 3, p: 1.5, Tf: 8 }, { f: 4, a: 3, p: 3, Tf: 4 }]
  .flatMap((c) => [100, 1000, 10000].map((g) => ({ ...c, g, T: 22, y: 'fresco', soglia: 0.2 })));

// Cambio dell'ora (in P-021 dentro la prova): [adesso, minuti di orologio dalla mezzanotte al forno, frigo e ambiente in ore reali]
export const DST = [['2027-03-27T10:00:00', 80 * 60, 71, 8], ['2026-10-24T10:00:00', 79 * 60, 72, 8]]
  .flatMap(([ora, muro, f, a]) => conLieviti([{ f, a, T: 20, Tf: 4, g: 1000, p: 0 }]).map((c) => ({ ora, muro, c })));
export const INVALIDI = ['', '0', '0,00', '-5', 'abc'];

// --- i 12 programmi nuovi del design: puntata con 0 serie e 20 min; senza frigo Tf non conta e resta 4 ---
export const NUOVI12 = [
  [7, 2.5, 22, 6, 460, 59, 0, '05:40'], [10.5, 4, 19, 4.5, 1270, 64, 0.5, '20:50'], [18, 7.5, 25, 3, 830, 69, 1, '10:25'],
  [28, 4.5, 20.5, 5, 690, 74, 1.5, '08:35'], [34, 6, 23, 2.5, 2250, 61, 2, '17:15'], [44, 9.5, 18.5, 7, 340, 73, 0, '14:05'],
  [56, 3.5, 24, 4, 1620, 67, 3, '23:10'], [64, 8.5, 21.5, 3.5, 570, 77, 2.5, '09:45'], [0, 6.5, 25.5, 4, 910, 63, 0, '16:20'],
  [0, 11, 19.5, 4, 1540, 56, 0, '06:55'], [0, 20, 22.5, 4, 290, 68, 0, '21:35'], [68, 5.5, 20, 5.5, 3450, 60, 0.5, '13:30'],
].map(([f, a, T, Tf, g, idr, p, ini]) => ({ f, a, T, Tf, g, idr, p, ini }));
export const NUOVI = conLieviti(NUOVI12);
/** Punto 6: i 12 con il fresco e 3 modifiche dei grammi (programmi 1, 5 e 9: metà, doppio, +0,1 g). */
export const DIGITATI = [...NUOVI12.map((c) => ({ ...c, y: 'fresco' })),
  ...[[0, 'meta'], [4, 'doppio'], [8, 'piu']].map(([k, mod]) => ({ ...NUOVI12[k], y: 'fresco', mod }))];
/** Gli stessi gesti su programmi di P-021: per il giro ridotto e per le varianti del punto 6. */
export const DIGITATI_P021 = [{ ...base, y: 'fresco' }, EXTRA.find((c) => c.p === 1.5 && c.g === 733 && c.y === 'fresco'), { ...TRE[1], y: 'fresco', mod: 'doppio' }];
