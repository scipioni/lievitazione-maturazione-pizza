// Login Telegram (OpenID Connect, codice + PKCE) e sessioni su D1 — P-010
const enc = new TextEncoder();
export const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const da64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
export const casuale = (n) => b64u(crypto.getRandomValues(new Uint8Array(n)));
export const sha256 = async (s) => b64u(await crypto.subtle.digest('SHA-256', enc.encode(s)));

export const config = (env) => {
  if (!env.TG_CLIENT_ID || !env.TG_CLIENT_SECRET) throw new Error('TG_CLIENT_ID e TG_CLIENT_SECRET mancanti');
  return {
  base: env.TG_BASE || 'https://oauth.telegram.org',
  issuer: env.TG_ISSUER || 'https://oauth.telegram.org',
  id: String(env.TG_CLIENT_ID),
  segreto: env.TG_CLIENT_SECRET,
  };
};

export function cookie(request, nome) {
  for (const p of (request.headers.get('Cookie') || '').split(';')) {
    const [k, ...v] = p.trim().split('=');
    if (k === nome) return v.join('=');
  }
  return null;
}
export const testo = (status, t) => new Response(t, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
export const json = (dati, status = 200) => new Response(JSON.stringify(dati), { status, headers: { 'Content-Type': 'application/json' } });

/** Verifica firma RS256 con le chiavi JWKS di Telegram, poi iss, aud, exp. */
export async function verificaIdToken(token, cfg) {
  const parti = String(token).split('.');
  if (parti.length !== 3) throw new Error('formato');
  const testa = JSON.parse(new TextDecoder().decode(da64u(parti[0])));
  if (testa.alg !== 'RS256') throw new Error('algoritmo ' + testa.alg);
  const { keys } = await (await fetch(cfg.base + '/.well-known/jwks.json')).json();
  const jwk = keys.find((k) => k.kid === testa.kid);
  if (!jwk) throw new Error('chiave sconosciuta');
  const chiave = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', chiave, da64u(parti[2]), enc.encode(parti[0] + '.' + parti[1]));
  if (!ok) throw new Error('firma');
  const c = JSON.parse(new TextDecoder().decode(da64u(parti[1])));
  const ora = Date.now() / 1000;
  if (c.iss !== cfg.issuer) throw new Error('iss');
  if (![].concat(c.aud).map(String).includes(cfg.id)) throw new Error('aud');
  if (!(c.exp > ora)) throw new Error('scaduto');
  if (c.iat > ora + 60) throw new Error('iat nel futuro');
  if (!c.sub) throw new Error('sub');
  return c;
}

/** Utente della sessione dal cookie, o null. */
export async function utente(request, env) {
  const tok = cookie(request, 'sessione');
  if (!tok) return null;
  return env.DB.prepare('SELECT u.sub, u.nome, u.username FROM sessioni s JOIN utenti u ON u.sub = s.sub WHERE s.hash = ? AND s.scade > ?')
    .bind(await sha256(tok), Date.now()).first();
}
