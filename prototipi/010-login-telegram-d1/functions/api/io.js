import { utente, json, testo } from '../../lib/auth.js';

export async function onRequestGet({ request, env }) {
  const u = await utente(request, env);
  return u ? json(u) : testo(401, 'Non hai fatto l\'accesso');
}
