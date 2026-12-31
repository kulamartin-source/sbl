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
EXERCISES.forEach((e) => [e.name, ...e.was, ...(e.alias ?? [])].forEach((a) => { if (!ALIAS.has(norm(a))) ALIAS.set(norm(a), e); }));
// Exact names map straight to a library exercise, related ones get a custom exercise with base.
// was: names from the first version of the library, so a repeated import finds the same exercises.
export const EXACT = new Set(EXERCISES.flatMap((e) => [norm(e.name), ...e.was.map(norm), ...(e.niche ? (e.alias ?? []).filter((a) => !/\(/.test(a)).map(norm) : [])]));

const GUESS = [
  [/serratus/, 'serratus'], [/leg curl|hamstring|nordic/, 'ham-bi'], [/wrist|forearm|grip/, 'wrist-flex'], [/hammer|reverse curl/, 'brachiorad'], [/curl/, 'bic-long'],
  [/tric|pushdown|skull|kickback.*arm/, 'tri-lat'], [/calf|calves/, 'gastro'], [/leg ext|squat|leg press|lunge|step up|sissy/, 'vasti'],
  [/glute|hip thrust|bridge|kickback|deadlift/, 'glute-max'], [/abduct/, 'glute-med'], [/adduct/, 'add-other'],
  [/\by raise/, 'trap-low'], [/rear delt|reverse fly|face pull/, 'delt-post'], [/lateral raise|side raise|upright row/, 'delt-mid'], [/shoulder|overhead press|military|front raise/, 'delt-ant'],
  [/kelso/, 'trap-mid'], [/shrug/, 'trap-up'], [/pulldown|pull ?up|\bchin|pullover|\blats?\b|muscle up|front lever|keenan/, 'lat-lumb'], [/row/, 'trap-mid'], [/incline/, 'pec-clav'], [/chest|bench|fly|push up|dip|pec/, 'pec-stern'],
  [/crunch|\bab |\babs|sit up|plank|leg raise|knee raise|\bcore|dragon flag/, 'abs'], [/twist|oblique|side bend/, 'obliq'], [/back ext|hyperext|superman/, 'erector'],
];
export const guess = (title) => GUESS.find(([re]) => re.test(norm(title) + ' '))?.[1] ?? '';

// known: what the same Hevy name was changed to in the app, so a later import does not bring the wrong exercise back.
export function resolve(title, custom, known = new Map()) {
  const k = norm(title), id = 'h-' + k.replace(/ /g, '-');
  if (known.has(k)) return { id: known.get(k) };
  const own = custom.find((c) => norm(c.name) === k) ?? custom.find((c) => c.id === id);
  if (own) return { id: own.id };
  const lib = ALIAS.get(k);
  if (lib && EXACT.has(k)) return { id: lib.id };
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

/* ---------- which exercise a Hevy name stands for ---------- */
// Every imported exercise keeps its Hevy name in hevy, so it can be found and changed later.
// Imports from before that have it only in the name of the exercise.
export const hevyName = (w, e, nameOf) => e.hevy ?? (e.id.startsWith('h-') || (w.src === 'hevy' && !w.ex.some((x) => x.hevy)) ? nameOf(e.id) : null);
const keyOf = (w, e, nameOf) => norm(hevyName(w, e, nameOf) ?? '');

// All Hevy names with their workouts, newest first. Upper and lower case do not matter.
export function hevyNames(workouts, nameOf) {
  const out = new Map();
  for (const w of workouts) for (const e of w.ex) {
    const title = hevyName(w, e, nameOf), key = norm(title ?? '');
    if (!key) continue;
    if (!out.has(key)) out.set(key, { key, title, ids: new Set(), hits: [] });
    const o = out.get(key);
    o.ids.add(e.id);
    if (o.hits.at(-1)?.w === w) o.hits.at(-1).ex.push(e); else o.hits.push({ w, ex: [e] });
  }
  return [...out.values()];
}

// Moves the sets logged under a Hevy name to another exercise, in the workouts whose ids are given. Changes nothing itself, returns what to save.
// The newest workout decides about the rest: when it moves, so do routines, the rest time, goal, bar and note.
export function moveSets(d, key, to, ids, nameOf) {
  const workouts = [], last = {};
  for (const w of d.workouts) {
    const hit = w.ex.map((e) => ids.has(w.id) && e.id !== to && keyOf(w, e, nameOf) === key);
    w.ex.forEach((e, i) => { last[e.id] ??= hit[i]; });
    if (hit.some(Boolean)) workouts.push({ ...w, ex: w.ex.map((e, i) => { const hevy = hevyName(w, e, nameOf); return { ...e, ...(hevy ? { hevy } : {}), ...(hit[i] ? { id: to } : {}) }; }) });
  }
  if (!workouts.length) return { workouts, kv: {} };
  const kv = {}, moved = new Set(Object.keys(last).filter((id) => last[id])), swap = (ex) => ex.map((e) => (moved.has(e.id) ? { ...e, id: to } : e));
  if (d.routines.some((r) => r.ex.some((e) => moved.has(e.id)))) kv.routines = d.routines.map((r) => ({ ...r, ex: swap(r.ex) }));
  const a = d.active, now = workouts.find((w) => w.id === a?.id);
  if (now) kv.active = { ...a, ex: a.ex.map((e) => (keyOf(a, e, nameOf) === key ? { ...e, id: to, hevy: hevyName(a, e, nameOf) } : e)) };
  else if (a && !a.edit && a.ex.some((e) => moved.has(e.id))) kv.active = { ...a, ex: swap(a.ex) };
  // An exercise the import made only for this name goes away once nothing uses it.
  const by = new Map(workouts.map((w) => [w.id, w])), used = new Set([...d.workouts.map((w) => by.get(w.id) ?? w), ...(kv.routines ?? d.routines), kv.active ?? a ?? { ex: [] }].flatMap((w) => w.ex.map((e) => e.id)));
  const gone = new Set([...moved].filter((id) => id.startsWith('h-') && !used.has(id)));
  if (d.custom.some((c) => gone.has(c.id))) kv.custom = d.custom.filter((c) => !gone.has(c.id));
  for (const k of ['rests', 'goals', 'bars', 'notes', 'sides']) {
    const had = [...moved].filter((id) => id in d[k]);
    if (!had.length) continue;
    kv[k] = { ...d[k] };
    had.forEach((id) => { kv[k][to] ??= d[k][id]; if (gone.has(id)) delete kv[k][id]; });
  }
  return { workouts, kv };
}

// Library exercises with a name like this one, closest first. fibres: what it trains now, others are left out. not: ids to skip.
const words = (s) => norm(s).replace(/\bpullups?\b/g, 'pull up').split(' ').filter((w) => w.length > 1 && !/^\d+$|^v\d$/.test(w));
const NAMES = EXERCISES.map((e) => [e, [e.name, ...e.was, ...(e.alias ?? [])].map(words)]);
const seen = new Map();
NAMES.forEach(([, l]) => new Set(l.flat()).forEach((w) => seen.set(w, (seen.get(w) ?? 0) + 1)));
const like = (a, b) => a === b || (Math.min(a.length, b.length) > 2 && Math.abs(a.length - b.length) < 3 && (a.startsWith(b) || b.startsWith(a)));
const weight = (w) => Math.log(EXERCISES.length / (seen.get(w) ?? [...seen].find(([x]) => like(x, w))?.[1] ?? 1)), total = (l) => l.reduce((t, w) => t + weight(w), 0);
export function similar(title, fibres = [], not = [], max = 3) {
  const t = words(title);
  return NAMES.filter(([e]) => !not.includes(e.id) && (!fibres.length || [...e.p, ...e.s].some((f) => fibres.includes(f)))).map(([e, l]) => {
    const same = Math.max(...l.map((n) => total(t.filter((w) => n.some((x) => like(x, w)))) / Math.sqrt((total(t) * total(n)) || 1)));
    return { e, v: same * (e.p.some((f) => fibres.includes(f)) ? 1.25 : 1) };
  }).filter((r) => r.v > 0.42).sort((a, b) => b.v - a.v).slice(0, max).map((r) => r.e);
}

/* ---------- import ---------- */
// Prepares the import: saves nothing, only says what would happen. have: workouts in the app, newest first.
// Those already there stay as they are, because their exercises may have been corrected by hand.
export function plan(parsed, custom, have = []) {
  const res = new Map(), known = new Map(), old = [], fresh = [];
  have.forEach((w) => w.ex.forEach((e) => { if (e.hevy && !known.has(norm(e.hevy))) known.set(norm(e.hevy), e.id); }));
  const idOf = (w) => 'hevy-' + w.start + '-' + norm(w.name).replace(/ /g, '-');
  const byId = new Map(have.map((w) => [w.id, w])), byStart = new Map(have.filter((w) => w.src === 'hevy').map((w) => [w.start, w]));
  parsed.workouts.forEach((w) => { const o = byId.get(idOf(w)) ?? byStart.get(w.start); if (o) old.push([o, w]); else fresh.push(w); });
  // The same name in upper and lower case makes one exercise.
  fresh.forEach((w) => w.ex.forEach((e) => { if (!res.has(norm(e.title))) res.set(norm(e.title), resolve(e.title, custom, known)); }));
  fresh.forEach((w) => w.ex.forEach((e) => { const r = res.get(norm(e.title)); if (r.make && !r.make.kind && e.sets.length && e.sets.every((s) => s.sec && !s.reps)) r.timed = (r.timed ?? true); else r.timed = false; }));
  res.forEach((r) => { if (r.timed && r.make) r.make.kind = 'time'; });
  const workouts = fresh.map((w) => ({
    id: idOf(w), name: w.name, start: w.start, end: w.end, src: 'hevy',
    ex: w.ex.map((e) => ({ id: res.get(norm(e.title)).id, hevy: e.title, ...(e.note ? { note: e.note } : {}), sets: e.sets })),
  }));
  // Workouts imported before the Hevy names were kept get them now, unless their log was edited.
  const named = old.filter(([o, w]) => !o.ex.some((e) => e.hevy) && o.ex.length === w.ex.length && o.ex.every((e, i) => JSON.stringify(e.sets) === JSON.stringify(w.ex[i].sets))).map(([o, w]) => ({ ...o, ex: o.ex.map((e, i) => ({ ...e, hevy: w.ex[i].title })) }));
  const make = [...res.values()].filter((r) => r.make);
  return { workouts, named, again: old.length, make: make.map((r) => r.make), unknown: make.filter((r) => r.unknown).map((r) => r.make), exercises: new Set(parsed.workouts.flatMap((w) => w.ex.map((e) => norm(e.title)))).size, sets: parsed.setCount, bad: parsed.bad };
}

// Routines from the last eight weeks: the newest workout of each name that was not cut short, so one with at least the usual number of exercises.
export function routinesFrom(workouts, existing, max = 8) {
  if (!workouts.length) return [];
  const since = workouts[0].start - 56 * 86400000, seen = new Set(existing.map((r) => norm(r.name))), out = [];
  const late = workouts.filter((w) => w.start >= since);
  for (const { name } of late) {
    if (out.length >= max) break;
    if (seen.has(norm(name))) continue;
    seen.add(norm(name));
    const l = late.filter((w) => norm(w.name) === norm(name)), usual = l.map((w) => w.ex.length).sort((a, b) => a - b)[Math.floor((l.length - 1) / 2)];
    out.push(toRoutine(l.find((w) => w.ex.length >= usual)));
  }
  return out;
}
export const toRoutine = (w, id) => ({ id: id ?? 'r-' + w.id, name: w.name, ex: w.ex.map((e) => ({ id: e.id, sets: e.sets.filter((s) => !s.warm).length || 1, warm: e.sets.filter((s) => s.warm).length, ...(e.ss ? { ss: true } : {}) })) });
