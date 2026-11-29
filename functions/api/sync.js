import { utente, testo } from '../../server/auth.js';
import { sincronizza, LIMITI } from '../../server/sync.js';

export async function onRequestPost({ request, env }) {
  const u = await utente(request, env);
  if (!u) return testo(401, 'Non hai fatto l\'accesso');
  if (Number(request.headers.get('Content-Length') ?? 0) > LIMITI.corpo) return testo(413, 'Richiesta troppo grande');
  const r = await sincronizza(env.DB, u.sub, await request.text(), Date.now());
  return new Response(r.corpo, { status: r.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
