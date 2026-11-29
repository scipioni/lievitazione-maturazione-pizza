// Sincronizzazione delle ricette (D17, P-012 approccio 3, C9) sopra D1. Le regole di unione sono quelle di D18.
import { unisciRicetta, norm } from '../app/unione.js';

export const LIMITI = { corpo: 128 * 1024, ricettePerInvio: 40, pagina: 128 * 1024, riga: 64 * 1024, budget: 256 * 1024, futuro: 24 * 3600e3, id: 64 };
const byte = (s) => new TextEncoder().encode(s).length;
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/;

function utc(x, ora) {
  if (x == null || x === '') return x;
  if (typeof x !== 'string' || !ISO.test(x)) throw new Error('data');
  const t = Date.parse(x);
  if (t > ora + LIMITI.futuro) throw new Error('futuro');
  return new Date(t).toISOString();
}
/** Date in UTC, tipi e lunghezze controllati, ricetta normalizzata (D18). */
export function ingresso(r, ora) {
  if (!r || typeof r !== 'object') throw new Error('ricetta');
  if (typeof r.id !== 'string' || !r.id || r.id.length > LIMITI.id) throw new Error('id');
  if (typeof r.nome !== 'string' || !r.nome || r.nome.length > 40) throw new Error('nome');
  if (!r.ingressi || typeof r.ingressi !== 'object') throw new Error('ingressi');
  const u = (x) => utc(x, ora);
  const oss = Array.isArray(r.osservazioni) ? r.osservazioni : [];
  if (oss.some((s) => !s || typeof s.id !== 'string' || !s.id || s.id.length > LIMITI.id)) throw new Error('osservazione');
  return norm({ ...r, salvata: u(r.salvata), nomeIl: u(r.nomeIl), statoIl: u(r.statoIl), cancellataIl: r.cancellataIl == null ? null : u(r.cancellataIl),
    osservazioni: oss.map((s) => ({ ...s, registrata: u(s.registrata), ...(s.ripristinata ? { ripristinata: u(s.ripristinata) } : {}) })),
    eliminate: Object.fromEntries(Object.entries(r.eliminate ?? {}).map(([k, v]) => [k, u(v)])) });
}

const risposta = (status, corpo) => ({ status, corpo: JSON.stringify(corpo) });

/**
 * Una richiesta di sincronizzazione: {epoca, cursore, ricette} → unione, scrittura condizionata, pagina di risposta.
 * Risposta: {oraServer, epoca, cursore, altro, ricomincia, rifiutate: [{id, motivo}], ricette}.
 */
