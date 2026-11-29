import { calcola, TIPI } from './modello.js';

const $ = (s) => document.querySelector(s);
const CAMPI = ['impasto', 'idratazione', 'oreFrigo', 'oreAmbiente', 'tAmbiente', 'tFrigo'];
const K_ULTIMI = 'impasto:ultimi';
const K_PREF = 'impasto:preferite';
const PREDEFINITI = { tipo: 'tonda', impasto: 1000, idratazione: 65, oreFrigo: 12, oreAmbiente: 6, tAmbiente: 20, tFrigo: 4 };
const adesso = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

// --- storage con ripiego in memoria (D12) ---
const memoria = {};
let storageOk = true;
try { localStorage.setItem('impasto:prova', '1'); localStorage.removeItem('impasto:prova'); } catch { storageOk = false; }
const leggi = (k, def) => {
  try { const v = storageOk ? localStorage.getItem(k) : memoria[k]; return v == null ? def : JSON.parse(v); } catch { return def; }
};
const scrivi = (k, v) => {
  const s = JSON.stringify(v);
  if (storageOk) { try { localStorage.setItem(k, s); return; } catch { storageOk = false; } }
  memoria[k] = s;
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num1 = (x) => x.toLocaleString('it-IT', { maximumFractionDigits: 1 });
const num = (x, d = 0) => x.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });

function tipo() { return document.querySelector('input[name="tipo"]:checked').value; }

function ingressi() {
  const i = { tipo: tipo() };
  for (const c of CAMPI) i[c] = parseFloat(String($('#' + c).value).replace(',', '.'));
  return i;
}

function imposta(i) {
  document.querySelector(`input[name="tipo"][value="${i.tipo}"]`).checked = true;
  for (const c of CAMPI) if (i[c] != null) $('#' + c).value = i[c];
}

function fine(ore) {
  const v = $('#inizio').value;
  if (!v) return 'dopo ' + num1(ore) + ' h';
  const [hh, mm] = v.split(':').map(Number);
  const d = new Date(); d.setHours(hh, mm, 0, 0); d.setMinutes(d.getMinutes() + Math.round(ore * 60));
  const oggi = new Date(); oggi.setHours(0, 0, 0, 0);
  const g = Math.round((new Date(d).setHours(0, 0, 0, 0) - oggi) / 86400000);
  const giorno = g === 0 ? 'oggi' : g === 1 ? 'domani' : g === 2 ? 'dopodomani'
    : new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'short' }).format(d);
  return giorno + ' alle ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function orario(ore) {
  const v = $('#inizio').value;
  if (!v) {
    const h = Math.floor(ore), m = Math.round((ore - h) * 60);
    return ore === 0 ? 'inizio' : '+' + h + ' h' + (m ? ' ' + String(m).padStart(2, '0') + ' min' : '');
  }
  const [hh, mm] = v.split(':').map(Number);
  const tot = hh * 60 + mm + Math.round(ore * 60);
  const giorni = Math.floor(tot / 1440), resto = tot % 1440;
  const hm = String(Math.floor(resto / 60)).padStart(2, '0') + ':' + String(resto % 60).padStart(2, '0');
  return hm + (giorni ? ` <span class="text-xs font-medium text-pomodoro-600">+${giorni} g</span>` : '');
}

const ICONE = { impasto: '🥣', uscita: '❄️', staglio: '✂️', stesura: '🫓', forno: '🔥' };

