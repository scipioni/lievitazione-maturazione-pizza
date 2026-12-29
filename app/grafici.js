// Grafici della versione desktop (D30): SVG disegnato a mano, nessuna dipendenza. Solo disegno: i numeri vengono da
// simulatore.js e modello.js, i testi da ui.js. I colori e gli stili stanno in stile.src.css (classi gr-*).
const NS = 'http://www.w3.org/2000/svg';
const MARGINI = { sinistra: 44, destra: 16 }; // lo slider sotto il grafico li segue (index.html, #s-ora)
const VOL_MAX = 2.18; // sopra 2× non ci sono numeri: solo la zona «più del doppio» (D24)

function nodo(nome, attributi = {}, testo) {
  const e = document.createElementNS(NS, nome);
  for (const [k, v] of Object.entries(attributi)) e.setAttribute(k, String(v));
  if (testo != null) e.textContent = testo;
  return e;
}
const elemento = (nome, classe, testo) => { const e = document.createElement(nome); if (classe) e.className = classe; if (testo != null) e.textContent = testo; return e; };
const n1 = (x) => Math.round(x * 10) / 10;

/** Fascia chiusa tra min e max. */
const fascia = (punti, x, y) => 'M' + punti.map((p) => n1(x(p.m)) + ' ' + n1(y(p.max))).join('L') + 'L' + [...punti].reverse().map((p) => n1(x(p.m)) + ' ' + n1(y(p.min))).join('L') + 'Z';
const linea = (punti, x, y, k) => 'M' + punti.map((p) => n1(x(p.m)) + ' ' + n1(y(p[k]))).join('L');

/** Etichette degli eventi in alto, su più righe quando si toccano. */
function eventi(svg, d, x, righe, basso, destra) {
  const fine = Array(righe).fill(-Infinity), nomi = [];
  for (const e of d.eventi) {
    const testo = e.icona + ' ' + e.nome, largo = testo.length * 6.6 + 8, px = x(e.m);
    const da = Math.min(Math.max(px - largo / 2, 0), destra - largo);
    let r = fine.findIndex((f) => f <= da);
    if (r < 0) r = righe - 1;
    fine[r] = da + largo;
    svg.append(nodo('line', { x1: px, x2: px, y1: 16 + r * 16, y2: basso, class: 'gr-evento' }));
    nomi.push(nodo('text', { x: da + largo / 2, y: 12 + r * 16, class: 'gr-nome', 'text-anchor': 'middle' }, testo));
  }
  svg.append(...nomi); // sopra le linee
}

function base(el, d, { alto, sopra, nome }) {
  const largo = Math.max(320, el.clientWidth), sotto = 26, basso = alto - sotto, destra = largo - MARGINI.destra;
  const x = (m) => MARGINI.sinistra + ((destra - MARGINI.sinistra) * m) / d.max;
  const svg = nodo('svg', { viewBox: `0 0 ${largo} ${alto}`, width: largo, height: alto, role: 'img', 'aria-label': nome });
  for (const f of d.fasi) if (f.a > f.da) svg.append(nodo('rect', { x: x(f.da), y: sopra, width: x(f.a) - x(f.da), height: basso - sopra, class: 'gr-fase-' + f.tipo }));
  for (const t of d.tacche) {
    svg.append(nodo('line', { x1: x(t.m), x2: x(t.m), y1: basso, y2: basso + 4, class: 'gr-asse' }));
    const px = x(t.m), ancora = px < 24 ? 'start' : px > largo - 24 ? 'end' : 'middle';
    svg.append(nodo('text', { x: px, y: basso + 17, class: t.forte ? 'gr-tacca gr-forte' : 'gr-tacca', 'text-anchor': ancora }, t.testo));
  }
  return { svg, x, basso, sopra, destra, largo, alto };
}
function griglia(b, y, valori, testo) {
  for (const v of valori) {
    b.svg.append(nodo('line', { x1: MARGINI.sinistra, x2: b.destra, y1: y(v), y2: y(v), class: 'gr-griglia' }));
    b.svg.append(nodo('text', { x: MARGINI.sinistra - 8, y: y(v) + 4, class: 'gr-tacca', 'text-anchor': 'end' }, testo(v)));
  }
}

