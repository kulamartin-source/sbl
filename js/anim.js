// Pictures and animations of the exercises. One file is a vertical strip of frames, CSS moves it frame by frame.
import { MEDIA, FRAMES, COLS, ROWS, THUMBS, MB } from './media.js';
import { esc, ICON } from './util.js';

const KEYS = Object.keys(MEDIA), CACHE = 'paka-anim';
document.documentElement.style.setProperty('--thumbs', `url("${new URL(THUMBS, document.baseURI)}")`);
document.documentElement.style.setProperty('--frames', FRAMES);
export { MB };

// Muscles no camera can see.
const HIDDEN = { 'int-rotation': 'The main muscle, the subscapularis, is hidden under the shoulder blade.' };
// A custom exercise shows the library exercise it is based on.
export const picOf = (x) => (MEDIA[x.id] ? x.id : MEDIA[x.base] ? x.base : null);
const url = (id) => new URL(`anim/${id}.webp?v=${MEDIA[id][1]}`, document.baseURI).href;

export function thumb(x) {
  const id = picOf(x), k = KEYS.indexOf(id);
  return id ? `<i class="th" style="background-position:${k % COLS / (COLS - 1) * 100}% ${Math.floor(k / COLS) / (ROWS - 1) * 100}%"></i>` : `<i class="th none">${ICON.workout}</i>`;
}
// Someone who asked the system for less motion gets a still picture and starts the animation by hand.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const button = (on) => `<button data-act="anim" aria-label="${on ? 'Pause animation' : 'Play animation'}">${on ? ICON.pause : ICON.play}</button>`;
export function player(x) {
  const id = picOf(x);
  if (!id) return '';
  const [h, , loop] = MEDIA[id], on = !still();
  return `<figure class="anim${on ? ' run' : ''}"><img src="${url(id)}" alt="Animation of ${esc(x.name)}, working muscles in red" width="480" height="${h}" class="${loop ? 'loop' : ''}" style="aspect-ratio:480/${h}${loop ? `;--dur:${loop}s` : ''}">${button(on)}<figcaption><i></i>Main muscles<i class="s"></i>Helping${HIDDEN[id] ? `<small>${HIDDEN[id]}</small>` : ''}</figcaption></figure>`;
}
export function toggle(b) {
  const f = b.closest('.anim'), on = !f.classList.contains('run') || f.classList.contains('paused');
  f.classList.add('run');
  f.classList.toggle('paused', !on);
  b.outerHTML = button(on);
  f.querySelector('button').focus({ preventScroll: true });
}
document.addEventListener('error', (e) => {
  if (e.target.matches?.('.anim img')) e.target.closest('.anim').outerHTML = '<p class="card soft">The animation is not saved on this phone yet. It loads when you are online.</p>';
}, true);

// Saves strips for use without a signal and drops outdated ones.
export async function keep(ids, step) {
  if (!('caches' in window)) return 0;
  const c = await caches.open(CACHE), have = new Set((await c.keys()).map((r) => r.url)), all = new Set(KEYS.map(url));
  for (const u of have) if (!all.has(u)) await c.delete(u);
  let n = 0;
  for (const id of new Set(ids)) {
    const u = url(id);
    if (!have.has(u)) { const r = await fetch(u); if (!r.ok) throw new Error('Download failed.'); await c.put(u, r); }
    step?.(++n);
  }
  return n;
}
export const keepAll = (step) => keep(KEYS, step);
export const total = KEYS.length;
export async function kept() { if (!('caches' in window)) return 0; const c = await caches.open(CACHE), all = new Set(KEYS.map(url)); return (await c.keys()).filter((r) => all.has(r.url)).length; }