function rendi() {
  const i = ingressi();
  scrivi(K_ULTIMI, i);
  let r;
  try { r = calcola(i); } catch (e) {
    $('#fine').textContent = '—';
    $('#errore').textContent = e.message;
    $('#errore').classList.remove('hidden');
    $('#risultati').classList.add('hidden');
    return;
  }
  $('#errore').classList.add('hidden');
  $('#risultati').classList.remove('hidden');
  $('#fine').textContent = fine(r.eventi[r.eventi.length - 1].ore);
  const g = r.grammi, p = r.percentuali;
  document.body.dataset.lievito = p.lievito;
  const riga = (nome, val, pct) => `
    <div class="flex items-baseline justify-between py-2.5">
      <dt class="text-stone-600">${nome} <span class="text-xs text-stone-400">${pct}</span></dt>
      <dd class="text-xl font-bold tabular-nums text-stone-900" data-ing="${esc(nome.toLowerCase())}">${val}</dd>
    </div>`;
  $('#ingredienti').innerHTML =
    riga('Farina', num(g.farina) + ' g', '') +
    riga('Acqua', num(g.acqua) + ' g', num(p.idratazione) + '%') +
    riga('Sale', num(g.sale, 1) + ' g', num(p.sale, 1) + '%') +
    (g.olio > 0 ? riga('Olio', num(g.olio, 1) + ' g', num(p.olio, 1) + '%') : '');
  const lv = (nome, val, id) => `
    <div class="rounded-xl bg-white/80 px-1 py-2">
      <dt class="text-[11px] font-medium text-stone-500">${nome}</dt>
      <dd class="text-lg font-bold tabular-nums text-basilico-600" id="${id}">${num(val, 1)} g</dd>
    </div>`;
  $('#lieviti').innerHTML = lv('Fresco', g.fresco, 'l-fresco') + lv('Secco attivo', g.secco, 'l-secco') + lv('Istantaneo', g.istantaneo, 'l-ist');
  $('#programma').innerHTML = r.eventi.map((e, k) => `
    <li class="relative flex gap-3 pb-4 last:pb-0" data-ev="${e.codice}" data-ore="${e.ore}">
      ${k < r.eventi.length - 1 ? '<span class="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-0.5 bg-farina-200"></span>' : ''}
      <span class="flex size-10 shrink-0 items-center justify-center rounded-full ${e.codice === 'forno' ? 'bg-pomodoro-500' : 'bg-farina-100'} text-lg">${ICONE[e.codice]}</span>
      <div class="pt-1">
        <p class="font-semibold text-stone-900">${esc(e.nome)}</p>
        <p class="text-sm tabular-nums text-stone-500">${orario(e.ore)}</p>
      </div>
    </li>`).join('');
  $('#avvisi').innerHTML = r.avvisi.map((a) => `
    <li class="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200" data-avviso="${a.codice}">
      <span aria-hidden="true">⚠️</span><span>${esc(a.testo)}</span>
    </li>`).join('');
}

// --- preferite ---
function preferite() { return leggi(K_PREF, []); }
function rendiPreferite() {
  const lista = preferite();
  $('#preferite').innerHTML = lista.length ? lista.map((r, k) => `
    <li class="flex items-center gap-2">
      <button type="button" data-carica="${k}" class="flex min-h-12 flex-1 flex-col items-start justify-center rounded-xl bg-farina-50 px-4 py-2 text-left ring-1 ring-farina-200 transition hover:bg-farina-100 active:scale-[0.99]">
        <span class="font-semibold text-stone-800">${esc(r.nome)}</span>
        <span class="text-xs text-stone-500">${esc(TIPI[r.ingressi.tipo]?.nome ?? '')} · ${num(r.ingressi.impasto)} g · ${num1(r.ingressi.oreFrigo)} h frigo + ${num1(r.ingressi.oreAmbiente)} h</span>
      </button>
      <button type="button" data-elimina="${k}" aria-label="Elimina ${esc(r.nome)}" class="flex size-12 shrink-0 items-center justify-center rounded-xl text-stone-400 transition hover:bg-pomodoro-50 hover:text-pomodoro-600">✕</button>
    </li>`).join('') : '<li class="text-sm text-stone-400">Nessuna ricetta salvata.</li>';
}

$('#salva').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const nome = $('#nome').value.trim();
  if (!nome) { $('#nome').focus(); return; }
  const lista = preferite().filter((r) => r.nome !== nome);
  lista.unshift({ nome, ingressi: ingressi(), salvata: new Date().toISOString() });
  scrivi(K_PREF, lista);
  $('#nome').value = '';
  rendiPreferite();
});
$('#preferite').addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b) return;
  const lista = preferite();
  if (b.dataset.carica != null) { const r = lista[+b.dataset.carica]; imposta(r.ingressi); rendi(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  if (b.dataset.elimina != null) { lista.splice(+b.dataset.elimina, 1); scrivi(K_PREF, lista); rendiPreferite(); }
});

document.querySelectorAll('input[name="tipo"]').forEach((el) => el.addEventListener('change', () => {
  $('#idratazione').value = TIPI[tipo()].idratazione;
  rendi();
}));
$('#modulo').addEventListener('input', rendi);

if (!storageOk) {
  $('#nota-storage').textContent = 'Il browser non permette di salvare: le ricette restano solo fino alla chiusura della pagina.';
  $('#nota-storage').classList.remove('hidden');
}
$('#predefiniti').addEventListener('click', () => { imposta(PREDEFINITI); rendi(); });
imposta(leggi(K_ULTIMI, null) ?? PREDEFINITI);
$('#inizio').value = adesso();
rendi();
rendiPreferite();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
