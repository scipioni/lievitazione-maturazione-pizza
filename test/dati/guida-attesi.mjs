// Attesi letterali della guida (C17): testi (tabella di P-016 con Q38) e casi a mano H1–H7 di
// prototipi/016-fasi-guida/ESITO.md, B1–B3 dalle regole di §7. Scritti prima del codice; i test non li ricavano dalla guida.
export const T = (s) => Date.parse(s);
export const ing = (tipo, F, A, puntata) => ({ tipo, impasto: 1000, idratazione: tipo === 'tonda' ? 65 : 80, tAmbiente: 20, tFrigo: 4,
  oreFrigo: F, oreAmbiente: A, ...(puntata ? { puntata } : {}) });

// --- testi attesi, letterali (tabella di P-016 con le correzioni di Q38) ---
export const FARE = {
  'impasto-frigo': 'Impasta, copri il contenitore e mettilo in frigo.',
  'impasto-puntata': 'Impasta, copri e lascia riposare a temperatura ambiente.',
  'impasto-ambiente': 'Impasta, copri e lascia riposare a temperatura ambiente.',
  piega: 'Fai una serie di pieghe: tira un lembo, ripiegalo sopra, gira il contenitore e ripeti 4 volte; poi copri.',
  frigo: 'Copri bene e metti l\'impasto in frigo.',
  uscita: 'Togli l\'impasto dal frigo.',
  staglio: 'Dividi l\'impasto in panielli, chiudili bene e mettili coperti a lievitare.',
  stesura: 'Stendi l\'impasto nella teglia unta e lascialo coperto.',
  accensione: 'Accendi il forno con la pietra o la teglia dentro.',
  forno: 'Condisci e inforna.',
};
export const PERCHE_PUNTATA = 'Il lievito comincia a lavorare e l\'impasto riposa prima del frigo.';
export const PERCHE_PIEGA = 'Le pieghe danno forza all\'impasto senza impastarlo di nuovo.';
export const PERCHE = {
  'impasto-frigo': 'Al freddo il lievito lavora piano: gli enzimi della farina hanno il tempo di maturare l\'impasto.',
  'impasto-puntata': PERCHE_PUNTATA,
  'impasto-ambiente': 'Un breve riposo prima di dividere rende l\'impasto più facile da formare.',
  piega: PERCHE_PIEGA,
  frigo: 'Al freddo il lievito lavora piano: gli enzimi della farina hanno il tempo di maturare l\'impasto.',
  uscita: 'L\'impasto deve tornare verso la temperatura ambiente prima di essere steso.',
  staglio: 'Nell\'appretto ogni paniello lievita e si rilassa: così si stende senza strapparsi.',
  stesura: 'L\'ultima ora in teglia fa recuperare all\'impasto il gas perso nella stesura.',
  accensione: 'Pietra e forno devono essere ben caldi perché la base cuocia prima che il bordo si secchi.',
  forno: 'L\'impasto è pronto: buona pizza!',
};
// teglia (C22, Q51): cambiano solo staglio e accensione
export const TESTI_TIPO = {
  tonda: { fare: FARE, perche: PERCHE },
  teglia: {
    fare: { ...FARE, staglio: 'Dividi l\'impasto in panetti, chiudili bene e mettili coperti a lievitare.',
      accensione: 'Accendi il forno vuoto: la teglia con l\'impasto entra solo quando è caldo.' },
    perche: { ...PERCHE, staglio: 'Nell\'appretto ogni panetto lievita e si rilassa: così si stende senza strapparsi.',
      accensione: 'Il forno deve essere ben caldo perché la base cuocia prima che il bordo si secchi.' },
  },
};
/** Testi attesi di un passo: le istruzioni di tutte le azioni in ordine, il perché dell'ultima. */
export const testiDi = (tipo, codici) => ({ fare: codici.map((c) => TESTI_TIPO[tipo].fare[c]).join(' '), perche: TESTI_TIPO[tipo].perche[codici[codici.length - 1]] });
export const VIETATI_TEGLIA = /paniell|pietra|teglia dentro/i;
export const VIETATI = /estensibil|alveolatur|più liscio|trattiene meglio/i;

