// Data on the phone: IndexedDB with a copy in memory. Nothing is sent anywhere.
import { EXERCISES } from './exercises.js';
import { rebase } from './hevy.js';

const byId = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
// body: [{d: '2026-12-26', weight, waist, …}] newest first. effort: rir or rpe, sets always store reps in reserve. bars, rests, goals: bar weight, seconds of rest and [lowest, highest] reps per exercise. A goal can also be 'auto' or 'off', autoGoal is what the others get. sides: exercises whose effort is rated left and right. saved: when the last backup was made and until when the reminder keeps quiet. plan: choices in the routine builder.
export const S = { workouts: [], routines: [], custom: [], notes: {}, active: null, rest: 180, body: [], effort: 'rir', bars: {}, rests: {}, goals: {}, sides: {}, autoGoal: true, plan: null, saved: { at: 0, later: 0 } };
const KV = ['routines', 'custom', 'notes', 'active', 'rest', 'body', 'effort', 'bars', 'rests', 'goals', 'sides', 'autoGoal', 'plan', 'saved'];
let db;

const req = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const done = (tx) => new Promise((ok, no) => { tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => no(tx.error); });

export let onError = { fn: () => {} };
const guard = (p) => p.catch((e) => { onError.fn(e); throw e; });

export async function load() {
  const o = indexedDB.open('paka', 1);
  o.onupgradeneeded = () => { o.result.createObjectStore('workouts', { keyPath: 'id' }); o.result.createObjectStore('kv'); };
  db = await req(o);
  const tx = db.transaction(['workouts', 'kv']);
  const [w, ...kv] = await Promise.all([req(tx.objectStore('workouts').getAll()), ...KV.map((k) => req(tx.objectStore('kv').get(k)))]);
  S.workouts = w.sort((a, b) => b.start - a.start);
  KV.forEach((k, i) => { if (kv[i] !== undefined) S[k] = kv[i]; });
  const n = S.custom.length;
  S.custom = once(S.custom);
  if (S.custom.map(rebase).some(Boolean) || S.custom.length < n) await save('custom');
}
// An older import made an exercise twice when its name was in upper and lower case.
const once = (l) => l.filter((c, i) => l.findIndex((x) => x.id === c.id) === i);

// Saves a key from S. Called after every change, so closing the app loses nothing.
export function save(...keys) {
  const tx = db.transaction('kv', 'readwrite');
  keys.forEach((k) => tx.objectStore('kv').put(S[k], k));
  return guard(done(tx));
}
// Saves workouts together with keys of S, all or nothing.
export function putWorkouts(list, kv = {}) {
  const ids = new Set(list.map((w) => w.id));
  S.workouts = [...S.workouts.filter((w) => !ids.has(w.id)), ...list].sort((a, b) => b.start - a.start);
  Object.assign(S, kv);
  const tx = db.transaction(['workouts', 'kv'], 'readwrite');
  list.forEach((w) => tx.objectStore('workouts').put(w));
  Object.keys(kv).forEach((k) => tx.objectStore('kv').put(S[k], k));
  return guard(done(tx));
}
export function delWorkout(id) {
  S.workouts = S.workouts.filter((w) => w.id !== id);
  const tx = db.transaction('workouts', 'readwrite');
  tx.objectStore('workouts').delete(id);
  return guard(done(tx));
}
export function replaceAll(data) {
  const clean = checkBackup(data);
  clean.custom = once(clean.custom);
  clean.custom.forEach(rebase);
  Object.assign(S, clean, { active: null });
  S.workouts.sort((a, b) => b.start - a.start);
  const tx = db.transaction(['workouts', 'kv'], 'readwrite');
  tx.objectStore('workouts').clear();
  S.workouts.forEach((w) => tx.objectStore('workouts').put(w));
  KV.forEach((k) => tx.objectStore('kv').put(S[k], k));
  return guard(done(tx));
}
export const backup = () => ({ app: 'paka', v: 1, exported: new Date().toISOString(), workouts: S.workouts, routines: S.routines, custom: S.custom, notes: S.notes, rest: S.rest, body: S.body, effort: S.effort, bars: S.bars, rests: S.rests, goals: S.goals, sides: S.sides, autoGoal: S.autoGoal, plan: S.plan });
export function checkBackup(d) {
  if (!d || d.app !== 'paka' || !Array.isArray(d.workouts)) throw new Error('This is not an SBL backup.');
  if (!d.workouts.every((w) => w && w.id && Number.isFinite(w.start) && Array.isArray(w.ex))) throw new Error('The backup is damaged, some workouts cannot be read.');
  return { workouts: d.workouts, routines: d.routines ?? [], custom: d.custom ?? [], notes: d.notes ?? {}, rest: d.rest ?? 180, body: Array.isArray(d.body) ? d.body.filter((b) => /^\d{4}-\d\d-\d\d$/.test(b?.d)) : [], effort: d.effort === 'rpe' ? 'rpe' : 'rir', bars: d.bars ?? {}, rests: d.rests ?? {}, goals: d.goals ?? {}, sides: d.sides ?? {}, autoGoal: d.autoGoal !== false, plan: d.plan ?? null, saved: { at: Date.parse(d.exported) || 0, later: 0 } };
}

// Workouts logged here since the last backup. Those from Hevy can be imported again.
export const unsaved = () => S.workouts.filter((w) => w.src !== 'hevy' && w.end > S.saved.at).length;

// Exercise by id. A custom one with base inherits fibres, grip and setup from the library exercise.
export function getEx(id) {
  if (byId[id]) return byId[id];
  const c = S.custom.find((x) => x.id === id);
  if (!c) return { id, name: 'Unknown exercise', eq: '', p: [], s: [], steps: [], alias: [], missing: true };
  const b = byId[c.base];
  if (!b) return { eq: '', s: [], steps: [], alias: [], ...c, p: c.p ?? [], own: true };
  return { ...b, pair: undefined, draw: undefined, niche: 0, note: undefined, alias: [], ...c, p: c.p ?? b.p, s: c.p ? [] : b.s, own: true };
}
export const allEx = () => [...EXERCISES, ...S.custom.map((c) => getEx(c.id))];

// Last workout with this exercise, except the one being edited.
export function last(exId, skip) {
  for (const w of S.workouts) {
    if (w.id === skip) continue;
    const e = w.ex.find((x) => x.id === exId);
    if (e) return { w, sets: w.ex.filter((x) => x.id === exId).flatMap((x) => x.sets) };
  }
  return null;
}