export async function sincronizza(db, sub, corpo, ora, prova = {}) {
  if (byte(corpo) > LIMITI.corpo) return risposta(413, { oraServer: ora, errore: 'troppo grande' });
  let dati;
  try { dati = JSON.parse(corpo); } catch { return risposta(400, { oraServer: ora, errore: 'json' }); }
  const grezze = Array.isArray(dati?.ricette) ? dati.ricette : [];
  if (grezze.length > LIMITI.ricettePerInvio) return risposta(413, { oraServer: ora, errore: 'troppe ricette' });

  const ricette = [], rifiutate = [];
  for (const r of grezze) {
    try { ricette.push(ingresso(r, ora)); } catch (e) {
      const id = typeof r?.id === 'string' && r.id.length <= LIMITI.id ? r.id : null;   // niente eco di id lunghi
      rifiutate.push({ id, motivo: e.message === 'futuro' ? 'futuro' : 'non valida' });
    }
  }
  await db.batch([
    db.prepare('INSERT INTO utenti (sub, creato) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(sub, ora),
    db.prepare("INSERT INTO meta (chiave, valore) VALUES ('epoca', ?) ON CONFLICT DO NOTHING").bind(crypto.randomUUID()),
  ]);
  const [{ results: [stato] }] = await db.batch([
    db.prepare("SELECT (SELECT valore FROM meta WHERE chiave = 'epoca') AS epoca, versione FROM utenti WHERE sub = ?").bind(sub),
  ]);
  // altro database, o database ripristinato (cursore oltre la versione): il telefono ricomincia e reinvia tutto
  const ricomincia = dati.epoca !== stato.epoca || Number(dati.cursore) > stato.versione;
  const cursore0 = ricomincia ? 0 : Number(dati.cursore) || 0;

  const leggi = async (ids) => ids.length ? (await db.prepare('SELECT id, dati, versione FROM ricette WHERE sub = ? AND id IN (SELECT value FROM json_each(?))')
    .bind(sub, JSON.stringify(ids)).all()).results : [];
  let lette = await leggi(ricette.map((r) => r.id));
  // budget di unione: byte della richiesta più righe esistenti; oltre, «riprova» alla richiesta dopo
  const perId = new Map(lette.map((x) => [x.id, x]));
  let spesi = 0, daScrivere = [];
  for (const r of ricette) {
    const costo = byte(JSON.stringify(r)) + byte(perId.get(r.id)?.dati ?? '');
    if (daScrivere.length && spesi + costo > LIMITI.budget) rifiutate.push({ id: r.id, motivo: 'riprova' });
    else { daScrivere.push(r); spesi += costo; }
  }
  let riletture = 0;
  for (let giro = 0; giro < 3 && daScrivere.length; giro++) {
    const perIdL = new Map(lette.map((x) => [x.id, x]));
    const istruzioni = [], ids = [];
    for (const r of daScrivere) {
      const es = perIdL.get(r.id);
      const testoR = JSON.stringify(unisciRicetta(es ? JSON.parse(es.dati) : null, r));
      if (es && testoR === es.dati) continue;
      if (byte(testoR) > LIMITI.riga) { rifiutate.push({ id: r.id, motivo: 'troppo grande' }); continue; }
      ids.push(r.id);
      istruzioni.push(db.prepare('UPDATE utenti SET versione = versione + 1 WHERE sub = ?').bind(sub));
      istruzioni.push(db.prepare(`INSERT INTO ricette (sub, id, dati, versione) VALUES (?, ?, ?, (SELECT versione FROM utenti WHERE sub = ?))
        ON CONFLICT (sub, id) DO UPDATE SET dati = excluded.dati, versione = excluded.versione WHERE ricette.versione = ?
        RETURNING id`).bind(sub, r.id, testoR, sub, es ? es.versione : -1));
    }
    if (!istruzioni.length) { daScrivere = []; break; }
    await prova.primaDelBatch?.(giro);
    const esiti = await db.batch(istruzioni);
    // RETURNING id: nessuna riga = la versione letta è cambiata nel frattempo
    const falliti = ids.filter((_, k) => (esiti[2 * k + 1].results ?? []).length === 0);
    if (!falliti.length) { daScrivere = []; break; }
    riletture++;
    daScrivere = daScrivere.filter((r) => falliti.includes(r.id));
    if (giro === 2) break;
    lette = await leggi(falliti);
  }
  // dopo 3 riletture fallite: niente «ok» silenzioso
  for (const r of daScrivere) rifiutate.push({ id: r.id, motivo: 'riprova' });

  const { results: righe } = await db.prepare('SELECT id, dati, versione FROM ricette WHERE sub = ? AND versione > ? ORDER BY versione LIMIT 100')
    .bind(sub, cursore0).all();
  const testa = (cur, altro) => '{"oraServer":' + ora + ',"epoca":' + JSON.stringify(stato.epoca) + ',"cursore":' + cur + ',"altro":' + altro
    + ',"ricomincia":' + ricomincia + ',"riletture":' + riletture + ',"rifiutate":' + JSON.stringify(rifiutate) + ',"ricette":[';
  const pagina = []; let usati = byte(testa(Number.MAX_SAFE_INTEGER, false)) + 2, cursore = cursore0;
  for (const x of righe) { const b = byte(x.dati) + 1; if (usati + b > LIMITI.pagina && pagina.length) break; pagina.push(x.dati); usati += b; cursore = x.versione; }
  return { status: 200, corpo: testa(cursore, pagina.length < righe.length || righe.length === 100) + pagina.join(',') + ']}' };
}
