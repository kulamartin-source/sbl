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
const solid = (d) => svg(d).replace('fill="none" stroke="currentColor"', 'fill="currentColor"');
export const ICON = {
  workout: solid('<rect x="1.2" y="9.3" width="2.8" height="5.4" rx="1.3"/><rect x="4.9" y="5.8" width="3.8" height="12.4" rx="1.7"/><rect x="8" y="10.7" width="8" height="2.6"/><rect x="15.3" y="5.8" width="3.8" height="12.4" rx="1.7"/><rect x="20" y="9.3" width="2.8" height="5.4" rx="1.3"/>'),
  learning: solid('<path d="M11.2 6.5C9.3 5.1 6.9 4.5 3.9 4.5c-.9 0-1.6.7-1.6 1.6v10.6c0 .9.7 1.5 1.6 1.5 2.9 0 5.3.5 7.3 1.7zM12.8 6.5c1.9-1.4 4.3-2 7.3-2 .9 0 1.6.7 1.6 1.6v10.6c0 .9-.7 1.5-1.6 1.5-2.9 0-5.3.5-7.3 1.7z"/>'),
  progress: solid('<rect x="3" y="12.5" width="4.6" height="7.5" rx="1.5"/><rect x="9.7" y="8.3" width="4.6" height="11.7" rx="1.5"/><rect x="16.4" y="4" width="4.6" height="16" rx="1.5"/>'),
  back: svg('<path d="M14.5 5l-7 7 7 7"/>', 22, 2.4),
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
  settings: svg('<circle cx="12" cy="12" r="6.4" stroke-width="2.2"/><circle cx="12" cy="12" r="2.1"/><path stroke-width="3.4" stroke-linecap="butt" d="M12 2v3.2M12 18.8V22M2 12h3.2M18.8 12H22M4.93 4.93l2.26 2.26M16.81 16.81l2.26 2.26M4.93 19.07l2.26-2.26M16.81 7.19l2.26-2.26"/>'),
  info: svg('<path d="M12 11v6"/><circle cx="12" cy="7.3" r=".7" fill="currentColor"/>', 24, 2.4),
  start: solid('<path d="M7 4.9v14.2c0 1 1.1 1.6 2 1.1l11-7.1c.8-.5.8-1.7 0-2.2L9 3.8c-.9-.5-2 .1-2 1.1z"/>').replaceAll('"24"', '"17"'),
};

// One set as text, used in history and in the Previous column.
export const setText = (s) => {
  if (s.sec) return (s.kg ? num(s.kg) + ' kg, ' : '') + num(s.sec) + ' s';
  if (s.km) return num(s.km) + ' km';
  if (s.reps == null) return s.kg ? num(s.kg) + ' kg' : '–';
  return s.kg ? `${num(s.kg)} × ${num(s.reps)}` : plural(s.reps, 'rep');
};
