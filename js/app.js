// Routing, bottom bar, event handling.
import { S, load, onError, getEx } from './store.js';
import { ICON } from './util.js';
import { acts, inputs, changes, R, toast, chartPointer, spy } from './ui.js';
import { home, historyList, detail, routine, restBar } from './v-train.js';
import { learn, muscle, exercise } from './v-learn.js';
import { know } from './v-know.js';
import { progress, settings } from './v-progress.js';
import { hevyList, hevyOne } from './v-hevy.js';
import { builder } from './v-build.js';
import { year } from './v-stats.js';
import { keep, picOf } from './anim.js';

const $ = (id) => document.getElementById(id);
const parts = () => (location.hash.slice(2) || '').split('/').map(decodeURIComponent);
const ROUTES = { '': home, history: historyList, t: detail, r: routine, learning: learn, muscle, exercise, know, progress, year, settings, hevy: (key) => (key ? hevyOne(key) : hevyList()), build: builder };
const TAB = { learning: 'learning', muscle: 'learning', exercise: 'learning', know: 'learning', progress: 'progress', year: 'progress', settings: 'progress', hevy: 'progress' };
const scrolls = {};
let shown = null, steps = 0;

R.rest = () => restBar(parts()[0] === '' );
R.render = () => {
  const [p, a] = parts(), y = scrollY, same = shown === location.hash;
  if (!same) scrolls[shown] = y;
  $('app').innerHTML = (ROUTES[p] ?? home)(a);
  document.querySelectorAll('nav a').forEach((l, i) => { if (l.dataset.tab === (TAB[p] ?? 'workout')) { l.setAttribute('aria-current', 'page'); l.parentElement.style.setProperty('--i', i); } else l.removeAttribute('aria-current'); });
  R.rest();
  // stay: the next screen is the same picture from closer up, so the page does not move.
  scrollTo(0, same || R.stay ? y : R.forward ? 0 : scrolls[location.hash] ?? 0);
  // Only on the way in: going back with a swipe is animated by the system.
  if (!same && !R.stay && R.forward && shown !== null && !matchMedia('(prefers-reduced-motion: reduce)').matches) $('app').animate({ opacity: [0, 1], translate: ['0 10px', '0 0'] }, { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
  R.stay = false;
  shown = location.hash;
  spy();
  document.title = ($('app').querySelector('h1')?.textContent || 'Workout') + ' | SBL';
};

history.scrollRestoration = 'manual';
addEventListener('hashchange', () => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); if (!R.swap) steps = R.forward ? steps + 1 : Math.max(0, steps - 1); R.render(); R.forward = R.swap = false; });
acts.back = (b, e) => { if (steps > 0) { e.preventDefault(); history.back(); } };

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b) acts[b.dataset.act]?.(b, e);
  const a = e.target.closest('a[href^="#"]');
  if (a && !e.defaultPrevented && a.getAttribute('href') !== location.hash) R.forward = true;
});
document.addEventListener('input', (e) => { const k = e.target.dataset?.inp; if (k) inputs[k]?.(e.target); });
document.addEventListener('change', (e) => { const k = e.target.dataset?.chg; if (k) changes[k]?.(e.target); });
document.addEventListener('focusin', (e) => { if (e.target.dataset?.inp === 'set') e.target.select(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input:not([type=checkbox])') && !e.target.form) e.target.blur(); });
document.addEventListener('pointerdown', chartPointer);
document.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' ? e.buttons : true) chartPointer(e); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) R.rest(); });
setInterval(() => R.rest(), 500);

// The keyboard covers the bottom of the screen, sheets move above it.
visualViewport?.addEventListener('resize', () => { const v = visualViewport; document.documentElement.style.setProperty('--kb', v.scale > 1.01 ? '0px' : Math.max(0, Math.round(document.documentElement.clientHeight - v.height - v.offsetTop)) + 'px'); });

document.querySelector('nav').innerHTML = '<i></i>' + [['workout', 'Workout', '#/'], ['learning', 'Learning', '#/learning'], ['progress', 'Progress', '#/progress']].map(([k, n, h]) => `<a href="${h}" data-tab="${k}">${ICON[k]}${n}</a>`).join('');
onError.fn = () => toast('Saving failed. Check the free space on your phone.', null, 0);

try { await load(); R.render(); } catch (e) {
  console.error(e);
  $('app').innerHTML = '<header class="top"><h1>The data cannot be opened</h1></header><p>The browser did not allow storage. SBL does not work in a private window, open it in a normal Safari window or from the Home Screen.</p>';
}

// Offline: the app is stored on the phone, a new version is offered in a bar.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || new URLSearchParams(location.search).has('sw'))) {
  const had = !!navigator.serviceWorker.controller;
  const reg = await navigator.serviceWorker.register('sw.js');
  // iOS keeps an app from the Home Screen in memory for days, so it asks again on every return. Another message can replace the offer, then it comes back.
  const offer = () => { if (reg.waiting && navigator.serviceWorker.controller && $('toast').hidden) toast('A new version is ready.', ['Load', () => reg.waiting?.postMessage('skip')], 0); };
  let asked = Date.now();
  offer();
  reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') offer(); }); });
  addEventListener('hashchange', offer);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    offer();
    if (Date.now() - asked > 600000) { asked = Date.now(); reg.update().catch(() => {}); }
  });
  let once = false;
  // Animations of the exercises you really do are saved ahead, so they work in a gym without a signal.
  if (had) setTimeout(() => { if (navigator.onLine) keep([...S.routines, ...S.workouts.slice(0, 40)].flatMap((w) => w.ex.map((x) => picOf(getEx(x.id)))).filter(Boolean)).catch(() => {}); }, 5000);
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; location.reload(); } });
}
