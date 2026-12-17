// Attesi letterali di C18 (prova-guida), scritti prima degli altri script: orari a mano di P-016 (test/dati/guida-attesi.mjs),
// nomi delle fasi e «perché» della tabella accettata con C17 (Q38), conti per difetto al minuto. Nessun valore ricavato da app/.
// Generato una volta da uno script a parte (orari a mano + tabelle qui sotto) e poi tenuto come letterale.
export { T, ing, FARE, MANO, P1, P2 } from '../dati/guida-attesi.mjs';
export const FASE = {
 "impasto-frigo": "In frigo",
 "impasto-puntata": "Puntata",
 "impasto-ambiente": "Riposo",
 "piega": "Puntata",
 "frigo": "In frigo",
 "uscita": "Acclimatamento",
 "staglio": "Appretto",
 "stesura": "In teglia",
 "accensione": "Preriscaldo",
 "forno": "Finito"
};
export const PERCHE = {
 "impasto-frigo": "Al freddo il lievito lavora piano: gli enzimi della farina hanno il tempo di maturare l'impasto.",
 "impasto-puntata": "Il lievito comincia a lavorare e l'impasto riposa prima del frigo.",
 "impasto-ambiente": "Un breve riposo prima di dividere rende l'impasto più facile da formare.",
 "piega": "Le pieghe danno forza all'impasto senza impastarlo di nuovo.",
 "frigo": "Al freddo il lievito lavora piano: gli enzimi della farina hanno il tempo di maturare l'impasto.",
 "uscita": "L'impasto deve tornare verso la temperatura ambiente prima di essere steso.",
 "staglio": "Nell'appretto ogni paniello lievita e si rilassa: così si stende senza strapparsi.",
 "stesura": "L'ultima ora in teglia fa recuperare all'impasto il gas perso nella stesura.",
 "accensione": "Pietra e forno devono essere ben caldi perché la base cuocia prima che il bordo si secchi.",
 "forno": "L'impasto è pronto: buona pizza!"
};
/** Per ogni confine k (passo k, istante ms): 30 s prima e 60 s dopo. */
export const CONFINI = {
 "H1": [
  {
   "k": 1,
   "ms": 1797355320000,
   "prima": {
    "fase": "Puntata",
    "fare": "Impasta, copri e lascia riposare a temperatura ambiente.",
    "conto": "meno di 1 min"
   },
   "dopo": {
    "stato": "fase",
    "fase": "Puntata",
    "fare": "Fai una serie di pieghe: tira un lembo, ripiegalo sopra, gira il contenitore e ripeti 4 volte; poi copri.",
    "prossimo": "Fai una serie di pieghe: tira un lembo, ripiegalo sopra, gira il contenitore e ripeti 4 volte; poi copri.",
    "conto": "14 min"
   }
  },
  {
   "k": 2,
   "ms": 1797356220000,
   "prima": {
    "fase": "Puntata",
    "fare": "Fai una serie di pieghe: tira un lembo, ripiegalo sopra, gira il contenitore e ripeti 4 volte; poi copri.",
    "conto": "meno di 1 min"
   },
   "dopo": {
    "stato": "fase",
    "fase": "Puntata",
    "fare": "Fai una serie di pieghe: tira un lembo, ripiegalo sopra, gira il contenitore e ripeti 4 volte; poi copri.",
    "prossimo": "Fai una serie di pieghe: tira un lembo, ripiegalo sopra, gira il contenitore e ripeti 4 volte; poi copri.",
    "conto": "14 min"
   }
  },
  {
   "k": 3,
   "ms": 1797357120000,
   "prima": {
    "fase": "Puntata",
    "fare": "Fai una serie di pieghe: tira un lembo, ripiegalo sopra, gira il contenitore e ripeti 4 volte; poi copri.",
    "conto": "meno di 1 min"
   },
   "dopo": {
    "stato": "fase",
    "fase": "Puntata",
    "fare": "Fai una serie di pieghe: tira un lembo, ripiegalo sopra, gira il contenitore e ripeti 4 volte; poi copri.",
    "prossimo": "Copri bene e metti l'impasto in frigo.",
    "conto": "14 min"
   }
  },
  {
   "k": 4,
   "ms": 1797358020000,
   "prima": {
    "fase": "Puntata",
    "fare": "Fai una serie di pieghe: tira un lembo, ripiegalo sopra, gira il contenitore e ripeti 4 volte; poi copri.",
    "conto": "meno di 1 min"
   },
   "dopo": {
    "stato": "fase",
    "fase": "In frigo",
    "fare": "Copri bene e metti l'impasto in frigo.",
    "prossimo": "Togli l'impasto dal frigo. Dividi l'impasto in panielli, chiudili bene e mettili coperti a lievitare.",
    "conto": "22 h 59 min"
   }
  },
  {
   "k": 5,
   "ms": 1797440820000,
   "prima": {
    "fase": "In frigo",
    "fare": "Copri bene e metti l'impasto in frigo.",
    "conto": "meno di 1 min"
   },
   "dopo": {
    "stato": "fase",
    "fase": "Appretto",
    "fare": "Togli l'impasto dal frigo. Dividi l'impasto in panielli, chiudili bene e mettili coperti a lievitare.",
    "prossimo": "Accendi il forno con la pietra o la teglia dentro.",
    "conto": "3 h 14 min"
   }
  },
  {
   "k": 6,
   "ms": 1797452520000,
   "prima": {
    "fase": "Appretto",
    "fare": "Togli l'impasto dal frigo. Dividi l'impasto in panielli, chiudili bene e mettili coperti a lievitare.",
    "conto": "meno di 1 min"
   },
   "dopo": {
    "stato": "fase",
    "fase": "Preriscaldo",
    "fare": "Accendi il forno con la pietra o la teglia dentro.",
    "prossimo": "Condisci e inforna.",
    "conto": "44 min"
   }
  },
  {
   "k": 7,
   "ms": 1797455220000,
   "prima": {
    "fase": "Preriscaldo",
    "fare": "Accendi il forno con la pietra o la teglia dentro.",
    "conto": "meno di 1 min"
   },
   "dopo": {
    "stato": "finito",
    "fase": "Finito"
   }
  }
 ],
 "H2": [
  {
   "k": 1,
   "ms": 1797527220000,
   "prima": {
    "fase": "In frigo",
    "fare": "Impasta, copri il contenitore e mettilo in frigo.",
    "conto": "meno di 1 min"
   },
   "dopo": {
    "stato": "fase",
    "fase": "Appretto",
    "fare": "Togli l'impasto dal frigo. Dividi l'impasto in panielli, chiudili bene e mettili coperti a lievitare.",
    "prossimo": "Stendi l'impasto nella teglia unta e lascialo coperto.",
    "conto": "59 min"
   }
  },
  {
   "k": 2,
   "ms": 1797530820000,
   "prima": {
    "fase": "Appretto",
    "fare": "Togli l'impasto dal frigo. Dividi l'impasto in panielli, chiudili bene e mettili coperti a lievitare.",
    "conto": "meno di 1 min"
   },
   "dopo": {
    "stato": "fase",
    "fase": "In teglia",
    "fare": "Stendi l'impasto nella teglia unta e lascialo coperto.",
    "prossimo": "Accendi il forno con la pietra o la teglia dentro.",
    "conto": "29 min"
   }
  },
  {
   "k": 3,
   "ms": 1797532620000,
   "prima": {
    "fase": "In teglia",
    "fare": "Stendi l'impasto nella teglia unta e lascialo coperto.",
    "conto": "meno di 1 min"
   },
   "dopo": {
    "stato": "fase",
    "fase": "Preriscaldo",
    "fare": "Accendi il forno con la pietra o la teglia dentro.",
    "prossimo": "Condisci e inforna.",
    "conto": "29 min"
   }
  },
  {
   "k": 4,
   "ms": 1797534420000,
   "prima": {
    "fase": "Preriscaldo",
    "fare": "Accendi il forno con la pietra o la teglia dentro.",
    "conto": "meno di 1 min"
   },
   "dopo": {
    "stato": "finito",
    "fase": "Finito"
   }
  }
 ]
};
/** Orari mostrati nell'elenco dei passi. */
export const ORE = {
 H4: ['ven 18:07', 'ven 18:22', 'ven 18:37', 'ven 18:52', 'ven 19:07', 'dom 19:07 CEST', 'dom 22:22', 'dom 23:07'],
 H5: ['ven 18:07', 'dom 17:07 CET', 'dom 20:22', 'dom 21:07'],
 H1_LONDRA: ['mar 17:07', 'mar 17:22', 'mar 17:37', 'mar 17:52', 'mar 18:07', 'mer 17:07', 'mer 20:22', 'mer 21:07'],
};
/** H1: sospensione fino alle 21:07; metà del frigo alle 06:00 del 16/12. */
export const SOSPESO = { stato: 'fase', fase: 'In frigo', fare: "Copri bene e metti l'impasto in frigo.", conto: '21 h 00 min' };
export const META_FRIGO = { ora: '2026-12-16T06:00:00+01:00', indice: 4, stato: 'fase', fase: 'In frigo', fare: "Copri bene e metti l'impasto in frigo.", conto: '12 h 07 min' };
