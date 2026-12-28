// C21 prova-simulatore: varianti sbagliate del prodotto (cef87ca) e guasti, come sostituzioni [file, da, a] per copia() e cambia() di copie.mjs.
// chiave = l'errore che deve comparire; campione = i casi su cui P-021 provava la variante; «digitato» = i gesti del punto 6.
export const VARIANTI = {
  'frigo-ambiente': { chiave: 'ora', campione: 'base', cambi: [
    ['app/simulatore.js', '[oreFrigo, tFrigo], [Infinity',
      '[oreFrigo, tAmbiente], [Infinity'],
  ] },
  'senza-puntata': { chiave: 'ora', campione: 'base', cambi: [
    ['app/simulatore.js', 'const p = puntata?.ore ?? 0;',
      'const p = 0;'],
  ] },
  'puntata-intera': { chiave: 'ora', campione: 'aggiunti', cambi: [
    ['app/simulatore.js', 'const p = puntata?.ore ?? 0;',
      'const p = Math.floor(puntata?.ore ?? 0);'],
  ] },
  'idratazione-65': { chiave: 'ora', campione: 'aggiunti', cambi: [
    ['app/simulatore.js', '/ r.grammi.farina;',
      '/ (i.impasto / (1 + (67.8 + r.percentuali.lievito) / 100));'],
  ] },
  'da-mezzanotte': { chiave: 'ora', campione: 'aggiunti', cambi: [
    ['app/ui.js', "$('#s-pronta').innerHTML = orario(s.pronta / 60);",
      "const mz = inizioData().getHours() + inizioData().getMinutes() / 60; $('#s-pronta').innerHTML = orario(s.pronta / 60 - mz);"],
  ] },
  'teq-cuore': { chiave: 'ora', campione: 'base', cambi: [
    ['app/simulatore.js', 'const pronta = minuti(teq2),',
      'const pronta = oraCuore(i, f, teq2),'],
    ['app/simulatore.js', '/** Volume a un',
      'function oraCuore(i, f, teq2) {\n  const kg = i.impasto / 1000, m = cilindro(kg, Math.cbrt(kg / DENSITA / Math.PI), T_IMPASTO); let e = 0;\n  for (let n = 0; n < 4000; n++) { const T = f.find(([a]) => n / 10 < a - 1e-9)[1]; m.passa(0.1, T, T < 15 ? 4.5 : 6); e += velocita(m.cuore()) / 10; if (e >= teq2) return Math.round(n * 6); }\n  return 24000;\n}\n/** Volume a un'],
  ] },
  'causa-fissa': { chiave: 'causa', campione: 'base', cambi: [
    ['app/simulatore.js', "grammi === grammiDaPesare(r.grammi[lievito]) ? 'arrotondamento' : 'grammi'",
      "'arrotondamento'"],
  ] },
  'spiega-oltre-1h': { chiave: 'presenza', campione: 'base', cambi: [
    ['app/simulatore.js', 'SCARTO_MIN = 15',
      'SCARTO_MIN = 60'],
  ] },
  'solo-m': { chiave: 'volume', campione: 'base', cambi: [
    ['app/simulatore.js', 'const v = FASCIA_TEQ.flatMap',
      'const v = [1].flatMap'],
  ] },
  'solo-q': { chiave: 'volume', campione: 'base', cambi: [
    ['app/simulatore.js', 'ESPONENTI.map((m)',
      '[1.189].map((m)'],
  ] },
  'da-uscita': { chiave: 'volume', campione: 'base', cambi: [
    ['app/simulatore.js', 'const x = teqDopo(s.fasi, minuti / 60) / s.teq2;',
      'const u = s.fasi.length > 1 ? s.fasi[1][0] : 0, x = (teqDopo(s.fasi, minuti / 60) - teqDopo(s.fasi, Math.min(u, minuti / 60))) / s.teq2;'],
  ] },
  'senza-tetto': { chiave: 'volume', campione: 'base', cambi: [
    ['app/ui.js', "v.min > 2 ? 'più del doppio' : 'da ' + x(v.min) + ' a ' + (v.max > 2 ? 'più del doppio' : x(v.max))",
      "'da ' + x(v.min) + ' a ' + x(v.max)"],
  ] },
  'cuore-media': { chiave: 'cuore', campione: 'base', cambi: [
    ['app/simulatore.js', 'cuore: () => T[0],',
      'cuore() { return this.media(); },'],
  ] },
  'h-scambiati': { chiave: 'cuore', campione: 'base', cambi: [
    ['app/simulatore.js', 'H_FRIGO = [4.5, 8.5], H_ARIA = [6, 12]',
      'H_FRIGO = [6, 12], H_ARIA = [4.5, 8.5]'],
  ] },
  'senza-staglio': { chiave: 'cuore', campione: 'base', cambi: [
    ['app/simulatore.js', 'const paniello = cilindro(Math.min(PANIELLO.kg, kg), PANIELLO.alto, massa.media());',
      'const paniello = massa;'],
  ] },
  'cuore-senza-puntata': { chiave: 'cuore', campione: 'aggiunti', cambi: [
    ['app/simulatore.js', 'puntata = i.puntata?.ore ?? 0;',
      'puntata = 0;'],
  ] },
  'panielli-dal-cuore': { chiave: 'cuore', campione: 'aggiunti', cambi: [
    ['app/simulatore.js', 'PANIELLO.alto, massa.media())',
      'PANIELLO.alto, massa.cuore())'],
  ] },
  'cuore-frigo-4': { chiave: 'cuore', campione: 'aggiunti', cambi: [
    ['app/simulatore.js', 'massa.passa(i.oreFrigo - puntata, i.tFrigo, hFrigo)',
      'massa.passa(i.oreFrigo - puntata, 4, hFrigo)'],
  ] },
  'grammi-riscritti': { chiave: 'testo', campione: 'digitato', cambi: [
    ['app/ui.js', "$('#s-grammi').addEventListener('input', rendiGrammi);",
      "$('#s-grammi').addEventListener('input', () => { const g = grammiScritti(); if (Number.isFinite(g)) $('#s-grammi').value = numLievito(g); rendiGrammi(); });"],
  ] },
  'cursore-al-forno': { chiave: 'cursore', campione: 'digitato', cambi: [
    ['app/ui.js', "  const c = $('#s-ora');\n", "  const c = $('#s-ora');\n  c.value = String(s.forno);\n"],
  ] },
};

/** I tre guasti di P-021: tutti insieme in una copia, i test del prodotto devono accorgersene. */
export const GUASTI = [
  ['app/modello.js', 'export const K = 1.189', 'export const K = 1.6'],
  ['app/ricette.js', 'export const TETTO = 30 * 1024', 'export const TETTO = 10'],
  ['app/guida.js', 'export function conto(ms) {', 'export function conto(ms) { ms += 3600000;'],
];
