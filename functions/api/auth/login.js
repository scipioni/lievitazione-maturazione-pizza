import { config, casuale, sha256 } from '../../../server/auth.js';

export async function onRequestGet({ request, env }) {
  const cfg = config(env);
  const state = casuale(16), verifier = casuale(32);
  const ora = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM accessi_in_corso WHERE creato < ?').bind(ora - 600000),
    env.DB.prepare('DELETE FROM sessioni WHERE scade < ?').bind(ora),
    env.DB.prepare('INSERT INTO accessi_in_corso (state, verifier, creato) VALUES (?, ?, ?)').bind(state, verifier, ora),
  ]);
  const u = new URL(cfg.base + '/auth');
  const p = { client_id: cfg.id, redirect_uri: new URL('/api/auth/callback', request.url).href, response_type: 'code',
    scope: 'openid profile', state, code_challenge: await sha256(verifier), code_challenge_method: 'S256' };
  for (const [k, v] of Object.entries(p)) u.searchParams.set(k, v);
  // lo state lega il callback a questo browser (niente login CSRF)
  return new Response(null, { status: 302, headers: {
    Location: u.href, 'Cache-Control': 'no-store',
    'Set-Cookie': `accesso=${state}; Path=/api/auth; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
  } });
}
