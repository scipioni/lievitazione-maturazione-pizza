import { calcola, TIPI, puntataProposta, grammiDaPesare } from './modello.js';
import { simula, volume, cuore, curvaCuore, lavoro } from './simulatore.js';
import { graficiTempo, barra, programmaInScala } from './grafici.js';
import { passi, stato as statoGuida, conto, ics } from './guida.js';
import { Sincronia } from './sincronia.js';
import { ricetta, salva, osservazione, erroreStimato, riepilogo, classifica, esportaJSON, esportaCSV, importa, ESITI, LIEVITI, elenco, aggiungiOsservazione, eliminaOsservazione, eliminaRicetta } from './ricette.js';

const $ = (s) => document.querySelector(s);
const CAMPI = ['impasto', 'idratazione', 'tAmbiente', 'tFrigo']; // le ore di frigo e di ambiente vengono dall'ora del forno e dallo slider (C13)
const CAMPI_W = ['w1', 'w2']; // W delle due farine: facoltativi (D20)
const VERSIONE = { n: 18, data: '2026-12-29' }; // n = numero della cache in sw.js (lo controlla un test)
const K_ULTIMI = 'impasto:ultimi';
const K_PREF = 'impasto:preferite';
const K_SYNC = 'impasto:sync';
const K_ACCOUNT = 'impasto:account';
const K_CORSO = 'impasto:in-corso';  // impasto della guida (C17, D22): solo in questo browser, mai sincronizzato
const ORA_SERA = '20:00';         // ora del forno proposta alla prima apertura e dai valori predefiniti
const PASSO = 0.25;               // lo slider sposta l'uscita dal frigo di 15 min
const PREDEFINITI = { tipo: 'tonda', lievito: 'fresco', impasto: 1000, idratazione: 65, oreFrigo: 12, oreAmbiente: 6, tAmbiente: 20, tFrigo: 4 };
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
// grammi di lievito da pesare, con i decimali che servono (D27)
const decimaliLievito = (g) => (grammiDaPesare(g) < 1 ? 2 : 1);
const numLievito = (g) => num(grammiDaPesare(g), decimaliLievito(g));

function tipo() { return document.querySelector('input[name="tipo"]:checked').value; }

const lievitoScelto = () => document.querySelector('input[name="lievito"]:checked').value;

// --- ora del forno e maturazione (C13): ore di frigo e di ambiente ricavate dagli orari ---
let oreAmbienteScelte = 6; // ultima scelta dello slider; si accorcia solo se il tempo totale non basta
// campi orari di testo, sempre a 24 ore: type="time" segue la lingua del browser e può mostrare AM/PM
/** «20:35», «8.05» o «2035» → «HH:MM»; a fine scrittura anche «835» e «8». null se non è un'ora. */
function leggiOra(testo, finita = false) {
  const t = testo.trim(), m = /^(\d{1,2})[:.,](\d{2})$/.exec(t) ?? /^(\d{2})(\d{2})$/.exec(t) ?? (finita ? /^(\d)(\d{2})$/.exec(t) ?? /^(\d{1,2})()$/.exec(t) : null);
  if (!m || +m[1] > 23 || +m[2] > 59) return null;
  return m[1].padStart(2, '0') + ':' + (m[2] || '00');
}
/** Ora del campo: '' se vuoto; mentre si scrive vale l'ultima ora valida. */
function oraScritta(id) {
  const c = $('#' + id);
  if (!c.value.trim()) return '';
  const o = leggiOra(c.value);
  if (o) c.dataset.ora = o;
  return o ?? c.dataset.ora ?? '';
}
for (const id of ['inizio', 'ora-forno']) {
  const c = $('#' + id);
  c.addEventListener('focus', () => c.select());
  c.addEventListener('input', () => { if (/^\d{4}$/.test(c.value)) c.value = leggiOra(c.value) ?? c.value; }); // i due punti li mette la pagina
  // prima del ricalcolo del modulo: l'ora in ordine, o l'ultima valida se non si legge
  c.addEventListener('change', () => { if (c.value.trim()) c.value = leggiOra(c.value, true) ?? c.dataset.ora ?? ''; else if (id === 'ora-forno') c.value = ORA_SERA; });
}
const hm = (s, def) => (s || def).split(':').map(Number);
function inizioData() { const [h, m] = hm(oraScritta('inizio'), adesso()); const d = new Date(); d.setHours(h, m, 0, 0); return d; }
const oggiMezzanotte = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
function fornoData() {
  const d = oggiMezzanotte(); d.setDate(d.getDate() + Number($('#giorno').value || 0));
  const [h, m] = hm(oraScritta('ora-forno'), ORA_SERA); d.setHours(h, m, 0, 0); return d;
}
const nomeGiorno = (g, d) => g === 0 ? 'Oggi' : g === 1 ? 'Domani' : g === 2 ? 'Dopodomani'
  : new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'short' }).format(d).replace(/^./, (c) => c.toUpperCase());
function opzioniGiorni(n) {
  const sel = $('#giorno'), v = sel.value;
  n = Math.max(8, n);
  if (sel.options.length === n && sel.dataset.oggi === String(oggiMezzanotte().getTime())) return;
  sel.innerHTML = Array.from({ length: n }, (_, g) => { const d = oggiMezzanotte(); d.setDate(d.getDate() + g); return `<option value="${g}">${esc(nomeGiorno(g, d))}</option>`; }).join('');
  sel.dataset.oggi = String(oggiMezzanotte().getTime());
  sel.value = v && +v < n ? v : '0';
}
/** Porta il giorno e l'ora del forno a una data (minuti interi). */
function fissaForno(d) {
  const g = Math.round((new Date(d).setHours(0, 0, 0, 0) - oggiMezzanotte()) / 86400000);
  opzioniGiorni(g + 1);
  $('#giorno').value = String(Math.max(0, g));
  $('#ora-forno').value = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
/** Il primo forno alle 20:00 che lascia almeno `ore` dall'impasto. */
function fornoSera(ore) {
  const d = inizioData(); const [h, m] = hm(ORA_SERA); d.setHours(h, m, 0, 0);
  while ((d - inizioData()) / 3600000 < ore) d.setDate(d.getDate() + 1);
  return d;
}
/** Tempo totale, ore di ambiente (multiplo di 15 min, entro il totale) e di frigo. */
function tempi() {
  const totale = Math.round((fornoData() - inizioData()) / 60000) / 60;
  let ambiente = Math.min(oreAmbienteScelte, Math.floor(totale / PASSO) * PASSO);
  if (totale - ambiente < PASSO) ambiente = totale; // meno di 15 min di frigo: niente frigo
  return { totale, ambiente: Math.max(0, ambiente), frigo: Math.max(0, Math.round((totale - ambiente) * 60) / 60) };
}
const durata = (ore) => { const h = Math.floor(ore + 1e-9), m = Math.round((ore - h) * 60); return h + ' h' + (m ? ' ' + String(m).padStart(2, '0') : ''); };

function ingressi() {
  const i = { tipo: tipo(), lievito: lievitoScelto() };
  for (const c of CAMPI) i[c] = parseFloat(String($('#' + c).value).replace(',', '.'));
  const t = tempi();
  i.oreFrigo = t.frigo; i.oreAmbiente = t.ambiente;
  for (const c of CAMPI_W) { const v = parseFloat($('#' + c).value); if (Number.isFinite(v)) i[c] = v; }
  // puntata (D23): solo se accesa e con il frigo; senza frigo i campi restano per quando il frigo torna
  if ($('#puntata-attiva').checked && t.frigo > 0) {
    const n = (id) => parseFloat(String($('#' + id).value).replace(',', '.'));
    i.puntata = { ore: n('puntata-ore'), pieghe: n('puntata-pieghe'), intervallo: n('puntata-intervallo') };
  }
  return i;
}

function mettiPuntata(p) {
  $('#puntata-ore').value = String(p.ore);
  $('#puntata-pieghe').value = String(p.pieghe);
  $('#puntata-intervallo').value = String(p.intervallo);
}

/** forno: 'esatto' = ora del forno = impasto + ore della ricetta; 'sera' = primo forno alle 20:00 che le contiene. */
function imposta(i, forno = 'esatto') {
  document.querySelector(`input[name="tipo"][value="${i.tipo}"]`).checked = true;
  for (const c of CAMPI) if (i[c] != null) $('#' + c).value = i[c];
  if (Number.isFinite(i.oreFrigo) && Number.isFinite(i.oreAmbiente)) {
    oreAmbienteScelte = i.oreAmbiente;
    const ore = i.oreFrigo + i.oreAmbiente;
    fissaForno(forno === 'sera' ? fornoSera(ore) : new Date(inizioData().getTime() + Math.round(ore * 60) * 60000));
  }
  for (const c of CAMPI_W) $('#' + c).value = i[c] ?? '';
  if (i.w1 != null || i.w2 != null) $('#due-farine').open = true;
  const l = document.querySelector(`input[name="lievito"][value="${i.lievito ?? 'fresco'}"]`);
  if (l) l.checked = true;
  const p = i.puntata && typeof i.puntata === 'object' ? i.puntata : null;
  $('#puntata-attiva').checked = !!p;
  if (p) { mettiPuntata(p); $('#puntata').open = true; }
}

/** Istante di un evento: impasto + ore reali, così gli orari restano giusti attraverso il cambio dell'ora (C15). */
const istanteDopo = (ore) => new Date(inizioData().getTime() + Math.round(ore * 60) * 60000);
/** Giorni di calendario fra due date locali (un giorno di 23 o 25 h resta un giorno). */
const giorniFra = (a, b) => Math.round((new Date(b).setHours(0, 0, 0, 0) - new Date(a).setHours(0, 0, 0, 0)) / 86400000);
const oraMinuti = (d) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');

function fine(ore) {
  const v = oraScritta('inizio');
  if (!v) return 'dopo ' + num1(ore) + ' h';
  const d = istanteDopo(ore);
  const g = giorniFra(new Date(), d);
  const giorno = g === 0 ? 'oggi' : g === 1 ? 'domani' : g === 2 ? 'dopodomani'
    : new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'short' }).format(d);
  return giorno + ' alle ' + oraMinuti(d);
}

