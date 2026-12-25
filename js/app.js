// Směrování, spodní lišta, obsluha událostí.
import { load, onError } from './store.js';
import { ICON } from './util.js';
import { acts, inputs, changes, R, toast } from './ui.js';
import { home, historyList, detail, routine, restBar } from './v-train.js';
import { learn, muscle, exercise } from './v-learn.js';
import { progress, trendPointer } from './v-progress.js';

const $ = (id) => document.getElementById(id);
const parts = () => (location.hash.slice(2) || '').split('/').map(decodeURIComponent);
const ROUTES = { '': home, historie: historyList, t: detail, r: routine, learning: learn, sval: muscle, cvik: exercise, progres: progress };
const TAB = { learning: 'learning', sval: 'learning', cvik: 'learning', progres: 'progres' };
const scrolls = {};
let shown = null, steps = 0;

R.rest = () => restBar(parts()[0] === '' );
R.render = () => {
  const [p, a] = parts(), y = scrollY, same = shown === location.hash;
  if (!same) scrolls[shown] = y;
  $('app').innerHTML = (ROUTES[p] ?? home)(a);
  document.querySelectorAll('nav a').forEach((l) => { if (l.dataset.tab === (TAB[p] ?? 'trenink')) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
  R.rest();
  scrollTo(0, same ? y : R.forward ? 0 : scrolls[location.hash] ?? 0);
  shown = location.hash;
  document.title = ($('app').querySelector('h1')?.textContent || 'Trénink') + ' | Páka';
};

history.scrollRestoration = 'manual';
addEventListener('hashchange', () => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); R.forward ? steps++ : steps = Math.max(0, steps - 1); R.render(); R.forward = false; });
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
document.addEventListener('pointerdown', trendPointer);
document.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' ? e.buttons : true) trendPointer(e); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) R.rest(); });
setInterval(() => R.rest(), 500);

document.querySelector('nav').innerHTML = [['trenink', 'Trénink', '#/'], ['learning', 'Learning', '#/learning'], ['progres', 'Progres', '#/progres']].map(([k, n, h]) => `<a href="${h}" data-tab="${k}">${ICON[k]}${n}</a>`).join('');
onError.fn = () => toast('Uložení se nepovedlo. Zkontroluj volné místo v telefonu.', null, 0);

try { await load(); R.render(); } catch (e) {
  console.error(e);
  $('app').innerHTML = '<header class="top"><h1>Data nejdou otevřít</h1></header><p>Prohlížeč nepovolil úložiště. V anonymním okně Páka nefunguje, otevři ji v běžném okně Safari nebo z plochy.</p>';
}

// Offline: aplikace se uloží do telefonu, nová verze se nabídne lištou.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || new URLSearchParams(location.search).has('sw'))) {
  const had = !!navigator.serviceWorker.controller;
  const reg = await navigator.serviceWorker.register('sw.js');
  const offer = (w) => toast('Je připravená nová verze.', ['Načíst', () => w.postMessage('skip')], 0);
  if (reg.waiting && had) offer(reg.waiting);
  reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); }); });
  let once = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; location.reload(); } });
}
