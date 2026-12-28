// Sezione «Simulatore» (P-021): riceve ingressi e risultato da ui.js a ogni ricalcolo.
import { proponi, simula, volume, cuore } from './simulatore.js';
const $ = (s) => document.querySelector(s);
const NOMI = { fresco: 'lievito fresco', secco: 'lievito secco attivo', istantaneo: 'lievito istantaneo' };
const num = (x, d) => x.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
const hm = (min) => { const h = Math.floor(min / 60), m = min % 60; return [h ? h + ' h' : '', m ? m + ' min' : ''].filter(Boolean).join(' ') || '0 min'; };
let ultimo = null, sim = null;

function orario(ore) {
  const d = new Date(ultimo.inizio.getTime() + Math.round(ore * 60) * 60000);
  const g = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(ultimo.inizio).setHours(0, 0, 0, 0)) / 86400000);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + (g ? ' +' + g + ' g' : '');
}
const mostra = (id, si) => $(id).classList.toggle('hidden', !si);
const gradi = ([a, b]) => num(a, 1) + '–' + num(b, 1) + ' °C';

function rendiVolume() {
  const ore = +$('#s-ora').value / 60, v = volume(sim, ore);
  $('#s-ora-testo').textContent = orario(ore);
  $('#s-volume').textContent = v.min > 2 ? 'più del doppio' : v.max > 2 ? 'da ' + num(v.min, 2) + '× a più del doppio' : 'da ' + num(v.min, 2) + '× a ' + num(v.max, 2) + '×';
}
function rendiOre() {
  const { i, r } = ultimo, testo = $('#s-grammi').value.trim().replace(',', '.');
  const g = /^[0-9]*[.]?[0-9]+$|^[0-9]+[.]$/.test(testo) ? +testo : NaN;
  sim = simula(r, i.lievito, g, g === ultimo.proposti);
  const ok = !sim.motivo;
  $('#s-motivo').textContent = ok ? '' : 'Scrivi quanti grammi di lievito pesi (più di zero): senza, non c\'è un\'ora da simulare.';
  mostra('#s-motivo', !ok); mostra('#s-ore', ok); mostra('#s-campo', ok && sim.fuoriCampo);
  if (!ok) return;
  $('#s-pronta').textContent = orario(sim.pronta);
  $('#s-fascia').textContent = 'tra ' + orario(sim.fascia[0]) + ' e ' + orario(sim.fascia[1]);
  mostra('#s-causa', !!sim.causa);
  $('#s-causa').textContent = !sim.causa ? '' : hm(Math.abs(sim.scarto)) + (sim.scarto > 0 ? ' dopo l\'ora' : ' prima dell\'ora') + ' del forno: '
    + (sim.causa === 'arrotondamento' ? 'è l\'arrotondamento dei grammi alla precisione della bilancia.' : 'hai cambiato i grammi di lievito.');
  const s = $('#s-ora');
  s.max = String(Math.ceil(Math.max(sim.pronta * 1.5, sim.forno) * 60));
  s.value = String(Math.round(sim.forno * 60));
  rendiVolume();
}
function rendi({ detail }) {
  ultimo = detail;
  mostra('#s-corpo', !detail.errore && detail.r.ingressi.tipo === 'tonda');
  mostra('#s-teglia', !detail.errore && detail.r.ingressi.tipo === 'teglia');
  if (detail.errore || detail.r.ingressi.tipo !== 'tonda') return;
  const { i, r } = detail, g = r.grammi[i.lievito];
  detail.proposti = proponi(g);
  $('#s-lievito').textContent = NOMI[i.lievito];
  $('#s-grammi').value = num(detail.proposti, g < 1 ? 2 : 1);
  $('#s-tenuta').textContent = 'Farina consigliata W ' + r.farinaW.min + '–' + r.farinaW.max + ' (indicativo): una più debole può cedere prima.'
    + (r.farinaW.oltre ? ' Il programma è oltre la scala delle farine.' : '');
  const c = cuore(r);
  $('#s-cuore-staglio').textContent = gradi(c.staglio);
  $('#s-cuore-forno').textContent = gradi(c.forno);
  rendiOre();
}
document.addEventListener('impasto:calcolo', rendi);
$('#s-grammi').addEventListener('input', rendiOre);
$('#s-ora').addEventListener('input', rendiVolume);
