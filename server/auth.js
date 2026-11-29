// Accesso con Telegram (OpenID Connect, codice + PKCE) e sessioni su D1 (D16, P-010, C9).
const enc = new TextEncoder();
export const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const da64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
export const casuale = (n) => b64u(crypto.getRandomValues(new Uint8Array(n)));
export const sha256 = async (s) => b64u(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export const COOKIE = '__Host-sessione';
export const DURATA = 30 * 864e5;

export function config(env) {
  if (!env.TG_CLIENT_ID || !env.TG_CLIENT_SECRET) throw new Error('TG_CLIENT_ID e TG_CLIENT_SECRET mancanti');
  return {
    base: env.TG_BASE || 'https://oauth.telegram.org',
    issuer: env.TG_ISSUER || 'https://oauth.telegram.org',
    id: String(env.TG_CLIENT_ID),
    segreto: env.TG_CLIENT_SECRET,
  };
}

export function cookie(request, nome) {
  for (const p of (request.headers.get('Cookie') || '').split(';')) {
    const [k, ...v] = p.trim().split('=');
    if (k === nome) return v.join('=');
  }
  return null;
}
const NO_CACHE = { 'Cache-Control': 'no-store' };
export const testo = (status, t) => new Response(t, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...NO_CACHE } });
export const json = (dati, status = 200) => new Response(JSON.stringify(dati), { status, headers: { 'Content-Type': 'application/json', ...NO_CACHE } });

// chiavi pubbliche di Telegram, in memoria per un'ora (per isolato)
let chiavi = null, chiaviAl = 0;
async function jwks(cfg) {
  if (!chiavi || Date.now() - chiaviAl > 3600e3) { chiavi = (await (await fetch(cfg.base + '/.well-known/jwks.json')).json()).keys; chiaviAl = Date.now(); }
  return chiavi;
}

/** Verifica firma RS256 con le chiavi JWKS di Telegram, poi iss, aud, exp (D16). */
export async function verificaIdToken(token, cfg) {
  const parti = String(token).split('.');
  if (parti.length !== 3) throw new Error('formato');
  const testa = JSON.parse(new TextDecoder().decode(da64u(parti[0])));
  if (testa.alg !== 'RS256') throw new Error('algoritmo');
  let jwk = (await jwks(cfg)).find((k) => k.kid === testa.kid);
  if (!jwk) { chiavi = null; jwk = (await jwks(cfg)).find((k) => k.kid === testa.kid); }   // chiavi ruotate
  if (!jwk) throw new Error('chiave');
  const chiave = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', chiave, da64u(parti[2]), enc.encode(parti[0] + '.' + parti[1])))) throw new Error('firma');
  const c = JSON.parse(new TextDecoder().decode(da64u(parti[1])));
  const ora = Date.now() / 1000;
  if (c.iss !== cfg.issuer) throw new Error('iss');
  if (![].concat(c.aud).map(String).includes(cfg.id)) throw new Error('aud');
  if (!(c.exp > ora)) throw new Error('scaduto');
  if (c.iat > ora + 60) throw new Error('iat');
  if (!c.sub) throw new Error('sub');
  return c;
}

/** Utente della sessione dal cookie, o null. */
export async function utente(request, env) {
  const tok = cookie(request, COOKIE);
  if (!tok) return null;
  return env.DB.prepare('SELECT u.sub, u.nome, u.username FROM sessioni s JOIN utenti u ON u.sub = s.sub WHERE s.hash = ? AND s.scade > ?')
    .bind(await sha256(tok), Date.now()).first();
}
