// Guida passo per passo (C17, D22): funzioni pure, nessun DOM.
// I passi vengono dagli eventi di calcola() più le serie di pieghe della puntata (D23); istanti assoluti in ms UTC (C15).

const MIN = 60000;

/** Testi per codice d'azione: fase che comincia, che cosa fare, perché. Solo ciò che le fonti sostengono (P6, Q38, P-017). */
export const TESTI = {
  'impasto-frigo': { fase: 'In frigo', fare: 'Impasta, copri il contenitore e mettilo in frigo.',
    perche: 'Al freddo il lievito lavora piano: gli enzimi della farina hanno il tempo di maturare l\'impasto.' },
  'impasto-puntata': { fase: 'Puntata', fare: 'Impasta, copri e lascia riposare a temperatura ambiente.',
    perche: 'Il lievito comincia a lavorare e l\'impasto riposa prima del frigo.' },
  'impasto-ambiente': { fase: 'Riposo', fare: 'Impasta, copri e lascia riposare a temperatura ambiente.',
    perche: 'Un breve riposo prima di dividere rende l\'impasto più facile da formare.' },
  piega: { fase: 'Puntata', fare: 'Fai una serie di pieghe: tira un lembo, ripiegalo sopra, gira il contenitore e ripeti 4 volte; poi copri.',
    perche: 'Le pieghe danno forza all\'impasto senza impastarlo di nuovo.' },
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
  forno: { fase: 'Finito', fare: 'Condisci e inforna.', perche: 'L\'impasto è pronto: buona pizza!' },
};

/** Teglia (Q51): panetti, e forno scaldato vuoto perché l'impasto è già steso nella teglia (§7). Il resto è comune. */
const TESTI_TEGLIA = {
  staglio: { fare: 'Dividi l\'impasto in panetti, chiudili bene e mettili coperti a lievitare.',
    perche: 'Nell\'appretto ogni panetto lievita e si rilassa: così si stende senza strapparsi.' },
  accensione: { fare: 'Accendi il forno vuoto: la teglia con l\'impasto entra solo quando è caldo.',
    perche: 'Il forno deve essere ben caldo perché la base cuocia prima che il bordo si secchi.' },
};

/** Istante di un'azione: inizio più le sue ore reali, al minuto. */
const istante = (inizio, ore) => inizio + Math.round(ore * 60) * MIN;

/**
 * Passi della guida.
 * @param r risultato di calcola(): eventi (ore dall'impasto), ingressi, puntata (solo se valida)
 * @param inizio istante dell'impasto, ms UTC
 * @returns [{ms, codici, fase, fare, perche}] in ordine; azioni nello stesso minuto formano un passo
 */
export function passi(r, inizio) {
  const frigo = r.ingressi.oreFrigo > 0, pu = frigo ? r.puntata ?? null : null;
  const az = [];
  for (const e of r.eventi) {
    if (e.codice !== 'impasto') { az.push([e.codice, istante(inizio, e.ore)]); continue; }
    az.push([!frigo ? 'impasto-ambiente' : pu ? 'impasto-puntata' : 'impasto-frigo', inizio]);
    if (pu) for (let k = 1; k <= pu.pieghe; k++) az.push(['piega', inizio + k * pu.intervallo * MIN]);
  }
  az.sort((a, b) => a[1] - b[1]);   // stabile: azioni allo stesso istante restano nell'ordine del programma
  const ps = [];
  for (const [codice, ms] of az) {
    const ult = ps[ps.length - 1];
    if (ult && Math.floor(ult.ms / MIN) === Math.floor(ms / MIN)) ult.codici.push(codice);
    else ps.push({ ms, codici: [codice] });
  }
  const testi = (c) => ({ ...TESTI[c], ...(r.ingressi.tipo === 'teglia' ? TESTI_TEGLIA[c] : {}) });
  return ps.map(({ ms, codici }) => {
    const t = testi(codici[codici.length - 1]);
    return { ms, codici, fase: t.fase, fare: codici.map((c) => testi(c).fare).join(' '), perche: t.perche };
  });
}

/** Stato all'istante t: 'prima' dell'impasto, 'fase' (indice del passo che l'ha aperta) o 'finito' dal forno. */
export function stato(ps, t) {
  let k = -1;
  for (let j = 0; j < ps.length; j++) if (ps[j].ms <= t) k = j;
  if (k === ps.length - 1) return { tipo: 'finito', indice: k };
  const prossima = ps[k + 1].ms;
  return { tipo: k < 0 ? 'prima' : 'fase', indice: k, prossima, mancano: prossima - t };
}

/** Tempo che manca, per difetto al minuto: «meno di 1 min», «12 min», «2 h 05 min». */
export function conto(ms) {
  const m = Math.floor(ms / MIN);
  if (m < 1) return 'meno di 1 min';
  const h = Math.floor(m / 60), r = m % 60;
  return h ? h + ' h ' + String(r).padStart(2, '0') + ' min' : r + ' min';
}

// --- iCalendar (RFC 5545): un evento per passo con un allarme all'ora del passo ---
const utc = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const testo = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
/** Piega una riga a 75 ottetti senza spezzare un carattere. */
function piega(riga) {
  const enc = new TextEncoder(), out = [];
  let cur = '', len = 0;
  for (const ch of riga) {
    const b = enc.encode(ch).length;
    if (len + b > 75) { out.push(cur); cur = ' '; len = 1; }
    cur += ch; len += b;
  }
  out.push(cur);
  return out.join('\r\n');
}
/** File .ics dei passi; adesso = DTSTAMP, id = prefisso degli UID. */
export function ics(ps, { adesso = Date.now(), id = 'impasto' } = {}) {
  const r = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//impasto-pizza//guida//IT', 'CALSCALE:GREGORIAN'];
  ps.forEach((q, k) => {
    r.push('BEGIN:VEVENT', `UID:${id}-${k}-${q.ms}@impasto-pizza`, 'DTSTAMP:' + utc(adesso), 'DTSTART:' + utc(q.ms),
      'DTEND:' + utc(q.ms + 10 * MIN), 'SUMMARY:' + testo(q.fare), 'DESCRIPTION:' + testo(q.perche),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0S', 'DESCRIPTION:' + testo(q.fare), 'END:VALARM', 'END:VEVENT');
  });
  r.push('END:VCALENDAR');
  return r.map(piega).join('\r\n') + '\r\n';
}
