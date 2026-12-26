// The body in Learning. A tap zooms in on a part of it, its muscles light up and a labelled line leads to each of them.
// <body-atlas> shows the whole body, <body-atlas view="back"> a close view. When one replaces the other on the same page, the picture glides between them.
import { W, H, KEYS } from './bodymap.js';
import { REGS, VIEWS } from './atlasmap.js';
import { REGIONS, MUSCLES, muscleOf } from './muscles.js';
import { load, paint, near } from './body.js';
import { acts, go, R } from './ui.js';
import { esc, ICON } from './util.js';

// name, the same part from the other side, what the picture shows under the surface
export const GROUPS = {
  chest: ['Chest and shoulders', 'back', 'On the left the chest and front delt are lifted off.'],
  core: ['Core', 'back'],
  'arm-front': ['Front of the arm', 'arm-back'],
  'thigh-front': ['Hips and front of the thighs', 'glutes', 'On the left the abdominal wall is lifted off.'],
  shin: ['Shins', 'calf'],
  back: ['Back', 'chest', 'On the right the traps and lats are lifted off.'],
  'arm-back': ['Back of the arm', 'arm-front'],
  glutes: ['Glutes and back of the thighs', 'thigh-front', 'On the right gluteus maximus and the long hamstrings are lifted off.'],
  calf: ['Calves', 'shin', 'On the right gastrocnemius is lifted off.'],
};
const PART = { bricho: 1, biceps: 2, flexory: 2, triceps: 2, predlokti: 2, kvadriceps: 3, hamstringy: 3, hyzde: 3, adduktory: 3, kycel: 3, lytka: 4 };
const BY = [['chest', 'core', 'arm-front', 'thigh-front', 'shin'], ['back', 'back', 'arm-back', 'glutes', 'calf']];
// The close view that opens after a tap on a region, seen from the front (0) or back (1).
export const viewOf = (region, side) => BY[side][PART[muscleOf[region].id] ?? 0];
export const regionsOf = (view) => Object.keys(VIEWS[view].at);
export const musclesOf = (view) => MUSCLES.filter((m) => regionsOf(view).some((r) => m.regions.includes(r)));

// Names that need the muscle next to them, and shorter ones.
const SHORT = { 'ham-bi': ['Hamstrings', 'the long ones'], 'ham-short': ['Short head', 'Biceps femoris'], 'glute-med': ['Gluteus medius'], 'add-other': ['Adductors'], erector: ['Spinal erectors'] };
const WITH = { prsa: 'Chest', lats: 'Lats', biceps: 'Biceps', triceps: 'Triceps' };
export const labelOf = (r) => SHORT[r] ?? (r === 'teres' ? ['Teres major'] : [REGIONS[r], WITH[muscleOf[r].id]]);

// Long names break in two near the middle, which keeps the label narrow.
export function twoLines(n) {
  const at = [...n.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - n.length / 2) - Math.abs(b - n.length / 2))[0];
  return n.length > 13 && at ? n.slice(0, at) + '<br>' + n.slice(at + 1) : n;
}

// Neighbours get different shades, so one can tell where a muscle ends.
const TONES = [[255, 138, 116], [214, 98, 84], [255, 176, 152]], LIT = [255, 206, 190], REST = [150, 86, 80];
const tone = (view) => { const rs = regionsOf(view); return (r) => (rs.includes(r) ? TONES[rs.indexOf(r) % 3] : null); };

// An arm is shown alone. After a tap on the other one the picture is mirrored.
let flip = false;
// The atlas shown last. On innerHTML some browsers report the new element before the old one's end, so both orders have to work.
let cur = null;
const justLeft = (p) => p && (p.el ? !p.el.isConnected : performance.now() - p.gone < 200);
const mirrored = (view) => flip && /^arm/.test(view ?? '');
const box = (view, m) => { const v = VIEWS[view], [x, y, w, h] = v.box; return [v.side * W + (m ? W - x - w : x), y, w, h]; };
const place = (view, m) => { if (!view) return 'none'; const [x, y, w] = box(view, m); return `scale(${2 * W / w}) translate(${-x / (2 * W) * 100}%,${-y / H * 100}%)`; };