function orario(ore) {
  const v = oraScritta('inizio');
  if (!v) {
    const h = Math.floor(ore), m = Math.round((ore - h) * 60);
    return ore === 0 ? 'inizio' : '+' + h + ' h' + (m ? ' ' + String(m).padStart(2, '0') + ' min' : '');
  }
  const d = istanteDopo(ore), giorni = giorniFra(inizioData(), d);
  return oraMinuti(d) + (giorni ? ` <span class="text-xs font-medium text-pomodoro-600">+${giorni} g</span>` : '');
}

const ICONE = { impasto: '🥣', frigo: '🧊', uscita: '❄️', staglio: '✂️', stesura: '🫓', accensione: '🌡️', forno: '🔥' };

function rendiMaturazione(t) {
  const s = $('#maturazione');
  s.max = String(Math.max(0, t.totale));
  s.value = String(t.ambiente);
  const quota = t.totale > 0 ? (100 * t.frigo) / t.totale : 0;
  s.style.setProperty('--frigo', quota.toFixed(2) + '%');
  $('#ore-frigo').textContent = durata(t.frigo);
  $('#ore-ambiente').textContent = durata(t.ambiente);
  const blocco = $('#maturazione-blocco');
  blocco.dataset.frigo = String(t.frigo); blocco.dataset.ambiente = String(t.ambiente);
  const senza = t.frigo === 0;
  $('#uscita-titolo').textContent = senza ? 'Niente frigo' : 'Togli dal frigo';
  $('#uscita').textContent = senza ? 'tutta la lievitazione a temperatura ambiente' : fine(t.frigo);
  $('#puntata-attiva').disabled = senza;
  $('#puntata-nota').classList.toggle('hidden', !senza);
  $('#puntata-campi').disabled = senza || !$('#puntata-attiva').checked;
  s.setAttribute('aria-valuetext', senza ? 'niente frigo' : 'togli dal frigo ' + fine(t.frigo) + ', ' + durata(t.frigo) + ' di frigo e ' + durata(t.ambiente) + ' di ambiente');
}

