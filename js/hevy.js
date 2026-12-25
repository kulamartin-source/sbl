// Import of the Hevy CSV: Profile > Settings > Export & Import Data > Export Workouts.
import { EXERCISES, norm } from './exercises.js';

export function parseCSV(text) {
  const t = text.replace(/^\uFEFF/, ''), rows = [];
  const head = t.slice(0, t.indexOf('\n') < 0 ? t.length : t.indexOf('\n'));
  const sep = [',', ';', '\t'].map((c) => [c, head.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  let row = [], cell = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x !== '')) rows.push(row);
  return rows;
}

const MONTHS = { jan: 0, led: 0, feb: 1, uno: 1, mar: 2, bre: 2, apr: 3, dub: 3, may: 4, kve: 4, jun: 5, cer: 5, cvn: 5, jul: 6, cvc: 6, aug: 7, srp: 7, sep: 8, zar: 8, oct: 9, rij: 9, nov: 10, lis: 10, dec: 11, pro: 11 };
export function parseDate(s) {
  const t = String(s ?? '').trim();
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2}))?(.*)$/);
  if (m) {
    if (/Z|[+-]\d{2}:?\d{2}$/.test(m[6])) { const z = Date.parse(t); if (!Number.isNaN(z)) return z; }
    return new Date(+m[1], m[2] - 1, +m[3], +(m[4] ?? 12), +(m[5] ?? 0)).getTime();
  }
  m = t.match(/^(\d{1,2})\.?\s+([^\s\d.,]+)\.?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})/);
  if (m) {
    const w = norm(m[2]), mo = w.startsWith('cervenec') || w.startsWith('cervence') ? 6 : MONTHS[w.slice(0, 3)];
    if (mo !== undefined) return new Date(+m[3], mo, +m[1], +m[4], +m[5]).getTime();
  }
  m = t.match(/^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4}),?\s+(\d{1,2}):(\d{2})/);
  if (m) return new Date(+m[3], m[2] - 1, +m[1], +m[4], +m[5]).getTime();
  const p = Date.parse(t);
  return Number.isNaN(p) ? null : p;
}

const n = (s) => { const t = String(s ?? '').trim().replace(',', '.'); if (t === '') return null; const v = Number(t); return Number.isFinite(v) ? v : null; };
const COL = { title: ['title', 'workout_name', 'workout name'], start: ['start_time', 'date', 'start time'], end: ['end_time', 'end time'], ex: ['exercise_title', 'exercise name', 'exercise_name'], note: ['exercise_notes', 'notes'], type: ['set_type'], kg: ['weight_kg', 'weight (kg)', 'weight'], lbs: ['weight_lbs', 'weight (lbs)'], reps: ['reps'], km: ['distance_km'], mi: ['distance_miles'], sec: ['duration_seconds', 'seconds'], rpe: ['rpe'] };

export function parseHevy(text) {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error('The file is empty.');
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const at = Object.fromEntries(Object.entries(COL).map(([k, names]) => [k, head.findIndex((h) => names.includes(h))]));
  const miss = [['start', 'start_time'], ['ex', 'exercise_title'], ['reps', 'reps']].filter(([k]) => at[k] < 0).map(([, x]) => x);
  if (miss.length) throw new Error(`This does not look like a Hevy export, column ${miss.join(', ')} is missing.`);
  const get = (r, k) => (at[k] < 0 ? '' : r[at[k]] ?? '');
  const map = new Map();
  let bad = 0, setCount = 0;
  for (const r of rows.slice(1)) {
    const start = parseDate(get(r, 'start')), title = get(r, 'ex').trim();
    if (start === null || !title) { bad++; continue; }
    const name = get(r, 'title').trim() || 'Workout', key = start + '|' + name;
    if (!map.has(key)) { const end = parseDate(get(r, 'end')); map.set(key, { name, start, end: end && end >= start ? end : start + 3600000, ex: [] }); }
    const w = map.get(key);
    let e = w.ex[w.ex.length - 1];
    if (!e || e.title !== title) { e = { title, note: get(r, 'note').trim(), sets: [] }; w.ex.push(e); }
    const lbs = n(get(r, 'lbs')), kg = n(get(r, 'kg')) ?? (lbs === null ? null : Math.round(lbs * 45.359237) / 100);
    const rpe = n(get(r, 'rpe')), mi = n(get(r, 'mi')), s = {};
    if (kg) s.kg = kg;
    if (n(get(r, 'reps')) !== null) s.reps = n(get(r, 'reps'));
    if (rpe !== null) s.rir = Math.max(0, 10 - rpe);
    if (n(get(r, 'sec'))) s.sec = n(get(r, 'sec'));
    const km = n(get(r, 'km')) ?? (mi === null ? null : mi * 1.609344);
    if (km) s.km = Math.round(km * 100) / 100;
    const type = get(r, 'type');
    if (/warm/i.test(type)) s.warm = true;
    else if (/drop/i.test(type)) s.t = 'd';
    else if (/fail/i.test(type)) s.t = 'f';
    e.sets.push(s); setCount++;
  }
  return { workouts: [...map.values()].sort((a, b) => b.start - a.start), bad, setCount };
}

