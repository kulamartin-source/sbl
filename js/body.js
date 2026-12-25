// Body map: the figure from the animations, front and back, with muscles tinted by the app.
// <body-map tint='{"lat-iliac":2}'> paints regions in three strengths, zoom="lat-iliac,lat-lumb" shows only their surroundings, tap makes muscles clickable.
import { W, H, STEP, KEYS, BOX } from './bodymap.js';
import { muscleOf, MUSCLES } from './muscles.js';

const HOT = [null, [150, 86, 80], [208, 112, 95], [255, 138, 116]], CALM = [118, 137, 154];
let data;
const pixels = async (f) => {
  const i = new Image();
  i.src = new URL('anim/' + f, document.baseURI).href;
  await i.decode();
  const c = document.createElement('canvas');
  c.width = i.naturalWidth; c.height = i.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(i, 0, 0);
  return g.getImageData(0, 0, c.width, c.height).data;
};
const load = () => (data ??= Promise.all([pixels('body.webp'), pixels('body-id.webp')]).catch((e) => { data = null; throw e; }));
const regionAt = (id, x, y) => KEYS[Math.round(id[(y * W * 2 + x) * 4] / STEP) - 1];

// Only a sliver of the subscapularis shows, a picture of it would mislead.
export const visible = (r) => !!BOX[r] && r !== 'rot-int';
// The part of the picture around some regions, on the side that shows them best.
export function frame(rs) {
  const b = rs.filter(visible).map((r) => BOX[r]);
  if (!b.length) return null;
  const side = b.filter((x) => x[0]).length * 2 > b.length ? 1 : 0, s = b.filter((x) => x[0] === side);
  let l = Math.min(...s.map((x) => x[1])), t = Math.min(...s.map((x) => x[2])), r = Math.max(...s.map((x) => x[3])), d = Math.max(...s.map((x) => x[4]));
  // Same proportions everywhere, with some of the body around for orientation.
  const h = Math.min(H, Math.max(d - t + 90, (r - l + 60) * 1.1, 380)), w = Math.min(W, h / 1.1), cx = (l + r) / 2, cy = (t + d) / 2;
  l = Math.round(Math.min(Math.max(0, cx - w / 2), W - w)); t = Math.round(Math.min(Math.max(0, cy - h / 2), H - h));
  return [l + side * W, t, Math.floor(w), Math.floor(h)];
}
customElements.define('body-map', class extends HTMLElement {
  async connectedCallback() {
    const tint = JSON.parse(this.getAttribute('tint') || '{}'), z = this.getAttribute('zoom'), [x0, y0, w, h] = (z && frame(z.split(','))) || [0, 0, W * 2, H];
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    this.replaceChildren(c);
    this.style.aspectRatio = `${w}/${h}`;
    this.setAttribute('role', 'img');
    let px, id;
    try { [px, id] = await load(); } catch { this.remove(); return; }
    const g = c.getContext('2d'), out = g.createImageData(w, h), o = out.data, col = [CALM, ...KEYS.map((k) => HOT[tint[k] ?? 0] ?? CALM)];
    for (let y = 0, k = 0; y < h; y++) for (let x = 0, i = ((y + y0) * W * 2 + x0) * 4; x < w; x++, i += 4, k += 4) {
      const q = col[Math.round(id[i] / STEP)] ?? CALM, s = px[i] / 190;
      o[k] = q[0] * s; o[k + 1] = q[1] * s; o[k + 2] = q[2] * s; o[k + 3] = px[i + 3];
    }
    g.putImageData(out, 0, 0);
    if (!this.hasAttribute('tap')) return;
    c.addEventListener('click', (e) => {
      const b = c.getBoundingClientRect(), x = Math.round((e.clientX - b.left) / b.width * w) + x0, y = Math.round((e.clientY - b.top) / b.height * h) + y0;
      // The nearest muscle within a fingertip.
      for (let r = 0; r <= 44; r += 4) for (let a = 0; a < (r ? 16 : 1); a++) {
        const X = Math.round(x + r * Math.cos(a * Math.PI / 8)), Y = Math.round(y + r * Math.sin(a * Math.PI / 8)), k = X >= 0 && Y >= 0 && X < W * 2 && Y < H ? regionAt(id, X, Y) : null;
        if (k) { location.hash = '#/muscle/' + muscleOf[k].id; return; }
      }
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
export const fibreMap = (r, all, name) => (visible(r) ? `<body-map zoom="${all.filter((x) => BOX[x]?.[0] === BOX[r][0]).join(',')}" tint='{"${r}":3}' aria-label="${esc(name)} highlighted on the body"></body-map>` : '');
