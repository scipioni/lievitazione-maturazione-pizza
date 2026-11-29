import { utente, json, testo, COOKIE } from '../../server/auth.js';

/** Chi ha fatto l'accesso; 401 senza sessione (la pagina usa la risposta anche per sapere che il server c'è). */
export async function onRequestGet({ request, env }) {
  const u = await utente(request, env);
  return u ? json({ nome: u.nome, username: u.username }) : testo(401, 'Non hai fatto l\'accesso');
}

/** Cancella l'account: utente, sessioni e ricette sul server (U6). I dati nel browser restano. */
export async function onRequestDelete({ request, env }) {
  const u = await utente(request, env);
  if (!u) return testo(401, 'Non hai fatto l\'accesso');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM ricette WHERE sub = ?').bind(u.sub),
    env.DB.prepare('DELETE FROM sessioni WHERE sub = ?').bind(u.sub),
    env.DB.prepare('DELETE FROM utenti WHERE sub = ?').bind(u.sub),
  ]);
  return new Response(null, { status: 204, headers: { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`, 'Cache-Control': 'no-store' } });
}
