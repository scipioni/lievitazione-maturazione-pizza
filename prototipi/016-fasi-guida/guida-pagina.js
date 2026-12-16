// Sezione «Guida» della pagina (P-016): legge gli ultimi valori che ui.js salva, avvia un impasto, segue l'orologio.
import { calcola } from './modello.js';
import { passi, stato, conto, ics } from './guida.js';

const K_ULTIMI = 'impasto:ultimi', K_CORSO = 'impasto:in-corso';
const variante = new URLSearchParams(location.search).get('variante') ?? '';
const $ = (s) => document.querySelector(s);
const memoria = {};
const leggi = (k) => { try { return JSON.parse(variante === 'senza-salvataggio' ? memoria[k] ?? 'null' : localStorage.getItem(k)); } catch { return null; } };
const scrivi = (k, v) => { const s = JSON.stringify(v); if (variante === 'senza-salvataggio') memoria[k] = s; else localStorage.setItem(k, s); };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ora = (ms) => new Intl.DateTimeFormat('it-IT', { weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(ms);

const sezione = $('#guida');
let lock = null;

function corrente() {
  const c = leggi(K_CORSO);
  if (!c) return null;
  try { return { ...c, passi: passi(calcola(c.ingressi).eventi, c.puntata, c.inizio, { variante: variante === 'ora-ingenua' ? 'ora-ingenua' : undefined }) }; }
  catch (e) { return { errore: e.message }; }
}

function avvia() {
  const ultimi = leggi(K_ULTIMI) ?? JSON.parse(localStorage.getItem(K_ULTIMI) ?? 'null');
  const ore = Number($('#g-puntata').value);
  const puntata = ore > 0 ? { ore, pieghe: Number($('#g-pieghe').value), intervallo: Number($('#g-intervallo').value) } : null;
  try { passi(calcola(ultimi).eventi, puntata, Date.now()); }
  catch (e) { $('#g-errore').textContent = e.message; return; }
  $('#g-errore').textContent = '';
  scrivi(K_CORSO, { inizio: Date.now(), ingressi: ultimi, puntata });  // un solo impasto in corso: il nuovo sostituisce il vecchio
  aggiorna();
}

function aggiorna() {
  const c = corrente(), vista = $('#g-vista');
  if (!c) { sezione.dataset.stato = 'nessuno'; vista.innerHTML = ''; return; }
  if (c.errore) { vista.textContent = c.errore; return; }
  const t = Date.now(), s = stato(c.passi, t), ps = c.passi;
  sezione.dataset.stato = s.tipo; sezione.dataset.indice = String(s.indice);
  sezione.dataset.passi = ps.map((q) => q.ms).join(',');
  const att = s.tipo === 'fase' ? ps[s.indice] : null, pros = s.tipo !== 'finito' ? ps[s.indice + 1] : null;
  vista.innerHTML = `
    <div class="rounded-2xl bg-basilico-50 p-4 ring-1 ring-basilico-200">
      <p class="text-xs font-medium uppercase text-basilico-700" id="g-fase">${s.tipo === 'prima' ? 'Non ancora iniziato' : s.tipo === 'finito' ? 'Finito' : esc(att.fase)}</p>
      <p class="mt-1 font-semibold text-stone-900" id="g-fare">${att ? esc(att.fare) : s.tipo === 'finito' ? 'Buona pizza!' : ''}</p>
      <p class="mt-1 text-sm text-stone-600" id="g-perche">${att ? esc(att.perche) : ''}</p>
      ${pros ? `<p class="mt-3 text-sm text-stone-800">Prossimo: <strong id="g-prossimo">${esc(pros.fare)}</strong> · ${ora(pros.ms)} · tra <strong id="g-conto" class="tabular-nums">${conto(s.mancano)}</strong></p>` : ''}
    </div>
    <ol class="mt-3 space-y-1 text-sm">${ps.map((q, k) => `
      <li data-k="${k}" ${s.tipo === 'fase' && k === s.indice ? 'data-corrente aria-current="step" class="rounded-lg bg-pomodoro-50 px-2 py-1 font-semibold"' : 'class="px-2 py-1 text-stone-600"'}>
        <span class="tabular-nums" data-ora>${ora(q.ms)}</span> · ${esc(q.fare)}</li>`).join('')}</ol>`;
}

async function schermo(attiva) {
  if (!attiva) { await lock?.release(); lock = null; sezione.dataset.wakelock = 'spento'; return; }
  try {
    lock = await navigator.wakeLock.request('screen');
    sezione.dataset.wakelock = 'attivo';
    lock.addEventListener('release', () => { sezione.dataset.wakelock = 'rilasciato'; });
  } catch (e) { sezione.dataset.wakelock = 'rifiutato: ' + e.name; }
}

$('#g-avvia').addEventListener('click', avvia);
$('#g-termina').addEventListener('click', () => { localStorage.removeItem(K_CORSO); delete memoria[K_CORSO]; aggiorna(); });
$('#g-calendario').addEventListener('click', () => {
  const c = corrente(); if (!c || c.errore) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics(c.passi, { id: 'impasto-' + c.inizio })], { type: 'text/calendar' }));
  a.download = 'impasto.ics'; a.click();
});
$('#g-schermo').addEventListener('change', (e) => schermo(e.target.checked));
if (variante === 'senza-timer') $('#g-vista').addEventListener('click', aggiorna);
else {
  setInterval(aggiorna, 15000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    aggiorna();
    if ($('#g-schermo').checked && (!lock || lock.released)) schermo(true);
  });
}
aggiorna();