// --- casi a mano: [ingressi, inizio, [[istante, codici]]] ---
export const P1 = { ore: 1, pieghe: 3, intervallo: 15 }, P2 = { ore: 2, pieghe: 3, intervallo: 30 };
export const MANO = {
  H1: [ing('tonda', 24, 4, P1), '2026-12-15T18:07+01:00', [['2026-12-15T18:07+01:00', ['impasto-puntata']], ['2026-12-15T18:22+01:00', ['piega']],
    ['2026-12-15T18:37+01:00', ['piega']], ['2026-12-15T18:52+01:00', ['piega']], ['2026-12-15T19:07+01:00', ['frigo']],
    ['2026-12-16T18:07+01:00', ['uscita', 'staglio']], ['2026-12-16T21:22+01:00', ['accensione']], ['2026-12-16T22:07+01:00', ['forno']]]],
  H2: [ing('teglia', 48, 2), '2026-12-15T18:07+01:00', [['2026-12-15T18:07+01:00', ['impasto-frigo']], ['2026-12-17T18:07+01:00', ['uscita', 'staglio']],
    ['2026-12-17T19:07+01:00', ['stesura']], ['2026-12-17T19:37+01:00', ['accensione']], ['2026-12-17T20:07+01:00', ['forno']]]],
  H3: [ing('tonda', 0, 8), '2026-12-15T18:07+01:00', [['2026-12-15T18:07+01:00', ['impasto-ambiente']], ['2026-12-15T18:37+01:00', ['staglio']],
    ['2026-12-16T01:22+01:00', ['accensione']], ['2026-12-16T02:07+01:00', ['forno']]]],
  H4: [ing('tonda', 48, 4, P1), '2027-03-26T18:07+01:00', [['2027-03-26T18:07+01:00', ['impasto-puntata']], ['2027-03-26T18:22+01:00', ['piega']],
    ['2027-03-26T18:37+01:00', ['piega']], ['2027-03-26T18:52+01:00', ['piega']], ['2027-03-26T19:07+01:00', ['frigo']],
    ['2027-03-28T19:07+02:00', ['uscita', 'staglio']], ['2027-03-28T22:22+02:00', ['accensione']], ['2027-03-28T23:07+02:00', ['forno']]]],
  H5: [ing('tonda', 48, 4), '2026-10-23T18:07+02:00', [['2026-10-23T18:07+02:00', ['impasto-frigo']], ['2026-10-25T17:07+01:00', ['uscita', 'staglio']],
    ['2026-10-25T20:22+01:00', ['accensione']], ['2026-10-25T21:07+01:00', ['forno']]]],
  H6: [ing('tonda', 0, 8), '2026-10-24T19:37+02:00', [['2026-10-24T19:37+02:00', ['impasto-ambiente']], ['2026-10-24T20:07+02:00', ['staglio']],
    ['2026-10-25T02:52+02:00', ['accensione']], ['2026-10-25T02:37+01:00', ['forno']]]],
  H7: [ing('teglia', 24, 4, P2), '2026-12-15T18:07+01:00', [['2026-12-15T18:07+01:00', ['impasto-puntata']], ['2026-12-15T18:37+01:00', ['piega']],
    ['2026-12-15T19:07+01:00', ['piega']], ['2026-12-15T19:37+01:00', ['piega']], ['2026-12-15T20:07+01:00', ['frigo']],
    ['2026-12-16T18:07+01:00', ['uscita', 'staglio']], ['2026-12-16T21:07+01:00', ['stesura']], ['2026-12-16T21:37+01:00', ['accensione']],
    ['2026-12-16T22:07+01:00', ['forno']]]],
  // passi uniti, dalle regole di §7 (staglio della teglia a 0 senza frigo; preriscaldo della tonda 45 min)
  B1: [ing('teglia', 0, 2), '2026-12-15T18:07+01:00', [['2026-12-15T18:07+01:00', ['impasto-ambiente', 'staglio']],
    ['2026-12-15T19:07+01:00', ['stesura']], ['2026-12-15T19:37+01:00', ['accensione']], ['2026-12-15T20:07+01:00', ['forno']]]],
  B2: [ing('tonda', 0.25, 0.5), '2026-12-15T18:07+01:00', [['2026-12-15T18:07+01:00', ['impasto-frigo', 'accensione']],
    ['2026-12-15T18:22+01:00', ['uscita', 'staglio']], ['2026-12-15T18:52+01:00', ['forno']]]],
  B3: [ing('tonda', 24, 1), '2026-12-15T18:07+01:00', [['2026-12-15T18:07+01:00', ['impasto-frigo']], ['2026-12-16T18:07+01:00', ['uscita', 'staglio']],
    ['2026-12-16T18:22+01:00', ['accensione']], ['2026-12-16T19:07+01:00', ['forno']]]],
  // C22: teglia con poco ambiente (preriscaldo 30 min): forno acceso prima dello staglio; staglio, stesura e accensione insieme
  B4: [ing('teglia', 24, 0.25), '2026-12-15T18:07+01:00', [['2026-12-15T18:07+01:00', ['impasto-frigo']], ['2026-12-16T17:52+01:00', ['accensione']],
    ['2026-12-16T18:07+01:00', ['uscita', 'staglio', 'stesura']], ['2026-12-16T18:22+01:00', ['forno']]]],
  B5: [ing('teglia', 24, 0.5), '2026-12-15T18:07+01:00', [['2026-12-15T18:07+01:00', ['impasto-frigo']],
    ['2026-12-16T18:07+01:00', ['uscita', 'staglio', 'stesura', 'accensione']], ['2026-12-16T18:37+01:00', ['forno']]]],
};

/** Conto alla rovescia atteso, scritto a parte: per difetto al minuto. */
export const fmtConto = (ms) => { const m = Math.floor(ms / 60000); if (m < 1) return 'meno di 1 min'; const h = Math.floor(m / 60); return h ? h + ' h ' + String(m % 60).padStart(2, '0') + ' min' : m + ' min'; };