// Finds the best places for a column of labels, in steps of 4 px: near their muscles, not over each other and not over a point (hides counts those).
// Works out the cheapest way to fit each set of labels above each height, so the order is free too.
export function arrange(labels, height, step = 4) {
  const n = labels.length, rows = Math.floor(height / step) + 1, full = 2 ** n - 1, cells = labels.map((l) => Math.ceil((l.h + 4) / step));
  const cost = labels.map((l) => Array.from({ length: rows }, (_, y) => Math.abs(y * step + l.h / 2 - l.py) + 1000 * l.hides(y * step)));
  const best = Array.from({ length: full + 1 }, () => new Float64Array(rows + 1).fill(Infinity)), last = best.map(() => new Int8Array(rows + 1).fill(-1));
  best[0].fill(0);
  for (let set = 1; set <= full; set++) for (let y = 1; y <= rows; y++) {
    best[set][y] = best[set][y - 1];
    for (let i = 0; i < n; i++) if (set >> i & 1 && y >= cells[i]) {
      const c = best[set ^ 1 << i][y - cells[i]] + cost[i][y - cells[i]];
      if (c < best[set][y]) { best[set][y] = c; last[set][y] = i; }
    }
  }
  const out = Array(n).fill(0);
  for (let set = full, y = rows; set && y > 0;) { const i = last[set][y]; if (i < 0) y--; else { y -= cells[i]; out[i] = y * step; set ^= 1 << i; } }
  return out;
}