// --- simulatore (I5, D24, D26, D27, D29): dai grammi pesati; non cambia il piano e non si salva ---
const sim = { r: null, chiave: null, esito: null }; // chiave: ingressi dell'ultimo calcolo riuscito, senza i W
const mostra = (sel, si) => $(sel).classList.toggle('hidden', !si);
const grammiScritti = () => { const t = $('#s-grammi').value.trim().replace(',', '.'); return /^(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN; };
const oreMinuti = (min) => [Math.floor(min / 60) ? Math.floor(min / 60) + ' h' : '', min % 60 ? (min % 60) + ' min' : ''].filter(Boolean).join(' ');

const x2 = (n) => num(n, 2) + '×';
const testoVolume = (v) => (v.min > 2 ? 'più del doppio' : 'da ' + x2(v.min) + ' a ' + (v.max > 2 ? 'più del doppio' : x2(v.max)));
const gradi = ([a, b]) => num(a, 1) + '–' + num(b, 1) + ' °C';
function rendiVolume() {
  const minuti = Number($('#s-ora').value), v = volume(sim.esito, minuti), teglia = sim.esito.staglio != null;
  $('#s-ora-testo').innerHTML = orario(minuti / 60);
  $('#s-volume').textContent = testoVolume(v);
  mostra('#s-volume-rif', teglia);
  $('#s-volume-rif').textContent = !teglia ? '' : v.panetti ? 'Panetti, rispetto allo staglio; il gas tolto dalla stesura non è contato.' : 'Massa intera, rispetto a fine impasto.';
  muoviGrafici?.(minuti);
  $('#s-ora').setAttribute('aria-valuetext', $('#s-ora-testo').textContent + ', ' + $('#s-volume').textContent);
}
function rendiGrammi() {
  const s = sim.esito = simula(sim.r, sim.r.ingressi.lievito, grammiScritti());
  mostra('#s-motivo', !s); mostra('#s-ore', s); mostra('#s-campo', s?.fuoriCampo);
  if (!s) { disegnaTempo(); return; }
  $('#s-pronta').innerHTML = orario(s.pronta / 60);
  $('#s-fascia').innerHTML = 'tra ' + orario(s.fascia[0] / 60) + ' e ' + orario(s.fascia[1] / 60);
  mostra('#s-causa', s.causa);
  $('#s-causa').textContent = !s.causa ? '' : oreMinuti(Math.abs(s.scarto)) + (s.scarto > 0 ? " dopo l'ora" : " prima dell'ora") + ' del forno: '
    + (s.causa === 'grammi' ? 'hai cambiato i grammi di lievito.' : "è l'arrotondamento dei grammi alla precisione della bilancia.");
  // il cursore non si sposta: il massimo non scende sotto il valore attuale, altrimenti il browser lo taglia
  const c = $('#s-ora');
  c.max = String(Math.max(s.forno, Number(c.value), Math.min(Math.ceil(s.pronta * 1.5), s.forno + 72 * 60)));
  rendiVolume();
  disegnaTempo();
}
/** r = risultato di calcola, oppure null con ingressi non validi. */
function rendiSimulatore(r) {
  mostra('#simulatore', r);
  if (!r) return;
  const { w1, w2, ...ingr } = r.ingressi, chiave = JSON.stringify(ingr), nuovo = chiave !== sim.chiave, teglia = ingr.tipo === 'teglia';
  sim.r = r; sim.chiave = chiave;
  mostra('#s-corpo', true); mostra('#s-teglia', teglia);
  if (nuovo) {
    $('#s-lievito').textContent = 'lievito ' + LIEVITI[ingr.lievito].toLowerCase();
    $('#s-grammi').value = numLievito(r.grammi[ingr.lievito]);
    const c = $('#s-ora'), forno = String(Math.round((ingr.oreFrigo + ingr.oreAmbiente) * 60));
    c.max = forno; c.value = forno;
    $('#s-tenuta').textContent = `Farina consigliata W ${r.farinaW.min}–${r.farinaW.max} (indicativo): una più debole può cedere prima.` + (r.farinaW.oltre ? ' Il programma è oltre la scala delle farine.' : '');
    $('#s-pronta-che').textContent = teglia ? 'Impasto pronto per il forno alle' : 'Impasto pronto, cioè raddoppiato, alle';
    $('#s-cuore-quando').textContent = teglia ? 'alla stesura' : 'al forno';
    $('#s-campo-dose').textContent = teglia ? '0,11–1,44' : '0,03–0,4';
    const t = cuore(r);
    sim.curva = null; // la curva del cuore si calcola solo se il grafico si vede
    $('#s-cuore-staglio').textContent = gradi(t.staglio);
    $('#s-cuore-forno').textContent = gradi(t.forno ?? t.stesura);
  }
  rendiGrammi();
}

// --- grafici (D30): il programma in scala sempre, gli altri solo da 1024 px in su (sotto non si calcolano) ---
const largo = matchMedia('(min-width: 64rem)');
let muoviGrafici = null;
const giornoBreve = new Intl.DateTimeFormat('it-IT', { weekday: 'short', day: 'numeric' });
const quando = (minuti) => { if (!oraScritta('inizio')) return orario(minuti / 60); const d = istanteDopo(minuti / 60); return giornoBreve.format(d) + ', ' + oraMinuti(d); };
/** Tacche a ore tonde dell'orologio; senza ora d'impasto, ore dall'inizio. */
function tacche(max) {
  const ore = max / 60, passo = [3, 6, 12, 24, 48].find((p) => ore / p <= 9) ?? 96, out = [];
  if (!oraScritta('inizio')) { for (let h = 0; h <= ore; h += passo) out.push({ m: h * 60, testo: '+' + h + ' h' }); return out; }
  const da = inizioData(), d = new Date(da); d.setHours(0, 0, 0, 0);
  for (let m = (d - da) / 60000; m <= max; d.setHours(d.getHours() + passo), m = (d - da) / 60000)
    if (m >= 0) { const notte = d.getHours() === 0; out.push({ m, testo: notte ? giornoBreve.format(d) : oraMinuti(d), forte: notte }); }
  return out;
}
const NOMI_BREVI = { frigo: 'In frigo', uscita: 'Fuori dal frigo', staglio: 'Staglio', stesura: 'Stesura', forno: 'Forno' };
function disegnaTempo() {
  muoviGrafici = null;
  if (!largo.matches || !sim.r || !sim.esito) { for (const id of ['#gr-volume', '#gr-cuore', '#gr-righe']) $(id).replaceChildren(); return; }
  const r = sim.r, s = sim.esito, i = r.ingressi, max = Number($('#s-ora').max), teglia = s.staglio != null;
  const curva = sim.curva ??= curvaCuore(r);
  const tratto = (da, a, massa) => Array.from({ length: 91 }, (_, k) => { const m = da + ((a - da) * k) / 90; return { m, ...volume(s, m, massa) }; });
  const p = (i.puntata?.ore ?? 0) * 60, f = i.oreFrigo * 60;
  const cuoreA = (m) => { const k = curva.findIndex((c) => c.m >= m - 0.5); return k < 0 ? null : [curva[k].min, curva[k].max]; };
  // staglio all'uscita dal frigo: una sola etichetta
  const ev = r.eventi.filter((e) => NOMI_BREVI[e.codice] && !(e.codice === 'uscita' && r.eventi.some((x) => x.codice === 'staglio' && x.ore === e.ore)));
  muoviGrafici = graficiTempo($('#gr-volume'), $('#gr-cuore'), {
    max, tacche: tacche(max), pronta: s.pronta, fascia: s.fascia, scelta: Number($('#s-ora').value), cuore: curva,
    volume: teglia && s.staglio > 0 ? [tratto(0, s.staglio, true), tratto(s.staglio, max)] : [tratto(0, max)],
    fasi: [{ da: 0, a: f ? p : max, tipo: 'ambiente' }, { da: p, a: f, tipo: 'frigo' }, { da: f || max, a: max, tipo: 'ambiente' }],
    eventi: ev.map((e) => ({ m: e.ore * 60, icona: ICONE[e.codice], nome: NOMI_BREVI[e.codice] })),
    nomeVolume: 'Volume nel tempo, fascia tra 1 e 2 volte: ' + $('#s-pronta-che').textContent + ' ' + $('#s-pronta').textContent,
    nomeCuore: 'Temperatura al cuore nel tempo: allo staglio ' + $('#s-cuore-staglio').textContent + ', ' + $('#s-cuore-quando').textContent + ' ' + $('#s-cuore-forno').textContent,
    leggi: (m) => {
      const v = volume(s, m), c = cuoreA(m);
      return { quando: quando(m), valori: [['gr-c-volume', testoVolume(v), teglia ? (v.panetti ? 'panetti' : 'massa') : 'volume'], ...(c ? [['gr-c-cuore', gradi(c), 'al cuore']] : [])] };
    },
    scegli: (m) => { $('#s-ora').value = String(m); rendiVolume(); },
  });
  $('#gr-volume-rif').textContent = teglia ? 'massa fino allo staglio, poi panetti rispetto allo staglio' : 'rispetto a fine impasto';
  $('#gr-righe').innerHTML = ev.map((e) => { const m = Math.round(e.ore * 60), c = cuoreA(m); return `<tr><td class="py-1.5">${NOMI_BREVI[e.codice]}</td><td>${orario(e.ore)}</td><td>${testoVolume(volume(s, m))}</td><td>${c ? gradi(c) : '–'}</td></tr>`; }).join('');
}
/** Composizione dell'impasto, solo su schermo largo. */
function disegnaDosi(r) {
  const g = r.grammi, i = r.ingressi, fresco = i.lievito === 'fresco' || !(i.lievito in g) ? g.fresco : g[i.lievito];
  const tot = g.farina + g.acqua + g.sale + g.olio + fresco;
  barra($('#gr-dosi'), "Composizione dell'impasto", [['farina', 'Farina', g.farina], ['acqua', 'Acqua', g.acqua], ['sale', 'Sale', g.sale], ['olio', 'Olio', g.olio], ['lievito', 'Lievito', fresco]]
    .filter(([, , v]) => v > 0).map(([k, nome, v]) => ({ classe: 'gr-d-' + k, quota: v / tot, testo: nome + ' ' + num((100 * v) / tot) + '%', titolo: nome + ' ' + num((100 * v) / tot, 1) + '%' })));
}
/** Programma in scala, con il lavoro del lievito tra frigo e ambiente: anche sul telefono. */
function disegnaPiano(r) {
  if (largo.matches) disegnaDosi(r);
  const i = r.ingressi;
  const l = lavoro(r), p = (i.puntata?.ore ?? 0) * 60, f = i.oreFrigo * 60, max = (i.oreFrigo + i.oreAmbiente) * 60;
  const v = (k) => (l[k].ore > 0 ? l[k].teq / l[k].ore : 0);
  const testo = document.createElement('i'); // orario() dà HTML: qui serve il testo
  programmaInScala($('#gr-programma'), {
    max, tacche: tacche(max).map((t) => ({ ...t, testo: t.testo.replace(' h', '') })),
    fasi: [{ da: 0, a: f ? p : max, tipo: 'ambiente', velocita: v('ambiente') }, { da: p, a: f, tipo: 'frigo', velocita: v('frigo') }, { da: f || max, a: max, tipo: 'ambiente', velocita: v('ambiente') }],
    pieghe: Array.from({ length: i.puntata?.pieghe ?? 0 }, (_, k) => (k + 1) * i.puntata.intervallo),
    eventi: r.eventi.map((e) => { testo.innerHTML = orario(e.ore); return { m: e.ore * 60, icona: ICONE[e.codice], nome: e.nome, ora: testo.textContent, dettaglio: e.dettaglio, forno: e.codice === 'forno' }; }),
  });
  $('#gr-lavoro').innerHTML = [['frigo', 'Frigo', i.tFrigo], ['ambiente', 'Ambiente', i.tAmbiente]].filter(([k]) => l[k].ore > 0)
    .map(([k, nome, T]) => `<tr><td class="py-0.5"><i class="gr-pallino gr-b-${k}"></i> ${nome}, ${num1(T)} °C</td><td class="text-right">${num1(l[k].ore)} h</td><td class="text-right font-semibold text-stone-800">${num1(l[k].teq)} h</td></tr>`).join('');
}
const ridisegna = () => { if (sim.r) disegnaPiano(sim.r); disegnaTempo(); };
largo.addEventListener('change', ridisegna);
{ let prima = 0; new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (w && w !== prima) { prima = w; disegnaTempo(); } }).observe($('#s-corpo')); }
{ let prima = 0; new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (w && w !== prima) { prima = w; if (sim.r) disegnaPiano(sim.r); } }).observe($('#gr-programma')); }

