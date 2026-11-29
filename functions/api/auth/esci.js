import { cookie, sha256, COOKIE } from '../../../server/auth.js';

export async function onRequestPost({ request, env }) {
  const tok = cookie(request, COOKIE);
  if (tok) await env.DB.prepare('DELETE FROM sessioni WHERE hash = ?').bind(await sha256(tok)).run();
  return new Response(null, { status: 204, headers: { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`, 'Cache-Control': 'no-store' } });
}
