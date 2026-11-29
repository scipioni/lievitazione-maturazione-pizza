// Sincronizzazione: il client manda la sua esportazione (D13), il server la unisce
// con importa() di app/ricette.js e restituisce la lista unita.
import { utente, json, testo } from '../../lib/auth.js';
import { importa } from '../../../../app/ricette.js';

const leggi = async (env, sub) =>
  (await env.DB.prepare('SELECT dati FROM ricette WHERE sub = ? ORDER BY nome').bind(sub).all()).results.map((r) => JSON.parse(r.dati));

export async function onRequestGet({ request, env }) {
  const u = await utente(request, env);
  if (!u) return testo(401, 'Non hai fatto l\'accesso');
  return json({ ricette: await leggi(env, u.sub) });
}

export async function onRequestPut({ request, env }) {
  const u = await utente(request, env);
  if (!u) return testo(401, 'Non hai fatto l\'accesso');
  const corpo = await request.text();
  if (corpo.length > 1_000_000) return testo(413, 'File troppo grande');
  const prima = await leggi(env, u.sub);
  let r;
  try { r = importa(prima, corpo); } catch (e) { return testo(400, e.message); }
  const ora = Date.now();
  // scrive solo le ricette nuove o cambiate
  const vecchie = new Map(prima.map((x) => [x.nome, JSON.stringify(x)]));
  const cambiate = r.lista.filter((x) => vecchie.get(x.nome) !== JSON.stringify(x));
  if (cambiate.length)
    await env.DB.batch(cambiate.map((x) => env.DB.prepare(
      'INSERT INTO ricette (sub, nome, dati, aggiornata) VALUES (?, ?, ?, ?) ON CONFLICT(sub, nome) DO UPDATE SET dati = excluded.dati, aggiornata = excluded.aggiornata')
      .bind(u.sub, x.nome, JSON.stringify(x), ora)));
  return json({ scritte: cambiate.length, ricette: r.lista, nuove: r.nuove, aggiornate: r.aggiornate, scartate: r.scartate });
}