$('#s-grammi').addEventListener('input', rendiGrammi);
$('#s-ora').addEventListener('input', rendiVolume);

function rendi() {
  const t = tempi();
  rendiMaturazione(t);
  const i = ingressi();
  scrivi(K_ULTIMI, i);
  let r;
  try {
    if (!(t.totale > 0)) throw new RangeError("L'ora del forno deve venire dopo l'ora dell'impasto: sposta il giorno o l'ora del forno.");
    r = calcola(i);
  } catch (e) {
    $('#fine').textContent = '—';
    $('#temp-forno').textContent = '';
    $('#errore').textContent = e.message;
    $('#errore').classList.remove('hidden');
    $('#risultati').classList.add('hidden');
    motivoAvvio('Per avviare la guida: ' + e.message);
    rendiSimulatore(null);
    return;
  }
  $('#errore').classList.add('hidden');
  $('#risultati').classList.remove('hidden');
  $('#fine').textContent = fine(r.eventi[r.eventi.length - 1].ore);
  $('#temp-forno').textContent = 'Forno ' + r.forno.gradi;
  // dal programma, non dalla casella: una puntata non valida è ignorata
  $('#nota-frigo').textContent = r.ingressi.oreFrigo > 0
    ? "L'impasto va in frigo " + (r.eventi.some((e) => e.codice === 'frigo') ? 'dopo la puntata' : "subito dopo l'impastamento") + ', poi a temperatura ambiente fino al forno.'
    : "L'impasto resta a temperatura ambiente fino al forno.";
  const g = r.grammi, p = r.percentuali;
  document.body.dataset.lievito = p.lievito;
  const riga = (nome, val, pct) => `
    <div class="flex items-baseline justify-between py-2.5">
      <dt class="text-stone-600"><i class="gr-pallino gr-d-${esc(nome.toLowerCase())} hidden lg:inline-block"></i> ${nome} <span class="text-xs text-stone-400">${pct}</span></dt>
      <dd class="text-xl font-bold tabular-nums text-stone-900" data-ing="${esc(nome.toLowerCase())}">${val}</dd>
    </div>`;
  $('#ingredienti').innerHTML =
    riga('Farina', num(g.farina) + ' g', `<span id="farina-w">W ${r.farinaW.min}–${r.farinaW.max} · indicativo</span>`) +
    riga('Acqua', num(g.acqua) + ' g', num(p.idratazione) + '%') +
    riga('Sale', num(g.sale, 1) + ' g', num(p.sale, 1) + '%') +
    (g.olio > 0 ? riga('Olio', num(g.olio, 1) + ' g', num(p.olio, 1) + '%') : '');
  const scelto = lievitoScelto();
  const lv = (nome, val, id) => `
    <div class="rounded-xl px-1 py-2 ${({ 'l-fresco': 'fresco', 'l-secco': 'secco', 'l-ist': 'istantaneo' })[id] === scelto ? 'bg-white ring-2 ring-basilico-500' : 'bg-white/60'}">
      <dt class="text-[11px] font-medium text-stone-500">${nome}</dt>
      <dd class="text-lg font-bold tabular-nums text-basilico-600" id="${id}">${numLievito(val)} g</dd>
    </div>`;
  $('#lieviti').innerHTML = lv('Fresco', g.fresco, 'l-fresco') + lv('Secco attivo', g.secco, 'l-secco') + lv('Istantaneo', g.istantaneo, 'l-ist');
  $('#programma').innerHTML = r.eventi.map((e, k) => `
    <li class="relative flex gap-3 pb-4 last:pb-0" data-ev="${e.codice}" data-ore="${e.ore}">
      ${k < r.eventi.length - 1 ? '<span class="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-0.5 bg-farina-200"></span>' : ''}
      <span class="flex size-10 shrink-0 items-center justify-center rounded-full ${e.codice === 'forno' ? 'bg-pomodoro-500' : 'bg-farina-100'} text-lg">${ICONE[e.codice]}</span>
      <div class="pt-1">
        <p class="font-semibold text-stone-900">${esc(e.nome)}</p>
        <p class="text-sm tabular-nums text-stone-500">${orario(e.ore)}</p>
        ${e.dettaglio ? `<p class="mt-0.5 text-xs text-stone-500">${esc(e.dettaglio)}</p>` : ''}
      </div>
    </li>`).join('');
  const m = r.miscela, wErr = r.avvisi.find((a) => a.codice === 'w-non-valido');
  const fw = r.farinaW, wTondo = m ? Math.round(m.w) : 0;
  const unSolo = CAMPI_W.filter((c) => $('#' + c).value.trim() !== '').length === 1;
  const dentro = wTondo >= fw.min && wTondo <= fw.max;
  const nota = !m || m.raggiunto ? ''
    : dentro ? `Usa solo la farina W ${wTondo}: è già nell'intervallo consigliato ${fw.min}–${fw.max}.`
    : `Il W consigliato ${fw.min}–${fw.max} non si raggiunge con queste due farine: la più vicina è la W ${wTondo}.`;
  $('#miscela').innerHTML = wErr ? `<span class="font-medium text-pomodoro-700" data-w-errore>${esc(wErr.testo)}</span>`
    : !m ? (unSolo ? '<span class="text-stone-500" data-manca>Inserisci anche il W dell\'altra farina.</span>' : '')
    : `Farina W ${r.ingressi.w1 | 0}: <strong class="tabular-nums" data-g1>${num(m.g1)} g</strong> · Farina W ${r.ingressi.w2 | 0}: <strong class="tabular-nums" data-g2>${num(m.g2)} g</strong> · W ottenuto ≈ <span data-w-ottenuto>${wTondo}</span>`
      + (nota ? `<span class="mt-1 block text-stone-600" data-solo>${nota}</span>` : '');
  $('#avvisi').innerHTML = r.avvisi.filter((a) => a.codice !== 'w-non-valido').map((a) => `
    <li class="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200" data-avviso="${a.codice}">
      <span aria-hidden="true">⚠️</span><span>${esc(a.testo)}</span>
    </li>`).join('');
  motivoAvvio(r.avvisi.some((a) => a.codice === 'puntata-non-valida') ? 'Correggi o spegni la puntata per avviare la guida.' : '');
  disegnaPiano(r);
  rendiSimulatore(r);
}

