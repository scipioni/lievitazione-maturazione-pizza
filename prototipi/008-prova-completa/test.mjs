import { chromium } from '../007-pwa-offline/node_modules/playwright-core/index.mjs';
const URL = 'http://localhost:8766/';
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium' });
const ctx = await browser.newContext();
const page = await ctx.newPage();
await page.goto(URL);
await page.evaluate(() => navigator.serviceWorker.ready);
await page.reload();
await ctx.setOffline(true);
let falliti = 0; page.on('requestfailed', () => falliti++);
await page.reload();
const ctrl = await page.evaluate(() => !!navigator.serviceWorker.controller);
console.log('1. offline: controllata dal service worker', ctrl);

async function caso(tipo, g, idr, ta, hf, ha, tf = 4) {
  await page.selectOption('#tipo', tipo);
  for (const [id, v] of [['g', g], ['idr', idr], ['ta', ta], ['hf', hf], ['tf', tf], ['ha', ha]]) await page.fill('#' + id, String(v));
  await page.dispatchEvent('#ha', 'input');
  return page.evaluate(() => {
    const t = id => document.getElementById(id).textContent;
    const ev = Object.fromEntries([...document.querySelectorAll('#o-piano li')].map(l => [l.dataset.ev, +l.dataset.h]));
    return { lf: +document.body.dataset.lf, somma: +document.body.dataset.somma,
      testi: ['o-farina','o-acqua','o-sale','o-olio','o-fresco','o-secco','o-ist'].map(t), ev,
      avvisi: [...document.querySelectorAll('#o-avvisi li')].map(l => l.textContent) };
  });
}
const tutti = [];
const run = async (...a) => { const p = await caso(...a); tutti.push([a, p]); return p; };
const near = (a, b) => Math.abs(a - b) <= 1 + 1e-9;

// 3. dose tonda, De Santis M1–M9: [T amb, ore amb, ore frigo, dose, idratazione]
const DS = [[18,6,0,.38],[20,6,0,.29],[26,6,0,.15],[20,8,0,.21],[22,8,0,.16],[26,8,0,.11],[20,12,0,.13],[22,12,0,.10],
  [18,24,0,.07],[20,24,0,.06],[22,24,0,.04],[26,24,0,.03],
  [18,6,18,.27],[20,6,18,.21],[22,6,18,.16],[18,8,40,.16],[20,8,40,.12],[22,8,40,.10],[18,8,64,.13],[20,8,64,.10],[22,8,64,.08]];
let ok3 = 0, emax = 0; const stT = [];
for (const [ta, ha, hf, d] of DS) {
  const p = await run('tonda', 1000, hf ? 65 : 62, ta, hf, ha);
  const e = p.lf / d - 1; emax = Math.max(emax, Math.abs(e)); if (Math.abs(e) <= .25) ok3++;
  const atteso = hf ? hf : 0.5; stT.push(['DS ' + ta + '°/' + ha + 'h/frigo ' + hf, p.ev.staglio, atteso]);
}
console.log('3. tonda De Santis entro ±25%:', ok3 + '/21', 'errore max', (emax * 100).toFixed(1) + '%');
const a = await run('tonda', 1000, 62, 22, 0, 24), b = await run('tonda', 1000, 62, 23, 0, 8);
const s3a = a.lf >= .018 && a.lf <= .04, s3b = b.lf >= .083 && b.lf <= .22;
console.log('   24 h @ 22 °C:', a.lf.toFixed(3), '∈ 0,018–0,04', s3a, '| 8 h @ 23 °C:', b.lf.toFixed(3), '∈ 0,083–0,22', s3b);

// 4. dose teglia, N1, N2, T4 senza la fase prima del frigo
const TG = [['N1', 22, 5, 24, 5], ['N2', 21, 4, 24, 4], ['T4', 22, 3.5, 44, 4]];
let ok4 = 0;
for (const [n, ta, ha, hf, tf] of TG) {
  const p = await run('teglia', 1000, 80, ta, hf, ha, tf); const ok = p.lf >= .5 && p.lf <= 1.0; ok4 += ok;
  console.log('4. teglia', n, 'dose', p.lf.toFixed(2) + '%', ok ? 'dentro 0,5–1,0' : 'FUORI 0,5–1,0');
}

// 5. orari: [nome, frigo, ore amb, orario osservato dall'uscita]
const P4T = [['K3', 48, 6, .17], ['K5', 20, 5, 0], ['N1', 15, 6.5, 0], ['N2', 24, 5, 0], ['N3', 24, 4.5, 0], ['N4', 12, 7, 3], ['N15', 24, 4, 0]];
for (const [n, hf, ha, s] of P4T) { const p = await run('tonda', 1000, 65, 20, hf, ha); stT.push([n, p.ev.staglio, hf + s]); }
const SG = [['K4', 48, 6.5, .5], ['K8', 44, 3.5, 0], ['K10', 24, 4, .25], ['N20', 24, 2, 0], ['N23', 44, 3.5, 0], ['N24', 36, 4, 3], ['N25', 48, 4, .2], ['N1', 24, 5, 0], ['N2', 24, 4, 0]];
const stG = []; for (const [n, hf, ha, s] of SG) { const p = await run('teglia', 1000, 80, 20, hf, ha); stG.push([n, p.ev.staglio, hf + s]); }
const SE = [['K4', 48, 6.5, 1], ['K10', 24, 4, .5], ['N16', 24, 2.1, .6], ['N17', 20, 2, 1], ['N18', 24, 2, 0], ['N24', 36, 4, 0], ['N26', 48, 1.5, .5]];
const seG = []; for (const [n, hf, ha, s] of SE) { const p = await run('teglia', 1000, 80, 20, hf, ha); seG.push([n, p.ev.stesura, hf + ha - s]); }
const quota = (nome, L) => { const ko = L.filter(([, m, o]) => !near(m, o)); const q = (L.length - ko.length) / L.length;
  console.log('5. ' + nome + ':', (L.length - ko.length) + '/' + L.length, (q * 100).toFixed(0) + '%', q >= .8 ? '≥ 80%' : '< 80%',
    ko.length ? '— fuori: ' + ko.map(([n, m, o]) => n + ' (modello ' + m + ', fonte ' + o + ')').join('; ') : ''); return q >= .8; };
const q1 = quota('staglio tonda', stT), q2 = quota('staglio teglia', stG), q3 = quota('stesura teglia', seG);

// 2. piano completo
const ok2 = tutti.filter(([a, p]) => p.testi.every(t => /\d/.test(t)) && Math.abs(p.somma - a[1]) <= 1 &&
  'uscita dal frigo' in p.ev && 'staglio' in p.ev && 'forno' in p.ev && (a[0] === 'tonda' || 'stesura' in p.ev)).length;
console.log('2. piano completo:', ok2 + '/' + tutti.length, 'casi');
console.log('1. offline: richieste fallite', falliti, '| casi calcolati', tutti.length);
const ex = tutti.find(([a]) => a[0] === 'teglia')[1];
console.log('esempio (teglia N1):', ex.testi.join(' | '), JSON.stringify(ex.ev), ex.avvisi.join('; '));
const tutto = ctrl && falliti === 0 && ok2 === tutti.length && ok3 === 21 && s3a && s3b && ok4 === 3 && q1 && q2 && q3;
console.log('ESITO punti 1–5:', tutto ? 'tutti soddisfatti' : 'NON tutti soddisfatti');
await browser.close();
