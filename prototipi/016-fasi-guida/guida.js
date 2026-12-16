// Fasi e guida in tempo reale (P-016): funzioni pure, nessun DOM.
// Le azioni vengono dagli eventi di calcola() (ore dall'impasto) più puntata e pieghe; istanti assoluti in ms UTC.
import { TESTI } from './testi.mjs';

const MIN = 60000;

/** Istante di un'azione: inizio + ore reali (variante 'ora-ingenua': somma sull'ora di casa, sbagliata col cambio dell'ora). */
function istante(inizio, ore, variante) {
  if (variante === 'ora-ingenua') { const d = new Date(inizio); d.setMinutes(d.getMinutes() + Math.round(ore * 60)); return d.getTime(); }
  return inizio + Math.round(ore * 60) * MIN;
}

/**
 * @param eventi  r.eventi di calcola(): [{codice, ore}]
 * @param puntata null oppure {ore, pieghe, intervallo (min)}: sta dentro le ore di frigo (il frigo comincia a ore)
 * @param inizio  ms UTC dell'impasto
 * @returns passi ordinati [{ms, codici, fase, fare, perche}]; azioni allo stesso minuto formano un passo
 */
export function passi(eventi, puntata, inizio, { variante } = {}) {
  const frigo = eventi.find((e) => e.codice === 'uscita');
  const p = frigo && puntata && puntata.ore > 0 ? puntata : null;
  if (p) {
    if (frigo.ore - p.ore < 1) throw new RangeError('La puntata deve lasciare almeno 1 h di frigo.');
    if (p.pieghe * p.intervallo >= p.ore * 60) throw new RangeError("Le pieghe devono finire prima dell'ingresso in frigo.");
  }
  const az = [];
  for (const e of eventi) {
    if (e.codice !== 'impasto') { az.push([e.codice, e.ore]); continue; }
    if (!frigo) { az.push(['impasto-ambiente', 0]); continue; }
    if (!p) { az.push(['impasto-frigo', 0]); continue; }
    az.push(['impasto-puntata', 0]);
    const n = variante === 'piega-mancante' ? p.pieghe - 1 : p.pieghe;
    for (let k = 1; k <= n; k++) az.push(['piega', (k * p.intervallo) / 60]);
    az.push(['frigo', p.ore]);
  }
  const per = new Map();
  for (const [codice, ore] of az) {
    let ms = istante(inizio, ore, variante);
    if (variante === 'sposta15' && ore > 0) ms += 15 * MIN;
    if (!per.has(ms)) per.set(ms, []);
    per.get(ms).push(codice);
  }
  return [...per.entries()].sort((a, b) => a[0] - b[0]).map(([ms, codici]) => {
    const ult = TESTI[codici[codici.length - 1]];
    return { ms, codici, fase: ult.fase, fare: codici.map((c) => TESTI[c].fare).join(' '), perche: ult.perche };
  });
}

/** Stato all'istante t: 'prima' dell'impasto, 'fase' (indice del passo che l'ha aperta), 'finito' dal forno. */
export function stato(ps, t, { variante } = {}) {
  let k = -1;
  for (let j = 0; j < ps.length; j++) if (variante === 'confine-vecchio' ? ps[j].ms < t : ps[j].ms <= t) k = j;
  if (k === ps.length - 1) return { tipo: 'finito', indice: k };
  const prossima = ps[k + 1].ms;
  return { tipo: k < 0 ? 'prima' : 'fase', indice: k, prossima, mancano: prossima - t };
}

/** Conto alla rovescia leggibile: «2 h 05 min», «12 min», «meno di 1 min». */
export function conto(ms) {
  const m = Math.floor(ms / MIN);
  if (m < 1) return 'meno di 1 min';
  const h = Math.floor(m / 60), r = m % 60;
  return h ? h + ' h ' + String(r).padStart(2, '0') + ' min' : r + ' min';
}

// --- iCalendar (RFC 5545): un evento per passo, con un allarme all'ora del passo ---
const utc = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const testo = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
/** Piega una riga a 75 ottetti senza spezzare un carattere UTF-8. */
function piega(riga) {
  const enc = new TextEncoder(); const out = []; let cur = '', len = 0, max = 75;
  for (const ch of riga) {
    const b = enc.encode(ch).length;
    if (len + b > max) { out.push(cur); cur = ' '; len = 1; max = 75; }
    cur += ch; len += b;
  }
  out.push(cur);
  return out.join('\r\n');
}
export function ics(ps, { adesso = Date.now(), id = 'impasto' } = {}) {
  const r = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//impasto-pizza//guida//IT', 'CALSCALE:GREGORIAN'];
  ps.forEach((q, k) => {
    const titolo = q.codici.map((c) => TESTI[c].fare).join(' ');
    r.push('BEGIN:VEVENT', `UID:${id}-${k}-${q.ms}@impasto-pizza`, 'DTSTAMP:' + utc(adesso), 'DTSTART:' + utc(q.ms),
      'DTEND:' + utc(q.ms + 10 * MIN), 'SUMMARY:' + testo(titolo), 'DESCRIPTION:' + testo(q.perche),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0S', 'DESCRIPTION:' + testo(titolo), 'END:VALARM', 'END:VEVENT');
  });
  r.push('END:VCALENDAR');
  return r.map(piega).join('\r\n') + '\r\n';
}