// --- sincronizzazione (C9, D17): ogni modifica passa dall'orologio e segna le ricette da inviare ---
const sync = new Sincronia({
  stato: leggi(K_SYNC, null), salvaStato: (s) => scrivi(K_SYNC, s),
  lista: () => preferite(), salvaLista: (l) => scrivi(K_PREF, l),
  invia: async (corpo) => {
    const r = await fetch('api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: corpo, credentials: 'same-origin', cache: 'no-store' });
    return { status: r.status, testo: await r.text() };
  },
});
/** Applica una modifica alle ricette con la data dell'orologio di sincronizzazione. */
function cambia(fn) {
  const prima = preferite();
  const dopo = fn(prima, sync.orologio());
  scrivi(K_PREF, dopo);
  sync.segnaCambiate(prima, dopo);
  pianifica();
  return dopo;
}

// --- ricette, osservazioni e analisi (C2, C4) ---
/** Tutte le ricette salvate, cancellate comprese (D18); l'elenco mostra solo le visibili. */
function preferite() { return leggi(K_PREF, []).map(ricetta).filter(Boolean); }
let aperta = null; // id della ricetta con il pannello delle osservazioni aperto

const pct = (e) => { const v = Math.round(100 * e); return (v > 0 ? '+' : '') + num(v === 0 ? 0 : v) + '%'; };
const COLORE_ESITO = { poco: 'bg-sky-100 text-sky-800', giusto: 'bg-basilico-500/15 text-basilico-600', troppo: 'bg-pomodoro-100 text-pomodoro-700' };
const dataBreve = (iso) => new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: '2-digit' }).format(new Date(iso));
const oggiISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const stelle = (v) => '<span class="text-amber-500" aria-label="' + num1(v) + ' su 5">' + '★'.repeat(Math.round(v)) + '<span class="text-stone-300">' + '★'.repeat(5 - Math.round(v)) + '</span></span>';
const descrDose = (e) => (e > 0.05 ? 'il calcolo dava ' + pct(e) + ' di lievito: prova ' + pct(-e / (1 + e)) : e < -0.05 ? 'il calcolo dava ' + pct(e) + ' di lievito: prova ' + pct(-e / (1 + e)) : 'dose del calcolo giusta (' + pct(e) + ')');

function testoRiepilogo(r) {
  const s = riepilogo(r);
  if (!s.numero) return 'Nessuna osservazione';
  return s.numero + (s.numero === 1 ? ' osservazione' : ' osservazioni')
    + (s.votoMedio != null ? ' · ' + num1(s.votoMedio) + '★' : '')
    + ' · ultima: ' + ESITI[s.ultimoEsito].toLowerCase();
}

// come si misura «Pronta»: D25 per la tonda (con le pieghe si conta dall'ultima serie), D28 per la teglia
const AIUTO_PRONTA = {
  tonda: 'Pronta = impasto al doppio del volume di fine impasto, frigo compreso.',
  pieghe: "Pronta = impasto al doppio del volume che aveva dopo l'ultima serie di pieghe, frigo compreso.",
  teglia: "Pronta = panetti pronti da stendere, secondo te. Se li hai visti raddoppiare, scrivi l'ora nelle note.",
};

function pannello(r, k) {
  const storia = [...r.osservazioni].sort((a, b) => b.data.localeCompare(a.data)).map((s) => {
    const e = erroreStimato(r, s);
    const dettagli = [
      s.lievitoGrammi ? s.lievitoGrammi.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + ' g ' + LIEVITI[s.lievitoTipo ?? r.ingressi.lievito].toLowerCase() : null,
      s.scartoOre == null ? null : s.scartoOre === 0 ? 'pronta in orario' : (s.scartoOre < 0 ? 'pronta ' + num1(-s.scartoOre) + ' h prima' : 'pronta ' + num1(s.scartoOre) + ' h dopo'),
      s.tReale == null ? null : num1(s.tReale) + ' °C',
      s.farina || null,
    ].filter(Boolean).join(' · ');
    return `
      <li class="rounded-xl bg-white p-3 ring-1 ring-farina-200" data-osservazione="${esc(s.id)}">
        <div class="flex items-center gap-2">
          <span class="rounded-full px-2 py-0.5 text-xs font-semibold ${COLORE_ESITO[s.esito]}">${ESITI[s.esito]}</span>
          <span class="text-xs text-stone-500">${dataBreve(s.data)}</span>
          ${s.voto ? '<span class="text-xs">' + stelle(s.voto) + '</span>' : ''}
          <button type="button" data-elimina-o="${k}:${esc(s.id)}" aria-label="Elimina osservazione" class="ml-auto flex size-9 items-center justify-center rounded-lg text-stone-400 hover:bg-pomodoro-50 hover:text-pomodoro-600">✕</button>
        </div>
        ${dettagli ? '<p class="mt-1 text-xs text-stone-600">' + esc(dettagli) + '</p>' : ''}
        ${e != null ? '<p class="mt-1 text-xs font-medium text-basilico-600">' + esc(descrDose(e)) + '</p>' : ''}
        ${r.ingressi.tipo === 'teglia' && s.scartoOre != null ? '<p class="mt-1 text-xs text-stone-500" data-nota-teglia>Per la teglia la dose non si corregge da quest\'ora.</p>' : ''}
        ${s.note ? '<p class="mt-1 text-sm text-stone-700">' + esc(s.note) + '</p>' : ''}
      </li>`;
  }).join('');
  const campo = 'h-11 w-full rounded-xl border border-farina-200 bg-white px-3 text-base outline-none focus:border-pomodoro-500 focus:ring-2 focus:ring-pomodoro-100';
  const esiti = Object.entries(ESITI).map(([v, t]) => '<label class="cursor-pointer"><input type="radio" name="esito" value="' + v + '" class="peer sr-only"' + (v === 'giusto' ? ' checked' : '') + '><span class="flex h-10 items-center justify-center rounded-lg text-center text-xs font-semibold leading-tight text-stone-600 peer-checked:bg-white peer-checked:text-pomodoro-600 peer-checked:shadow-sm">' + t + '</span></label>').join('');
  const voti = [5, 4, 3, 2, 1].map((v) => '<option value="' + v + '">' + '★'.repeat(v) + '</option>').join('');
  const proposto = grammiDaPesare(r.quantita.lievito).toFixed(decimaliLievito(r.quantita.lievito));
  const tipi = Object.entries(LIEVITI).map(([v, t]) => '<option value="' + v + '"' + (v === r.ingressi.lievito ? ' selected' : '') + '>' + t + '</option>').join('');
  return `
    <div class="space-y-3 border-t border-farina-200 p-3" data-pannello="${k}">
      <p class="text-xs text-stone-500">Ricetta: farina ${num(r.quantita.farina)} g, acqua ${num(r.quantita.acqua)} g, sale ${num(r.quantita.sale, 1)} g${r.quantita.olio ? ', olio ' + num(r.quantita.olio, 1) + ' g' : ''}, lievito ${esc(LIEVITI[r.ingressi.lievito].toLowerCase())} ${numLievito(r.quantita.lievito)} g · ${num1(r.ingressi.oreFrigo)} h a ${num1(r.ingressi.tFrigo)} °C + ${num1(r.ingressi.oreAmbiente)} h a ${num1(r.ingressi.tAmbiente)} °C</p>
      <form class="space-y-3" data-osserva-form="${k}">
        <fieldset>
          <legend class="text-xs font-medium uppercase tracking-wide text-stone-500">Nuova osservazione: com'è venuta?</legend>
          <div class="mt-1 grid grid-cols-3 gap-1 rounded-xl bg-farina-100 p-1">${esiti}</div>
        </fieldset>
        <div class="grid grid-cols-2 gap-2">
          <label class="block"><span class="text-xs text-stone-500">Voto</span>
            <select name="voto" class="${campo}"><option value="">–</option>${voti}</select></label>
          <label class="block"><span class="text-xs text-stone-500">Data</span>
            <input name="data" type="date" value="${oggiISO()}" class="${campo}"></label>
          <label class="block"><span class="text-xs text-stone-500">Lievito usato (g)</span>
            <input name="lievitoGrammi" type="number" inputmode="decimal" min="0" step="0.01" value="${proposto}" data-predefinito="${proposto}" class="${campo}"></label>
          <label class="block"><span class="text-xs text-stone-500">Tipo</span>
            <select name="lievitoTipo" class="${campo}">${tipi}</select></label>
          <label class="block"><span class="text-xs text-stone-500">Pronta</span>
            <select name="quando" class="${campo}"><option value="">non so</option><option value="0">in orario</option><option value="-1">prima</option><option value="1">dopo</option></select></label>
          <label class="block"><span class="text-xs text-stone-500">di quante ore</span>
            <input name="ore" type="number" inputmode="decimal" min="0" step="0.5" placeholder="es. 1,5" class="${campo}"></label>
          <p class="col-span-2 text-xs text-stone-500" data-aiuto-pronta>${AIUTO_PRONTA[r.ingressi.tipo === 'tonda' && r.ingressi.puntata?.pieghe > 0 ? 'pieghe' : r.ingressi.tipo]}</p>
          <label class="block"><span class="text-xs text-stone-500">T ambiente reale °C</span>
            <input name="tReale" type="number" inputmode="decimal" step="0.5" placeholder="${esc(num1(r.ingressi.tAmbiente))}" class="${campo}"></label>
          <label class="block"><span class="text-xs text-stone-500">Farina usata</span>
            <input name="farina" type="text" maxlength="60" placeholder="marca, W" class="${campo}"></label>
        </div>
        <textarea name="note" rows="2" maxlength="500" placeholder="Note: sapore, alveolatura, lavorabilità…" class="w-full rounded-xl border border-farina-200 bg-white px-3 py-2 text-base outline-none focus:border-pomodoro-500 focus:ring-2 focus:ring-pomodoro-100"></textarea>
        <button type="submit" class="h-11 w-full rounded-xl bg-basilico-500 text-sm font-semibold text-white shadow-sm transition hover:bg-basilico-600 active:scale-[0.99]">Registra osservazione</button>
      </form>
      ${storia ? '<ul class="space-y-2">' + storia + '</ul>' : ''}
    </div>`;
}

