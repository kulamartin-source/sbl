// Small helpers: formatting, plurals, icons.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = 'en-GB';
const nf = new Intl.NumberFormat(L, { maximumFractionDigits: 2 });
const nf1 = new Intl.NumberFormat(L, { maximumFractionDigits: 1 });
export const num = (v) => nf.format(v);
export const num1 = (v) => nf1.format(v);
// Accepts both 62.5 and 62,5. The iPhone keypad offers a comma or a dot depending on the region.
export const parseNum = (s) => {
  const t = String(s).trim().replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
};
// A number as text for an input. No thousands separator, parseNum would take the comma for a decimal one.
export const plain = (v) => (v == null ? '' : String(Math.round(v * 100) / 100));
export const plural = (n, one, many = one + 's') => `${num(n)} ${n === 1 ? one : many}`;
export const sets = (n) => plural(n, 'set');
const df = new Intl.DateTimeFormat(L, { weekday: 'short', day: 'numeric', month: 'short' });
const dfy = new Intl.DateTimeFormat(L, { day: 'numeric', month: 'short', year: 'numeric' });
export const day = (t) => (new Date(t).getFullYear() === new Date().getFullYear() ? df : dfy).format(t);
export const date = (t, o) => new Date(t).toLocaleDateString(L, o);
export const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
export const duration = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const svg = (d, size = 24, w = 2) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICON = {
  workout: svg('<path d="M3 12h2M19 12h2M6 7v10M9 5v14M15 5v14M18 7v10M9 12h6"/>'),
  learning: svg('<path d="M4 18 18 6M4 18h16M13 18a8 8 0 0 0-2.6-5.6"/>'),
  progress: svg('<path d="M4 19V5M4 19h16M8 15l4-5 3 3 5-7"/>'),
  back: svg('<path d="M15 5l-7 7 7 7"/>', 18),
  next: svg('<path d="M9 5l7 7-7 7"/>', 18),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 20, 3),
  play: svg('<path d="M8 5v14l11-7z" fill="currentColor"/>', 20),
  pause: svg('<path d="M8 5v14M16 5v14"/>', 20, 3.5),
  up: svg('<path d="M12 19V5M6 11l6-6 6 6"/>', 20),
  down: svg('<path d="M12 5v14M6 13l6 6 6-6"/>', 20),
  top: svg('<path d="M5 4h14M12 20V9M7 14l5-5 5 5"/>', 20),
  grab: svg('<path d="M5 8h14M5 12h14M5 16h14"/>', 22),
  out: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8 11h6"/>', 20),
  turn: svg('<path d="M4 10c0-2 3.6-4 8-4s8 2 8 4-3.6 4-8 4h-3M12 11l-3 3 3 3"/>', 20),
  settings: svg('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>', 20),
};

// One set as text, used in history and in the Previous column.
export const setText = (s) => {
  if (s.sec) return (s.kg ? num(s.kg) + ' kg, ' : '') + num(s.sec) + ' s';
  if (s.km) return num(s.km) + ' km';
  if (s.reps == null) return s.kg ? num(s.kg) + ' kg' : '–';
  return s.kg ? `${num(s.kg)} × ${num(s.reps)}` : plural(s.reps, 'rep');
};