const ALIAS = new Map();
EXERCISES.forEach((e) => [e.name, ...(e.was ? [e.was] : []), ...(e.alias ?? [])].forEach((a) => { if (!ALIAS.has(norm(a))) ALIAS.set(norm(a), e); }));
// Exact names map straight to a library exercise, related ones get a custom exercise with base.
// was: names from the first version of the library, so a repeated import finds the same exercises.
export const EXACT = new Set(EXERCISES.flatMap((e) => [norm(e.name), ...(e.was ? [norm(e.was)] : []), ...(e.niche ? (e.alias ?? []).filter((a) => !/\(/.test(a)).map(norm) : [])]));

const GUESS = [
  [/leg curl|hamstring|nordic/, 'ham-bi'], [/wrist|forearm|grip/, 'wrist-flex'], [/hammer|reverse curl/, 'brachiorad'], [/curl/, 'bic-long'],
  [/tricep|pushdown|skull|kickback.*arm/, 'tri-lat'], [/calf|calves/, 'gastro'], [/leg ext|squat|leg press|lunge|step up|sissy/, 'vasti'],
  [/glute|hip thrust|bridge|kickback|deadlift/, 'glute-max'], [/abduct/, 'glute-med'], [/adduct/, 'add-other'],
  [/rear delt|reverse fly|face pull/, 'delt-post'], [/lateral raise|side raise|upright row/, 'delt-mid'], [/shoulder|overhead press|military|front raise/, 'delt-ant'],
  [/shrug/, 'trap-up'], [/pulldown|pull up|chin|pullover|lat /, 'lat-lumb'], [/row/, 'trap-mid'], [/incline/, 'pec-clav'], [/chest|bench|fly|push up|dip|pec/, 'pec-stern'],
  [/crunch|ab |abs|sit up|plank|leg raise|knee raise|core/, 'abs'], [/twist|oblique|side bend/, 'obliq'], [/back ext|hyperext|superman/, 'erector'],
];
export const guess = (title) => GUESS.find(([re]) => re.test(norm(title) + ' '))?.[1] ?? '';

export function resolve(title, custom) {
  const k = norm(title), own = custom.find((c) => norm(c.name) === k);
  if (own) return { id: own.id };
  const lib = ALIAS.get(k);
  if (lib && EXACT.has(k)) return { id: lib.id };
  const id = 'h-' + k.replace(/ /g, '-');
  if (lib) return { id, make: { id, name: title, base: lib.id } };
  return { id, make: { id, name: title, p: guess(title) ? [guess(title)] : [] }, unknown: true };
}

// The library has grown since the first import. Moves an imported exercise to a closer relative
// (seated cable row, wide grip), unless its owner chose the relative or the muscle by hand.
export function rebase(c) {
  if (!c.id.startsWith('h-') || c.fixed) return false;
  const key = c.id.slice(2).replace(/-/g, ' '), lib = ALIAS.get(key);
  if (!lib || c.base === lib.id || (c.p?.length && c.p[0] !== guess(key))) return false;
  c.base = lib.id;
  delete c.p;
  return true;
}

// Prepares the import: saves nothing, only says what would happen.
export function plan(parsed, custom) {
  const res = new Map();
  parsed.workouts.forEach((w) => w.ex.forEach((e) => { if (!res.has(e.title)) res.set(e.title, resolve(e.title, custom)); }));
  parsed.workouts.forEach((w) => w.ex.forEach((e) => { const r = res.get(e.title); if (r.make && !r.make.kind && e.sets.length && e.sets.every((s) => s.sec && !s.reps)) r.timed = (r.timed ?? true); else r.timed = false; }));
  res.forEach((r) => { if (r.timed && r.make) r.make.kind = 'time'; });
  const workouts = parsed.workouts.map((w) => ({
    id: 'hevy-' + w.start + '-' + norm(w.name).replace(/ /g, '-'), name: w.name, start: w.start, end: w.end, src: 'hevy',
    ex: w.ex.map((e) => ({ id: res.get(e.title).id, ...(e.note ? { note: e.note } : {}), sets: e.sets })),
  }));
  const make = [...res.values()].filter((r) => r.make);
  return { workouts, make: make.map((r) => r.make), unknown: make.filter((r) => r.unknown).map((r) => r.make), exercises: res.size, sets: parsed.setCount, bad: parsed.bad };
}

// Routines from the last eight weeks: the newest workout of each name.
export function routinesFrom(workouts, existing, max = 8) {
  if (!workouts.length) return [];
  const since = workouts[0].start - 56 * 86400000, seen = new Set(existing.map((r) => norm(r.name))), out = [];
  for (const w of workouts) {
    if (w.start < since || out.length >= max) break;
    if (seen.has(norm(w.name))) continue;
    seen.add(norm(w.name));
    out.push(toRoutine(w));
  }
  return out;
}
export const toRoutine = (w, id) => ({ id: id ?? 'r-' + w.id, name: w.name, ex: w.ex.map((e) => ({ id: e.id, sets: e.sets.filter((s) => !s.warm).length || 1, warm: e.sets.filter((s) => s.warm).length, ...(e.ss ? { ss: true } : {}) })) });
