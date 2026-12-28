// Finto server OpenID Connect con gli endpoint e i claim documentati da Telegram
// (core.telegram.org/bots/telegram-login, 2026-11-29). Solo per i test (da P-010).
// /prova/utente?u=N sceglie l'utente dei prossimi accessi, con &senzanome=1 senza il claim name; /prova/ultimo dà i claim dell'ultimo token.
import { createServer } from 'node:http';
import { generateKeyPairSync, sign, createHash, randomBytes } from 'node:crypto';

const PORTA = Number(process.env.PORTA_TG ?? 8799), ISS = 'http://127.0.0.1:' + PORTA, ID = '123456', SEGRETO = 'segreto-di-prova';
let utenteCorrente = '1001', senzaNome = false, ultimo = null;
const buona = generateKeyPairSync('rsa', { modulusLength: 2048 });
const altra = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...buona.publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' };
const b64u = (b) => Buffer.from(b).toString('base64url');
const codici = new Map();

function idToken(utente, difetto) {
  const ora = Math.floor(Date.now() / 1000);
  const c = { iss: ISS, aud: ID, sub: 'sub-' + utente, iat: ora, exp: ora + 3600, id: Number(utente), name: 'Utente ' + utente, preferred_username: 'u' + utente };
  if (senzaNome) delete c.name;
  ultimo = c;
  if (difetto === 'aud') c.aud = '999999';
  if (difetto === 'scaduto') c.exp = ora - 10;
  if (difetto === 'iss') c.iss = 'https://falso.example';
  const testa = { alg: difetto === 'alg' ? 'HS256' : 'RS256', kid: 'k1', typ: 'JWT' };
  const dati = b64u(JSON.stringify(testa)) + '.' + b64u(JSON.stringify(c));
  const chiave = (difetto === 'firma' ? altra : buona).privateKey;
  return dati + '.' + b64u(sign('sha256', Buffer.from(dati), chiave));
}

createServer(async (req, res) => {
  const u = new URL(req.url, ISS);
  const fine = (s, corpo, h = {}) => { res.writeHead(s, h); res.end(corpo); };
  if (u.pathname === '/prova/utente') { utenteCorrente = u.searchParams.get('u'); senzaNome = u.searchParams.has('senzanome'); return fine(200, 'ok'); }
  if (u.pathname === '/prova/ultimo') return fine(200, JSON.stringify(ultimo), { 'Content-Type': 'application/json' });
  if (u.pathname === '/.well-known/jwks.json') return fine(200, JSON.stringify({ keys: [jwk] }), { 'Content-Type': 'application/json' });
  if (u.pathname === '/auth') {
    const q = Object.fromEntries(u.searchParams);
    if (q.client_id !== ID || q.response_type !== 'code' || q.code_challenge_method !== 'S256' || !q.code_challenge || !q.state || !/(^| )openid( |$)/.test(q.scope))
      return fine(400, 'richiesta non valida');
    const code = randomBytes(16).toString('hex');
    codici.set(code, { ...q, utente: q.utente || utenteCorrente });
    const r = new URL(q.redirect_uri); r.searchParams.set('code', code); r.searchParams.set('state', q.state);
    return fine(302, '', { Location: r.href });
  }
  if (u.pathname === '/token' && req.method === 'POST') {
    let corpo = ''; for await (const x of req) corpo += x;
    const b = Object.fromEntries(new URLSearchParams(corpo));
    if (req.headers.authorization !== 'Basic ' + Buffer.from(ID + ':' + SEGRETO).toString('base64')) return fine(401, '{"error":"invalid_client"}');
    const c = codici.get(b.code); codici.delete(b.code);
    if (!c || b.grant_type !== 'authorization_code' || b.redirect_uri !== c.redirect_uri || b.client_id !== ID) return fine(400, '{"error":"invalid_grant"}');
    if (b64u(createHash('sha256').update(b.code_verifier || '').digest()) !== c.code_challenge) return fine(400, '{"error":"invalid_grant","pkce":true}');
    return fine(200, JSON.stringify({ access_token: 'x', token_type: 'Bearer', expires_in: 3600, id_token: idToken(c.utente, c.difetto) }), { 'Content-Type': 'application/json' });
  }
  fine(404, '');
}).listen(PORTA, '127.0.0.1', () => console.log('pronto'));
