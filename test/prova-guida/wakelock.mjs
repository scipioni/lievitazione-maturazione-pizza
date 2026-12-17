// C18 punto 4: schermo acceso vero. Chromium con finestra (Wayland) pilotato via CDP senza Playwright (Playwright tiene
// ogni pagina «visibile»). Uno script d'avvio avvolge navigator.wakeLock.request: conta, restituisce l'oggetto vero, registra i rilasci.
import { spawn } from 'node:child_process';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { verifica } from './comune.mjs';

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
const STRUMENTO = `(() => {
  window.__wl = { richieste: 0, rilasci: 0, ultimo: null };
  if (!('WakeLock' in window)) return;
  const orig = WakeLock.prototype.request;
  WakeLock.prototype.request = async function (tipo) {
    window.__wl.richieste++;
    const s = await orig.call(this, tipo);
    window.__wl.ultimo = s;
    s.addEventListener('release', () => { window.__wl.rilasci++; });
    return s;
  };
})();`;
const H1 = { tipo: 'tonda', lievito: 'fresco', impasto: 1000, idratazione: 65, tAmbiente: 20, tFrigo: 4, oreFrigo: 24, oreAmbiente: 4, puntata: { ore: 1, pieghe: 3, intervallo: 15 } };

export async function punto4(url) {
  const profilo = await mkdtemp(join(tmpdir(), 'c18w-'));
  const chrome = spawn(process.env.CHROMIUM ?? '/usr/bin/chromium', ['--remote-debugging-port=0', '--user-data-dir=' + profilo,
    '--ozone-platform=wayland', '--no-first-run', '--no-default-browser-check', '--window-size=420,800', 'about:blank'], { stdio: 'ignore' });
  const passi = [];
  let versioneChromium = null;
  try {
    let porta;
    for (let i = 0; i < 50 && !porta; i++) { await pausa(200); porta = (await readFile(join(profilo, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0]; }
    const v = await (await fetch(`http://127.0.0.1:${porta}/json/version`)).json();
    versioneChromium = v.Browser;
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r, { once: true }));
    let n = 0; const attese = new Map();
    ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && attese.has(d.id)) { attese.get(d.id)(d); attese.delete(d.id); } });
    const cdp = (method, params = {}, sessionId) => new Promise((r) => { const id = ++n; attese.set(id, r); ws.send(JSON.stringify({ id, method, params, sessionId })); });
    const { result: { targetInfos } } = await cdp('Target.getTargets');
    const guida = targetInfos.find((t) => t.type === 'page');
    const { result: { sessionId } } = await cdp('Target.attachToTarget', { targetId: guida.targetId, flatten: true });
    const valuta = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, sessionId)).result?.result?.value;
    await cdp('Page.enable', {}, sessionId);
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: STRUMENTO }, sessionId);
    await cdp('Page.navigate', { url }, sessionId); await pausa(2500);
    await valuta(`localStorage.setItem('impasto:in-corso', JSON.stringify({ inizio: Date.now(), ingressi: ${JSON.stringify(H1)} })); location.reload()`);
    await pausa(2500);
    const stato = async () => JSON.parse(await valuta("JSON.stringify({ r: window.__wl.richieste, ril: window.__wl.rilasci, attivo: !!window.__wl.ultimo && window.__wl.ultimo.released === false, vis: document.visibilityState, spunta: document.querySelector('#g-schermo').checked })"));
    const aspetta = async (cond, ms = 4000) => { const t0 = Date.now(); let s; do { s = await stato(); if (cond(s)) return s; await pausa(150); } while (Date.now() - t0 < ms); return s; };
    const altraScheda = async () => (await cdp('Target.createTarget', { url: 'about:blank', newWindow: false, background: false })).result.targetId;
    const torna = async (altra) => { await cdp('Target.activateTarget', { targetId: guida.targetId }); await cdp('Target.closeTarget', { targetId: altra }); };

    await valuta("document.querySelector('#g-schermo').click()");
    let s = await aspetta((s) => s.r === 1 && s.attivo); passi.push(['spunta', s]);
    verifica('4-spunta', s.r === 1 && s.attivo && s.spunta, JSON.stringify(s));
    let altra = await altraScheda();
    s = await aspetta((s) => s.vis === 'hidden' && s.ril >= 1); passi.push(['altra scheda', s]);
    verifica('4-nascosta', s.vis === 'hidden' && s.ril >= 1 && !s.attivo, JSON.stringify(s));
    await torna(altra);
    s = await aspetta((s) => s.vis === 'visible' && s.r === 2 && s.attivo); passi.push(['ritorno', s]);
    verifica('4-ritorno', s.vis === 'visible' && s.r === 2 && s.attivo, JSON.stringify(s));
    await valuta("document.querySelector('#g-schermo').click()");
    s = await aspetta((s) => !s.attivo); passi.push(['spunta tolta', s]);
    verifica('4-tolta', !s.attivo && !s.spunta, JSON.stringify(s));
    altra = await altraScheda();
    await aspetta((s) => s.vis === 'hidden');
    await torna(altra);
    await aspetta((s) => s.vis === 'visible');
    await pausa(1500);
    s = await stato(); passi.push(['ciclo dopo la spunta tolta', s]);
    verifica('4-ciclo', s.vis === 'visible' && s.r === 2 && !s.attivo, JSON.stringify(s));
    ws.close();
    return { ok: true, chromium: versioneChromium, sessione: process.env.XDG_SESSION_TYPE ?? '?', passi };
  } catch (e) {
    return { ok: String(e.message).slice(0, 300), chromium: versioneChromium, passi };
  } finally { chrome.kill(); await pausa(500); await rm(profilo, { recursive: true, force: true }); }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(await punto4(process.argv[2] ?? 'https://impasto-pizza.pages.dev/'), null, 1));
