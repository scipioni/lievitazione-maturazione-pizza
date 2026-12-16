// Punto 6 di P-016: Wake Lock in Chromium con finestra, pilotato via CDP senza Playwright
// (Playwright tiene ogni pagina «visibile» e non fa arrivare il rilascio).
import { spawn } from 'node:child_process';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { avvia } from '../../test/server.mjs';
import { prepara } from './prepara.mjs';

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
const dir = await mkdtemp(join(tmpdir(), 'p016w-')), profilo = await mkdtemp(join(tmpdir(), 'p016p-'));
await prepara(dir);
const srv = await avvia(dir);
const chrome = spawn(process.env.CHROMIUM ?? '/usr/bin/chromium', ['--remote-debugging-port=0', '--user-data-dir=' + profilo,
  '--ozone-platform=wayland', '--no-first-run', '--no-default-browser-check', '--window-size=420,800', srv.url], { stdio: 'ignore' });
let esito;
try {
  let porta;
  for (let i = 0; i < 50 && !porta; i++) { await pausa(200); porta = (await readFile(join(profilo, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0]; }
  const versione = await (await fetch(`http://127.0.0.1:${porta}/json/version`)).json();
  const ws = new WebSocket(versione.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let n = 0; const attese = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && attese.has(d.id)) { attese.get(d.id)(d); attese.delete(d.id); } });
  const cdp = (method, params = {}, sessionId) => new Promise((r) => { const id = ++n; attese.set(id, r); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  await pausa(1500);
  const { result: { targetInfos } } = await cdp('Target.getTargets');
  const guida = targetInfos.find((t) => t.type === 'page' && t.url.startsWith(srv.url));
  const { result: { sessionId } } = await cdp('Target.attachToTarget', { targetId: guida.targetId, flatten: true });
  const valuta = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, sessionId)).result?.result?.value;
  const stato = () => valuta("JSON.stringify({ lock: document.querySelector('#guida').dataset.wakelock, vis: document.visibilityState })");
  await valuta("document.querySelector('#g-schermo').click()"); await pausa(800);
  const prima = JSON.parse(await stato());
  const { result: { targetId: altra } } = await cdp('Target.createTarget', { url: 'about:blank', newWindow: false, background: false });
  await pausa(1200);
  const nascosta = JSON.parse(await stato());
  await cdp('Target.activateTarget', { targetId: guida.targetId }); await cdp('Target.closeTarget', { targetId: altra });
  await pausa(1200);
  const ritorno = JSON.parse(await stato());
  esito = { ok: prima.lock === 'attivo' && nascosta.vis === 'hidden' && nascosta.lock === 'rilasciato' && ritorno.vis === 'visible' && ritorno.lock === 'attivo', prima, nascosta, ritorno, chromium: versione.Browser, piattaforma: '--ozone-platform=wayland, sessione ' + (process.env.XDG_SESSION_TYPE ?? '?') };
  ws.close();
} finally {
  chrome.kill(); await pausa(500); await srv.chiudi();
  await rm(dir, { recursive: true, force: true }); await rm(profilo, { recursive: true, force: true });
}
console.log(JSON.stringify(esito, null, 1));