function rendiPreferite() {
  const lista = elenco(preferite());
  $('#preferite').innerHTML = lista.length ? lista.map((r, k) => `
    <li class="overflow-hidden rounded-2xl bg-farina-50 ring-1 ring-farina-200" data-ricetta="${k}">
      <div class="flex items-center gap-1 p-1">
        <button type="button" data-carica="${k}" class="flex min-h-12 min-w-0 flex-1 flex-col items-start justify-center rounded-xl px-3 py-2 text-left transition hover:bg-farina-100 active:scale-[0.99]">
          <span class="font-semibold text-stone-800">${esc(r.nome)}</span>
          <span class="text-xs text-stone-500">${esc(TIPI[r.ingressi.tipo].nome)} · ${num(r.ingressi.impasto)} g · ${num1(r.ingressi.oreFrigo)}+${num1(r.ingressi.oreAmbiente)} h${r.ingressi.puntata ? ' · puntata ' + num1(r.ingressi.puntata.ore) + ' h' : ''} · ${numLievito(r.quantita.lievito)} g ${esc(LIEVITI[r.ingressi.lievito].toLowerCase())}</span>
          <span class="text-xs font-medium text-basilico-600" data-riepilogo>${esc(testoRiepilogo(r))}</span>
        </button>
        <button type="button" data-osserva="${k}" aria-expanded="${aperta === r.id}" aria-label="Osservazioni di ${esc(r.nome)}" class="flex size-12 shrink-0 items-center justify-center rounded-xl text-lg transition hover:bg-farina-100 ${aperta === r.id ? 'bg-farina-100' : ''}">📝</button>
        <button type="button" data-elimina="${k}" aria-label="Elimina ${esc(r.nome)}" class="flex size-12 shrink-0 items-center justify-center rounded-xl text-stone-400 transition hover:bg-pomodoro-50 hover:text-pomodoro-600">✕</button>
      </div>
      ${aperta === r.id ? pannello(r, k) : ''}
    </li>`).join('') : '<li class="text-sm text-stone-400">Nessuna ricetta salvata.</li>';
  rendiAnalisi();
}

function rendiAnalisi(lista = preferite()) {
  const filtro = document.querySelector('input[name="filtro"]:checked').value || null;
  const cl = classifica(lista, filtro);
  $('#classifica').innerHTML = cl.length ? cl.map((x, n) => `
    <li class="flex items-start gap-3 rounded-2xl p-3 ring-1 ${n === 0 ? 'bg-amber-50 ring-amber-200' : 'bg-farina-50 ring-farina-200'}" data-classifica="${esc(x.ricetta.nome)}">
      <span class="flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${n === 0 ? 'bg-amber-400 text-white' : 'bg-farina-200 text-stone-600'}">${n === 0 ? '🏆' : n + 1}</span>
      <div class="min-w-0 flex-1">
        <p class="font-semibold text-stone-900">${esc(x.ricetta.nome)} <span class="text-xs font-normal text-stone-500">${esc(TIPI[x.ricetta.ingressi.tipo].nome)}</span></p>
        <p class="text-sm">${stelle(x.votoMedio)} <span class="text-xs text-stone-500">${num1(x.votoMedio)} su ${x.voti} ${x.voti === 1 ? 'voto' : 'voti'}</span></p>
        <p class="text-xs text-stone-500">${num1(x.ricetta.ingressi.idratazione)}% · ${num1(x.ricetta.ingressi.oreFrigo)} h frigo + ${num1(x.ricetta.ingressi.oreAmbiente)} h · ${numLievito(x.ricetta.quantita.lievito)} g ${esc(LIEVITI[x.ricetta.ingressi.lievito].toLowerCase())} · esiti ${x.esiti.poco}/${x.esiti.giusto}/${x.esiti.troppo} (poco/giusta/troppo)</p>
        ${x.erroreMedio != null ? '<p class="text-xs font-medium text-basilico-600">Dose: ' + esc(descrDose(x.erroreMedio)) + '</p>' : ''}
      </div>
    </li>`).join('') : '<li class="text-sm text-stone-400">Nessuna ricetta con voti: registra le osservazioni con un voto per vedere la classifica.</li>';
}

$('#salva').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const nome = $('#nome').value.trim().slice(0, 40);
  if (!nome) { $('#nome').focus(); return; }
  try { cambia((l, ora) => salva(l, nome, ingressi(), ora)); } catch (e) { messaggio(e.message, true); return; }
  $('#nome').value = '';
  rendiPreferite();
});
$('#preferite').addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b || b.type === 'submit') return;
  const tutte = preferite(), vis = elenco(tutte);
  if (b.dataset.carica != null) { imposta(vis[+b.dataset.carica].ingressi); rendi(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  if (b.dataset.osserva != null) { const id = vis[+b.dataset.osserva].id; aperta = aperta === id ? null : id; rendiPreferite(); }
  if (b.dataset.elimina != null) { const id = vis[+b.dataset.elimina].id; if (aperta === id) aperta = null; cambia((l, ora) => eliminaRicetta(l, id, ora)); rendiPreferite(); }
  if (b.dataset.eliminaO != null) {
    const [k, oid] = b.dataset.eliminaO.split(':');
    cambia((l, ora) => eliminaOsservazione(l, vis[+k].id, oid, ora)); rendiPreferite();
  }
});
$('#preferite').addEventListener('submit', (ev) => {
  const f = ev.target.closest('[data-osserva-form]');
  if (!f) return;
  ev.preventDefault();
  const d = new FormData(f);
  const n = (k) => String(d.get(k) ?? '').replace(',', '.');
  const quando = d.get('quando'), ore = parseFloat(n('ore'));
  const scartoOre = quando === '' ? null : quando === '0' ? 0 : Number.isFinite(ore) ? +quando * ore : null;
  const s = osservazione({
    esito: d.get('esito'), voto: d.get('voto'), data: d.get('data') ? d.get('data') + 'T12:00:00' : undefined,
    // valore lasciato com'era = quantità della ricetta (senza l'arrotondamento del campo)
    lievitoGrammi: n('lievitoGrammi') === f.querySelector('[name="lievitoGrammi"]').dataset.predefinito && d.get('lievitoTipo') === elenco(preferite())[+f.dataset.osservaForm].ingressi.lievito ? null : n('lievitoGrammi'),
    lievitoTipo: d.get('lievitoTipo'), scartoOre, tReale: n('tReale'),
    farina: String(d.get('farina') ?? ''), note: String(d.get('note') ?? '').trim(),
  });
  if (!s) return;
  const tutte = preferite();
  const id = elenco(tutte)[+f.dataset.osservaForm].id;
  try { cambia((l, ora) => aggiungiOsservazione(l, id, s, ora)); } catch (e) { messaggio(e.message, true); return; }
  rendiPreferite();
});
document.querySelectorAll('input[name="filtro"]').forEach((el) => el.addEventListener('change', () => rendiAnalisi()));

