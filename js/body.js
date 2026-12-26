// Body map: the figure from the animations, front and back, with muscles tinted by the app.
// <body-map tint='{"lat-iliac":2}'> paints regions in three strengths, zoom="lat-iliac,lat-lumb" shows only their surroundings, tap makes muscles clickable, deep="rhomb" takes the picture from the close view that shows a muscle under others.
import { W, H, STEP, KEYS, BOX } from './bodymap.js';
import { REGS, VIEWS, DEEP } from './atlasmap.js';
import { muscleOf, MUSCLES } from './muscles.js';
import { go } from './ui.js';

export const CALM = [118, 137, 154], HOT = [null, [150, 86, 80], [208, 112, 95], [255, 138, 116]];
// Reads some colour channels of a picture, one array each.
const read = async (f, ch) => {
  const i = new Image();
  i.src = new URL('anim/' + f, document.baseURI).href;
  await i.decode();
  const c = document.createElement('canvas');
  c.width = i.naturalWidth; c.height = i.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(i, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height;
  c.width = c.height = 0; // gives the memory back right away, Safari would keep it
  return ch.map((k) => { const o = new Uint8Array(n); for (let a = 0; a < n; a++) o[a] = d[a * 4 + k]; return o; });
};
const kept = new Map();
// The whole body, or one of the close views from atlasmap.js. id holds the place in KEYS plus one, in close views the place in REGS.
export function load(view = '') {
  if (!kept.has(view)) {
    const f = 'body' + (view && '-' + view);
    kept.set(view, Promise.all([read(f + '.webp', [0, 3]), read(f + '-id.webp', [0])]).then(([[light, alpha], [id]]) => ({ light, alpha, id: id.map((v) => Math.round(v / STEP)) })).catch((e) => { kept.delete(view); throw e; }));
    const old = [...kept.keys()].filter(Boolean);
    if (old.length > 3) kept.delete(old[0]);
  }
  return kept.get(view);
}
// Paints a part of a picture. colours: one per number in id, seam: draws a line between two coloured regions.
export function paint(c, { light, alpha, id }, stride, [x0, y0, w, h], colours, seam = 0) {
  c.width = w; c.height = h;
  const g = c.getContext('2d'), out = g.createImageData(w, h), o = out.data;
  for (let y = 0, k = 0; y < h; y++) for (let x = 0, i = (y + y0) * stride + x0; x < w; x++, i++, k += 4) {
    const a = id[i], q = colours[a] ?? CALM, r = x + seam < w ? id[i + seam] : a, d = y + seam < h ? id[i + seam * stride] : a;
    const s = light[i] / 190 * (seam && colours[a] && ((r !== a && colours[r]) || (d !== a && colours[d])) ? 0.45 : 1);
    o[k] = q[0] * s; o[k + 1] = q[1] * s; o[k + 2] = q[2] * s; o[k + 3] = alpha[i];
  }
  g.putImageData(out, 0, 0);
}
// The number of the nearest region within reach that passes the test.
export function near(id, w, h, x, y, reach, ok) {
  for (let r = 0; r <= reach; r += 4) for (let a = 0; a < (r ? 16 : 1); a++) {
    const X = Math.round(x + r * Math.cos(a * Math.PI / 8)), Y = Math.round(y + r * Math.sin(a * Math.PI / 8)), k = X >= 0 && Y >= 0 && X < w && Y < h ? id[Y * w + X] : 0;
    if (k && ok(k)) return k;
  }
  return 0;
}

// Only a sliver of the subscapularis shows, a picture of it would mislead.
export const visible = (r) => !!BOX[r] && r !== 'rot-int';
// Same proportions everywhere, with some of the body around for orientation. k: how many times larger the picture is than the overview.
function around(l, t, r, d, W, H, k = 1) {
  const h = Math.min(H, Math.max(d - t + 90 * k, (r - l + 60 * k) * 1.1, 380 * k)), w = Math.min(W, h / 1.1), cx = (l + r) / 2, cy = (t + d) / 2;
  return [Math.round(Math.min(Math.max(0, cx - w / 2), W - w)), Math.round(Math.min(Math.max(0, cy - h / 2), H - h)), Math.floor(w), Math.floor(h)];
}
// The part of the picture around some regions, on the side that shows them best.
export function frame(rs) {
  const b = rs.filter(visible).map((r) => BOX[r]);
  if (!b.length) return null;
  const side = b.filter((x) => x[0]).length * 2 > b.length ? 1 : 0, s = b.filter((x) => x[0] === side);
  const [x, y, w, h] = around(Math.min(...s.map((x) => x[1])), Math.min(...s.map((x) => x[2])), Math.max(...s.map((x) => x[3])), Math.max(...s.map((x) => x[4])), W, H);
  return [x + side * W, y, w, h];
}
customElements.define('body-map', class extends HTMLElement {
  async connectedCallback() {
    const tint = JSON.parse(this.getAttribute('tint') || '{}'), z = this.getAttribute('zoom'), deep = DEEP[this.getAttribute('deep')], v = deep && VIEWS[deep[0]];
    const f = v ? around(...deep.slice(1), ...v.size, v.size[0] / v.box[2]) : (z && frame(z.split(','))) || [0, 0, W * 2, H];
    const c = document.createElement('canvas');
    this.replaceChildren(c);
    this.style.aspectRatio = `${f[2]}/${f[3]}`;
    this.setAttribute('role', 'img');
    let d;
    try { d = await load(deep?.[0]); } catch { this.remove(); return; }
    const hot = (r) => HOT[tint[r] ?? 0];
    paint(c, d, v ? v.size[0] : W * 2, f, v ? REGS.map(hot) : [null, ...KEYS.map(hot)]);
    if (!this.hasAttribute('tap')) return;
    c.addEventListener('click', (e) => {
      const b = c.getBoundingClientRect(), k = near(d.id, W * 2, H, (e.clientX - b.left) / b.width * W * 2, (e.clientY - b.top) / b.height * H, 44, () => true);
      if (k) go('#/muscle/' + muscleOf[KEYS[k - 1]].id);
    });
  }
});
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
// sets: {region: number of sets}, steps: from how many sets the second and third strength start.
export function setsMap(sets, [two, three]) {
  const tint = {};
  for (const [r, v] of Object.entries(sets)) if (v > 0) tint[r] = v >= three ? 3 : v >= two ? 2 : 1;
  // Each muscle is named once, by its most trained part.
  const names = (n) => MUSCLES.filter((m) => Math.max(0, ...m.regions.map((r) => tint[r] ?? 0)) === n).map((m) => m.name.toLowerCase());
  return `<body-map tap tint="${esc(JSON.stringify(tint))}" aria-label="${esc(`Body from the front and back. Most sets: ${names(3).join(', ') || 'none yet'}. Fewer sets: ${[...names(2), ...names(1)].join(', ') || 'none'}.`)}"></body-map><p class="mapkey"><i style="background:#76899A"></i>None<i style="background:#96564F"></i>Under ${two}<i style="background:#D0705F"></i>From ${two}<i style="background:#FF8A74"></i>From ${three}</p>`;
}
export const fibreMap = (r, all, name) => (DEEP[r] ? `<body-map deep="${r}" tint='{"${r}":3}' aria-label="${esc(name)} highlighted on the body, the muscles above are lifted off"></body-map>` : visible(r) ? `<body-map zoom="${all.filter((x) => BOX[x]?.[0] === BOX[r][0]).join(',')}" tint='{"${r}":3}' aria-label="${esc(name)} highlighted on the body"></body-map>` : '');