function disegnaVolume(el, d) {
  const b = base(el, d, { alto: 300, sopra: 56, nome: d.nomeVolume }), { svg, x, basso, sopra, destra } = b;
  const y = (v) => basso - ((basso - sopra) * (Math.min(v, 4) - 1)) / (VOL_MAX - 1);
  const def = nodo('defs'), sfuma = nodo('linearGradient', { id: 'gr-sfuma', x1: 0, y1: 0, x2: 0, y2: 1 });
  sfuma.append(nodo('stop', { offset: '0%', class: 'gr-stop-alto' }), nodo('stop', { offset: '100%', class: 'gr-stop-basso' }));
  const taglio = nodo('clipPath', { id: 'gr-taglio' });
  taglio.append(nodo('rect', { x: MARGINI.sinistra, y: sopra, width: destra - MARGINI.sinistra, height: basso - sopra }));
  def.append(sfuma, taglio); svg.prepend(def);
  griglia(b, y, [1, 1.25, 1.5, 1.75], (v) => v.toLocaleString('it-IT') + '×');
  eventi(svg, d, x, 3, basso, b.largo);
  const g = nodo('g', { 'clip-path': 'url(#gr-taglio)' });
  for (const tratto of d.volume) {
    g.append(nodo('path', { d: fascia(tratto, x, y), class: 'gr-volume' }));
    for (const k of ['min', 'max']) g.append(nodo('path', { d: linea(tratto, x, y, k), class: 'gr-volume-bordo' }));
  }
  svg.append(g);
  svg.append(nodo('line', { x1: MARGINI.sinistra, x2: destra, y1: y(2), y2: y(2), class: 'gr-doppio' }));
  svg.append(nodo('text', { x: MARGINI.sinistra - 8, y: y(2) + 4, class: 'gr-tacca gr-forte', 'text-anchor': 'end' }, '2×'));
  svg.append(nodo('text', { x: MARGINI.sinistra + 8, y: y(2) - 7, class: 'gr-nome gr-zona' }, 'più del doppio'));
  // ora di «pronto»: fascia lungo la base e punto
  const da = x(Math.min(d.fascia[0], d.max)), a = x(Math.min(d.fascia[1], d.max));
  svg.append(nodo('rect', { x: da, y: basso - 4, width: Math.max(2, a - da), height: 8, rx: 4, class: 'gr-pronta-fascia' }));
  if (d.pronta <= d.max) svg.append(nodo('circle', { cx: x(d.pronta), cy: basso, r: 6, class: 'gr-pronta' }));
  return b;
}
function disegnaCuore(el, d) {
  const valori = d.cuore.flatMap((p) => [p.min, p.max]), su = Math.ceil((Math.max(...valori) + 1) / 5) * 5, giu = Math.floor((Math.min(...valori) - 1) / 5) * 5;
  const b = base(el, d, { alto: 190, sopra: 10, nome: d.nomeCuore }), { svg, x, basso, sopra } = b;
  const y = (v) => basso - ((basso - sopra) * (v - giu)) / (su - giu), passo = su - giu > 20 ? 10 : 5;
  griglia(b, y, Array.from({ length: Math.floor((su - giu) / passo) + 1 }, (_, k) => giu + k * passo), (v) => v + '°');
  svg.append(nodo('path', { d: fascia(d.cuore, x, y), class: 'gr-cuore' }));
  for (const k of ['min', 'max']) svg.append(nodo('path', { d: linea(d.cuore, x, y, k), class: 'gr-cuore-bordo' }));
  return b;
}

/** I due grafici sullo stesso asse del tempo, con mirino e riquadro comuni. Torna muovi(minuti) per il cursore. */
export function graficiTempo(elVolume, elCuore, d) {
  const quadri = [];
  for (const [el, disegna] of [[elVolume, disegnaVolume], [elCuore, disegnaCuore]]) {
    if (!el.clientWidth) continue; // nascosto: per esempio con i grammi illeggibili
    const b = disegna(el, d), scelta = nodo('line', { y1: b.sopra, y2: b.basso, class: 'gr-scelta' }), mirino = nodo('line', { y1: b.sopra, y2: b.basso, class: 'gr-mirino', visibility: 'hidden' });
    b.svg.append(scelta, mirino);
    const riquadro = elemento('div', 'gr-riquadro'); riquadro.hidden = true;
    el.replaceChildren(b.svg, riquadro);
    quadri.push({ ...b, scelta, mirino, riquadro });
  }
  const minuti = (q, ev) => {
    const r = q.svg.getBoundingClientRect(), px = ((ev.clientX - r.left) * q.largo) / r.width;
    return Math.round(Math.min(1, Math.max(0, (px - MARGINI.sinistra) / (q.destra - MARGINI.sinistra))) * d.max);
  };
  for (const q of quadri) {
    q.svg.addEventListener('pointermove', (ev) => {
      const m = minuti(q, ev), righe = d.leggi(m);
      for (const z of quadri) { z.mirino.setAttribute('visibility', 'visible'); z.mirino.setAttribute('x1', z.x(m)); z.mirino.setAttribute('x2', z.x(m)); }
      q.riquadro.replaceChildren(elemento('p', 'gr-quando', righe.quando), ...righe.valori.map(([classe, valore, nome]) => {
        const p = elemento('p', 'gr-riga'); p.append(elemento('span', 'gr-chiave ' + classe), elemento('strong', '', valore), elemento('span', '', nome)); return p;
      }));
      q.riquadro.hidden = false;
      const px = q.x(m), largo = q.riquadro.offsetWidth;
      q.riquadro.style.left = (px + 14 + largo > q.largo ? px - 14 - largo : px + 14) + 'px';
    });
    q.svg.addEventListener('pointerleave', () => { q.riquadro.hidden = true; for (const z of quadri) z.mirino.setAttribute('visibility', 'hidden'); });
    q.svg.addEventListener('click', (ev) => d.scegli(minuti(q, ev)));
  }
  const muovi = (m) => { for (const q of quadri) { const px = q.x(Math.min(m, d.max)); q.scelta.setAttribute('x1', px); q.scelta.setAttribute('x2', px); } };
  muovi(d.scelta);
  return muovi;
}

/** Barra divisa in parti: [{ classe, quota (0–1), testo, titolo }]. */
export function barra(el, nome, parti) {
  const b = elemento('div', 'gr-barra');
  b.setAttribute('role', 'img');
  b.setAttribute('aria-label', nome + ': ' + parti.map((p) => p.titolo).join(', '));
  for (const p of parti) if (p.quota > 0) {
    const s = elemento('span', p.classe, p.quota >= 0.14 ? p.testo : '');
    s.style.flexGrow = String(p.quota); s.title = p.titolo;
    b.append(s);
  }
  el.replaceChildren(b);
}