// --- esportazione e importazione (C4, D13) ---
function messaggio(t, errore = false) {
  const m = $('#msg-scambio');
  m.textContent = t;
  m.className = 'mt-2 text-sm ' + (errore ? 'text-pomodoro-700' : 'text-basilico-600');
}
function scarica(nome, contenuto, tipoMime) {
  const url = URL.createObjectURL(new Blob([contenuto], { type: tipoMime }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nome });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$('#esporta-json').addEventListener('click', () => {
  const l = elenco(preferite());
  scarica('impasto-ricette-' + oggiISO() + '.json', esportaJSON(l), 'application/json');
  messaggio('Esportate ' + l.length + (l.length === 1 ? ' ricetta.' : ' ricette.'));
});
$('#esporta-csv').addEventListener('click', () => {
  const l = elenco(preferite());
  scarica('impasto-osservazioni-' + oggiISO() + '.csv', esportaCSV(l), 'text/csv;charset=utf-8');
  messaggio('Esportate ' + l.reduce((n, r) => n + r.osservazioni.length, 0) + ' osservazioni.');
});
$('#importa').addEventListener('change', async (ev) => {
  const f = ev.target.files?.[0];
  ev.target.value = '';
  if (!f) return;
  try {
    const testoFile = await f.text();
    let r;
    cambia((l, ora) => (r = importa(l, testoFile, ora)).lista);
    rendiPreferite();
    messaggio('Importate: ' + r.nuove + ' nuove, ' + r.aggiornate + ' aggiornate' + (r.scartate ? ', ' + r.scartate + ' scartate perché non valide' : '') + '.');
  } catch (e) { messaggio(e.message, true); }
});

document.querySelectorAll('input[name="tipo"]').forEach((el) => el.addEventListener('change', () => {
  $('#idratazione').value = TIPI[tipo()].idratazione;
  rendi();
}));
$('#modulo').addEventListener('input', (ev) => {
  if (ev.target.id === 'maturazione') oreAmbienteScelte = Number(ev.target.value);
  rendi();
});
$('#modulo').addEventListener('change', rendi);
$('#due-farine').addEventListener('input', rendi);
// accendendo la puntata i campi prendono la proposta della regola di §7; dopo restano quelli dell'utente
$('#puntata-attiva').addEventListener('change', (ev) => {
  if (!ev.target.checked) return;
  const pr = puntataProposta(parseFloat(String($('#idratazione').value).replace(',', '.')), tempi().frigo);
  if (pr) mettiPuntata(pr);
});

if (!storageOk) {
  $('#nota-storage').textContent = 'Il browser non permette di salvare: le ricette restano solo fino alla chiusura della pagina.';
  $('#nota-storage').classList.remove('hidden');
}
$('#predefiniti').addEventListener('click', () => { $('#inizio').value = adesso(); imposta(PREDEFINITI, 'sera'); rendi(); });
// all'apertura (C14): l'ultima ricetta com'era, ore di frigo e di ambiente comprese; cambiano solo gli orari
// (impasto adesso, forno = adesso + le stesse ore). Prima apertura: il primo forno alle 20:00 (C13).
$('#inizio').value = adesso();
opzioniGiorni(8);
{
  const ultimi = leggi(K_ULTIMI, null);
  const valide = ultimi && ultimi.oreFrigo + ultimi.oreAmbiente > 0;
  if (valide) imposta(ultimi, 'esatto');
  else imposta({ ...PREDEFINITI, ...(ultimi ?? {}), oreFrigo: PREDEFINITI.oreFrigo, oreAmbiente: PREDEFINITI.oreAmbiente }, 'sera');
  try { localStorage.removeItem('impasto:forno'); } catch { /* chiave della versione 8, non più usata */ }
}
rendi();
rendiPreferite();

// --- guida passo per passo (C17, D22): un solo impasto in corso, in questo browser ---
const leggiCorso = () => leggi(K_CORSO, null);
const scriviCorso = (v) => scrivi(K_CORSO, v);
const togliCorso = () => { try { localStorage.removeItem(K_CORSO); } catch { /* senza storage */ } delete memoria[K_CORSO]; };
const ICONE_GUIDA = { ...ICONE, 'impasto-frigo': '🥣', 'impasto-puntata': '🥣', 'impasto-ambiente': '🥣', piega: '🤲' };
const oraPasso = new Intl.DateTimeFormat('it-IT', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
const zona = new Intl.DateTimeFormat('it-IT', { timeZoneName: 'short' });
const nomeZona = (ms) => zona.formatToParts(ms).find((x) => x.type === 'timeZoneName')?.value ?? '';
const scarto = (ms) => new Date(ms).getTimezoneOffset();
let blocco = null;   // Wake Lock dello schermo

/** Avvio disponibile solo con un calcolo valido; motivo = '' se si può avviare. */
function motivoAvvio(motivo) {
  $('#g-avvia').disabled = !!motivo;
  $('#g-motivo').textContent = motivo;
  $('#g-motivo').classList.toggle('hidden', !motivo);
}
function corrente() {
  const c = leggiCorso();
  if (!c) return null;
  try { return { ...c, passi: passi(calcola(c.ingressi), c.inizio) }; } catch (e) { return { ...c, errore: e.message }; }
}
function aggiornaGuida() {
  const sez = $('#guida'), c = corrente();
  $('#g-avvio').classList.toggle('hidden', !!c);
  $('#g-corso').classList.toggle('hidden', !c);
  if (!c) { sez.dataset.stato = 'nessuno'; $('#g-vista').innerHTML = ''; return; }
  if (c.errore) { sez.dataset.stato = 'errore'; $('#g-vista').innerHTML = `<p class="text-sm font-medium text-pomodoro-700">${esc(c.errore)}</p>`; return; }
  const ps = c.passi, s = statoGuida(ps, Date.now());
  sez.dataset.stato = s.tipo;
  // orario del passo nel fuso attuale; dove lo scarto cambia (ora legale) anche il nome del fuso
  const ora = (k) => oraPasso.format(ps[k].ms) + (k && scarto(ps[k].ms) !== scarto(ps[k - 1].ms) ? ' ' + nomeZona(ps[k].ms) : '');
  const att = s.tipo === 'fase' ? ps[s.indice] : s.tipo === 'finito' ? ps[ps.length - 1] : null;
  const pros = s.tipo === 'finito' ? null : ps[s.indice + 1];
  const titolo = s.tipo === 'prima' ? 'Non ancora iniziato' : s.tipo === 'finito' ? 'Finito' : att.fase;
  $('#g-vista').innerHTML = `
    <div class="rounded-2xl bg-basilico-500/10 p-4">
      <p id="g-fase" class="text-xs font-semibold uppercase tracking-wide text-basilico-600">${esc(titolo)}</p>
      ${att ? `<p id="g-fare" class="mt-1 font-semibold text-stone-900">${esc(att.fare)}</p>` : ''}
      ${s.tipo === 'fase' ? `<p id="g-perche" class="mt-1 text-sm text-stone-600">${esc(att.perche)}</p>` : ''}
      ${pros ? `<p class="mt-3 text-sm text-stone-800">Prossimo: <strong id="g-prossimo">${esc(pros.fare)}</strong> · <span class="tabular-nums">${ora(s.indice + 1)}</span> · tra <strong id="g-conto" class="tabular-nums">${conto(s.mancano)}</strong></p>` : ''}
    </div>
    <ol id="g-passi" class="mt-3 space-y-1 text-sm">${ps.map((q, k) => `
      <li data-k="${k}" data-ms="${q.ms}" class="flex gap-2 rounded-lg px-2 py-1 ${s.tipo === 'fase' && k === s.indice ? 'bg-pomodoro-50 font-semibold text-stone-900' : 'text-stone-600'}"${s.tipo === 'fase' && k === s.indice ? ' data-corrente aria-current="step"' : ''}>
        <span aria-hidden="true">${ICONE_GUIDA[q.codici[0]] ?? '•'}</span><span><span class="tabular-nums" data-ora>${ora(k)}</span> · ${esc(q.fare)}</span></li>`).join('')}</ol>`;
}
function avviaImpasto() {
  if ($('#g-avvia').disabled) return;
  const i = ingressi();
  scriviCorso({ inizio: Date.now(), ingressi: i });
  aggiornaGuida();
}
async function schermo(attiva) {
  const msg = $('#g-schermo-msg');
  if (!attiva) { const b = blocco; blocco = null; if (b && !b.released) await b.release(); return; }
  try {
    blocco = await navigator.wakeLock.request('screen');
    msg.classList.add('hidden');
  } catch (e) {
    blocco = null; $('#g-schermo').checked = false;
    msg.textContent = 'Il browser non tiene lo schermo acceso' + (e?.name === 'NotAllowedError' ? ': permesso negato.' : '.');
    msg.classList.remove('hidden');
  }
}
function guidaVisibile() {
  if (document.visibilityState !== 'visible') return;
  aggiornaGuida();
  if ($('#g-schermo').checked && leggiCorso() && (!blocco || blocco.released)) schermo(true);
}
if (!('wakeLock' in navigator)) $('#g-schermo').closest('label').classList.add('hidden');
$('#g-avvia').addEventListener('click', avviaImpasto);
$('#g-schermo').addEventListener('change', (ev) => schermo(ev.target.checked));
$('#g-calendario').addEventListener('click', () => {
  const c = corrente();
  if (c && !c.errore) scarica('impasto.ics', ics(c.passi, { adesso: Date.now(), id: 'impasto-' + c.inizio }), 'text/calendar');
});
$('#g-termina').addEventListener('click', () => {
  if (!confirm("Terminare l'impasto in corso? La guida si ferma.")) return;
  togliCorso();
  $('#g-schermo').checked = false; schermo(false);
  aggiornaGuida();
});
setInterval(aggiornaGuida, 15000);
document.addEventListener('visibilitychange', guidaVisibile);
aggiornaGuida();

// --- account facoltativo con Telegram (I2, C9, U6) ---
let utente = leggi(K_ACCOUNT, null);   // {nome} se collegato; resta noto anche offline
let serverPresente = false, statoSync = '', inCorso = false, timer = null;
const oraBreve = (ms) => new Date(ms).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });

async function controllaAccount() {
  try {
    const r = await fetch('api/io', { cache: 'no-store', credentials: 'same-origin' });
    if (r.status === 200) { utente = await r.json(); serverPresente = true; }
    else if (r.status === 401) { serverPresente = true; if (utente) { utente = null; sync.azzera(); } }
    else serverPresente = false;   // pagina statica, senza server
  } catch { /* offline: resta lo stato noto */ }
  scrivi(K_ACCOUNT, utente);
  rendiAccount();
  if (utente) sincronizzaOra();
}
async function sincronizzaOra() {
  if (!utente || inCorso) return;
  inCorso = true; statoSync = 'Sincronizzazione…'; rendiAccount();
  try {
    const r = await sync.sincronizza();
    statoSync = 'Sincronizzato alle ' + oraBreve(Date.now()) + (r.daInviare ? ' · ' + r.daInviare + ' da inviare' : '');
    rendiPreferite();
  } catch (e) {
    if (e.accesso) { utente = null; scrivi(K_ACCOUNT, null); sync.azzera(); }
    statoSync = navigator.onLine === false ? 'Offline: sincronizzerò quando torna la rete.' : e.message;
  }
  inCorso = false; rendiAccount();
}
function pianifica() { if (!utente) return; clearTimeout(timer); timer = setTimeout(sincronizzaOra, 1500); }
const btn = 'h-11 rounded-xl px-4 text-sm font-semibold transition active:scale-[0.99]';
function rendiAccount() {
  const el = $('#account');
  if (!serverPresente && !utente) { el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  const conflitti = Object.keys(sync.stato.conflitti).length;
  $('#account-corpo').innerHTML = utente ? `
    <p class="text-stone-800">Collegato come <strong data-utente>${esc(utente.nome ?? 'utente Telegram')}</strong></p>
    <p class="mt-1 text-sm text-stone-500" data-stato-sync>${esc(statoSync)}</p>
    ${conflitti ? '<p class="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">' + conflitti + (conflitti === 1 ? ' ricetta è troppo grande' : ' ricette sono troppo grandi') + ' per il server: resta solo in questo browser.</p>' : ''}
    <div class="mt-3 flex flex-wrap gap-2">
      <button type="button" data-azione="sincronizza" class="${btn} bg-basilico-500 text-white hover:bg-basilico-600">Sincronizza ora</button>
      <button type="button" data-azione="esci" class="${btn} bg-farina-100 text-stone-700 hover:bg-farina-200">Esci</button>
      <button type="button" data-azione="cancella" class="${btn} text-pomodoro-700 underline decoration-dotted">Cancella account e dati</button>
    </div>` : `
    <p class="text-sm text-stone-600">Accedi con Telegram per salvare ricette e osservazioni anche online e ritrovarle sugli altri dispositivi. Senza accesso l'app funziona come sempre.</p>
    <a href="api/auth/login" data-accedi class="${btn} mt-3 inline-flex items-center gap-2 bg-[#2AABEE] text-white hover:brightness-95">Accedi con Telegram</a>`;
  $('#account-corpo').insertAdjacentHTML('beforeend', '<p class="mt-3 text-xs leading-relaxed text-stone-400" data-informativa>Con l\'accesso salviamo sul server (Cloudflare, database in Europa) solo il tuo identificativo Telegram, il nome, le ricette e le osservazioni, per sincronizzarle tra i tuoi dispositivi. Niente pubblicità né statistiche. Puoi cancellare tutto da qui; le ricette restano comunque in questo browser.</p>');
}
$('#account').addEventListener('click', async (ev) => {
  const a = ev.target.closest('[data-azione]')?.dataset.azione;
  if (!a) return;
  if (a === 'sincronizza') return sincronizzaOra();
  if (a === 'cancella' && !confirm('Cancellare account, ricette e osservazioni dal server? In questo browser restano.')) return;
  try {
    const r = await fetch(a === 'esci' ? 'api/auth/esci' : 'api/io', { method: a === 'esci' ? 'POST' : 'DELETE', credentials: 'same-origin' });
    if (!r.ok && r.status !== 401) throw new Error('Operazione non riuscita (' + r.status + ')');
    utente = null; scrivi(K_ACCOUNT, null); sync.azzera();
    statoSync = a === 'esci' ? '' : 'Account e dati cancellati dal server.';
  } catch (e) { statoSync = e.message; }
  rendiAccount();
});
window.addEventListener('online', () => sincronizzaOra());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sincronizzaOra(); });
controllaAccount();

$('#versione').textContent = `versione ${VERSIONE.n} · ${new Date(VERSIONE.data + 'T12:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' })}`;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
