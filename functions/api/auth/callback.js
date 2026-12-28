import { config, casuale, sha256, cookie, testo, verificaIdToken, COOKIE, DURATA } from '../../../server/auth.js';

export async function onRequestGet({ request, env }) {
  const cfg = config(env);
  const url = new URL(request.url);
  const code = url.searchParams.get('code'), state = url.searchParams.get('state');
  if (!code || !state || cookie(request, 'accesso') !== state) return testo(400, 'Accesso non valido: riprova dalla pagina.');
  // un solo uso: lettura e cancellazione nella stessa istruzione
  const riga = await env.DB.prepare('DELETE FROM accessi_in_corso WHERE state = ? RETURNING verifier, creato').bind(state).first();
  if (!riga || Date.now() - riga.creato > 600000) return testo(400, 'Accesso scaduto: riprova dalla pagina.');
  const r = await fetch(cfg.base + '/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: 'Basic ' + btoa(cfg.id + ':' + cfg.segreto) },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: new URL('/api/auth/callback', request.url).href,
      client_id: cfg.id, code_verifier: riga.verifier }),
  });
  if (!r.ok) return testo(401, 'Telegram non ha confermato l\'accesso: riprova.');
  let c;
  try { c = await verificaIdToken((await r.json()).id_token, cfg); } catch { return testo(401, 'Accesso non valido: riprova.'); }
  // Telegram manda anche altri dati del profilo: si salva solo il nome (P2)
  const tok = casuale(32);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO utenti (sub, nome, creato) VALUES (?, ?, ?) ON CONFLICT(sub) DO UPDATE SET nome = excluded.nome')
      .bind(c.sub, c.name ?? null, Date.now()),
    env.DB.prepare('INSERT INTO sessioni (hash, sub, scade) VALUES (?, ?, ?)').bind(await sha256(tok), c.sub, Date.now() + DURATA),
  ]);
  const h = new Headers({ Location: '/', 'Cache-Control': 'no-store' });
  h.append('Set-Cookie', `${COOKIE}=${tok}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${DURATA / 1000}`);
  h.append('Set-Cookie', 'accesso=; Path=/api/auth; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  return new Response(null, { status: 302, headers: h });
}
