// Testi della guida per codice d'azione (P-016), scritti prima del codice.
// fase: nome della fase che comincia con l'azione; fare: che cosa fare adesso; perche: spiegazione breve.
// Contenuti provvisori: lo schema delle pieghe è da verificare (Q32), la dose con la puntata è un rischio accettato (U18).
export const TESTI = {
  'impasto-frigo': { fase: 'In frigo', fare: 'Impasta, copri il contenitore e mettilo in frigo.',
    perche: 'Al freddo il lievito lavora piano: gli enzimi della farina hanno il tempo di maturare l\'impasto.' },
  'impasto-puntata': { fase: 'Puntata', fare: 'Impasta, copri e lascia riposare a temperatura ambiente.',
    perche: 'Nella puntata la maglia glutinica si distende e il lievito comincia a fare gas: l\'impasto diventa più liscio ed estensibile.' },
  'impasto-ambiente': { fase: 'Riposo', fare: 'Impasta, copri e lascia riposare a temperatura ambiente.',
    perche: 'Un breve riposo prima di dividere rende l\'impasto più facile da formare.' },
  piega: { fase: 'Puntata', fare: 'Fai una serie di pieghe: tira un lembo, ripiegalo sopra, gira il contenitore e ripeti 4 volte; poi copri.',
    perche: 'Le pieghe rinforzano la maglia glutinica senza impastare di nuovo: trattiene meglio il gas e dà un\'alveolatura più regolare.' },
  frigo: { fase: 'In frigo', fare: 'Copri bene e metti l\'impasto in frigo.',
    perche: 'Al freddo il lievito lavora piano: gli enzimi della farina hanno il tempo di maturare l\'impasto.' },
  uscita: { fase: 'Acclimatamento', fare: 'Togli l\'impasto dal frigo.',
    perche: 'L\'impasto deve tornare verso la temperatura ambiente prima di essere steso.' },
  staglio: { fase: 'Appretto', fare: 'Dividi l\'impasto in panielli, chiudili bene e mettili coperti a lievitare.',
    perche: 'Nell\'appretto ogni paniello lievita e si rilassa: così si stende senza strapparsi.' },
  stesura: { fase: 'In teglia', fare: 'Stendi l\'impasto nella teglia unta e lascialo coperto.',
    perche: 'L\'ultima ora in teglia fa recuperare all\'impasto il gas perso nella stesura.' },
  accensione: { fase: 'Preriscaldo', fare: 'Accendi il forno con la pietra o la teglia dentro.',
    perche: 'Pietra e forno devono essere ben caldi perché la base cuocia prima che il bordo si secchi.' },
  forno: { fase: 'Finito', fare: 'Condisci e inforna.',
    perche: 'L\'impasto è pronto: buona pizza!' },
};