customElements.define('body-atlas', class extends HTMLElement {
  async connectedCallback() {
    const view = this.getAttribute('view'), m = mirrored(view), v = VIEWS[view], from = justLeft(cur) ? cur : { view, flip: m };
    cur = this.state = { el: this, view, flip: m };
    this.style.aspectRatio = v ? `${v.box[2]}/${v.box[3]}` : `${2 * W}/${H}`;
    this.innerHTML = `<div class="world"><canvas class="f"></canvas><canvas class="b"></canvas>${v ? '<canvas class="near"></canvas>' : ''}</div>${v ? `<svg aria-hidden="true"></svg>${regionsOf(view).map((r) => { const [n, of] = labelOf(r); return `<a href="#/muscle/${muscleOf[r].id}" data-r="${r}" class="${(v.at[r][0] === 1) !== m ? 'r' : 'l'}"><b>${twoLines(n)}</b>${of ? `<span>${of}</span>` : ''}</a>`; }).join('')}` : ''}`;
    const $ = (s) => this.querySelector(s), world = $('.world'), F = $('.f'), B = $('.b'), N = $('.near'), side = v?.side;
    world.style.transform = place(view, m);
    const moving = (from.view !== view || from.flip !== m) && !matchMedia('(prefers-reduced-motion: reduce)').matches, T = { duration: 520, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'backwards' };
    const seen = (w, s) => (w && VIEWS[w].side !== s ? 0 : 1);
    [F, B].forEach((c, s) => { c.style.opacity = seen(view, s); if (moving) c.animate({ opacity: [seen(from.view, s), seen(view, s)] }, T); });
    const glide = moving ? world.animate({ transform: [place(from.view, from.flip), place(view, m)] }, T) : null;
    let all;
    try { all = await load(); } catch { this.remove(); return; }
    // On the way out the group stays lit until the whole body is back.
    const lit = v ? tone(view) : () => null, cols = [null, ...KEYS.map(lit)];
    paint(F, all, W * 2, [0, 0, W, H], cols); paint(B, all, W * 2, [W, 0, W, H], cols);
    if (!v) { world.addEventListener('click', (e) => this.open(e, all)); return; }
    const [x, y, w, h] = box(view, m), css = { left: x / (2 * W), top: y / H, width: w / (2 * W), height: h / H };
    for (const k in css) N.style[k] = css[k] * 100 + '%';
    if (m) N.style.transform = 'scaleX(-1)';
    let d;
    try { d = await load(view); } catch { N.remove(); }
    if (!this.isConnected) return;
    if (d) {
      const draw = (one) => paint(N, d, v.size[0], [0, 0, ...v.size], REGS.map((r) => (one && lit(r) ? (r === one ? LIT : REST) : lit(r))), 2);
      draw();
      const left = glide ? Math.max(0, T.duration - (glide.currentTime ?? 0)) : 0;
      if (left) { N.animate({ opacity: [0, 1] }, { duration: left, easing: 'ease-in' }); [F, B][side].animate({ opacity: [1, 1, 0] }, { duration: left + 60 }); }
      [F, B][side].style.opacity = 0;
      let on = null;
      const show = (r) => { if (r !== on) { on = r; draw(r); this.querySelectorAll('[data-r]').forEach((a) => a.classList.toggle('on', a.dataset.r === r)); } };
      this.querySelectorAll('a').forEach((a) => { a.addEventListener('pointerenter', () => show(a.dataset.r)); a.addEventListener('pointerleave', () => show(null)); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) show(a.dataset.r); }); a.addEventListener('blur', () => show(null)); });
      N.addEventListener('click', (e) => {
        const b = N.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, k = near(d.id, ...v.size, (m ? 1 - px : px) * v.size[0], (e.clientY - b.top) / b.height * v.size[1], 48, (i) => !!lit(REGS[i]));
        if (k) go('#/muscle/' + muscleOf[REGS[k]].id);
      });
    }
    try { await glide?.finished; } catch { return; }
    if (!this.isConnected) return;
    this.watch = new ResizeObserver(() => this.lay(v, m));
    this.watch.observe(this);
    document.fonts?.ready.then(() => { if (this.isConnected) this.lay(v, m); });
    this.classList.add('named');
  }
  disconnectedCallback() {
    this.watch?.disconnect();
    if (this.state) { this.state.el = null; this.state.gone = performance.now(); }
    this.querySelectorAll('canvas').forEach((c) => { c.width = c.height = 0; }); // Safari keeps the memory of old canvases for long
  }
  // Puts the labels next to the picture and draws the lines. On narrow screens the box grows until all labels fit.
  lay(v, m) {
    const wide = this.clientWidth, pic = wide * v.box[3] / v.box[2];
    if (!wide) return;
    const cols = ['l', 'r'].map((c) => [...this.querySelectorAll('a.' + c)].map((a) => {
      const [, x, y] = v.at[a.dataset.r], w = a.offsetWidth;
      return { a, r: a.dataset.r, px: (m ? 1 - x / v.size[0] : x / v.size[0]) * wide, py: y / v.size[1] * pic, h: a.offsetHeight, from: c === 'l' ? 4 : wide - 4 - w, to: c === 'l' ? 4 + w : wide - 4, edge: c === 'l' ? 4 + w : wide - 4 - w };
    }));
    const high = Math.max(pic, ...cols.map((c) => c.reduce((n, l) => n + Math.ceil(l.h / 4) * 4 + 4, 0)));
    this.style.minHeight = high > pic ? high + 'px' : '';
    const over = (l, x) => x > l.from - 7 && x < l.to + 7;
    const lines = cols.flatMap((c) => {
      const ys = arrange(c.map((l) => ({ ...l, hides: (y) => c.filter((d) => over(l, d.px) && d.py > y - 7 && d.py < y + l.h + 7).length })), high);
      return c.map((l, i) => {
        const y = ys[i], from = over(l, l.px) ? `${l.px} ${y + l.h < l.py ? y + l.h : y}` : `${l.edge} ${y + l.h / 2}`;
        l.a.style.top = y + 'px';
        return `<path data-r="${l.r}" d="M${from}L${l.px} ${l.py}"/><circle data-r="${l.r}" cx="${l.px}" cy="${l.py}" r="3.5"/>`;
      });
    });
    const s = this.querySelector('svg');
    s.setAttribute('viewBox', `0 0 ${wide} ${high}`);
    s.innerHTML = lines.join('');
  }
  open(e, all) {
    const b = this.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 * W, y = (e.clientY - b.top) / b.height * H, k = near(all.id, W * 2, H, x, y, 90, () => true);
    if (!k) return;
    const s = x >= W ? 1 : 0;
    flip = x - s * W > W / 2;
    R.stay = true;
    go('#/learning/' + viewOf(KEYS[k - 1], s));
  }
});

export const atlas = (view) => {
  if (!view) return '<section class="card"><h2>Tap a part of the body</h2><body-atlas role="group" aria-label="Body from the front and back, the same muscles are in the list below"></body-atlas></section>';
  const [name, other, deep] = GROUPS[view];
  return `<section class="card"><h2>${esc(name)}</h2><body-atlas view="${view}" role="group" aria-label="${esc(name)}, pick a muscle"></body-atlas>${deep ? `<p class="small">${deep}</p>` : ''}<div class="row"><a class="btn second" href="#/learning" data-act="back">${ICON.out}Whole body</a><a class="btn second" href="#/learning/${other}" data-act="turn">${ICON.turn}Other side</a></div></section>`;
};
acts.turn = (b, e) => { e.preventDefault(); R.stay = R.swap = true; location.replace(b.getAttribute('href')); };
