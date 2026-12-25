// Data v telefonu: IndexedDB s kopií v paměti. Nic se nikam neposílá.
import { EXERCISES } from './exercises.js';

const byId = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
export const S = { workouts: [], routines: [], custom: [], notes: {}, active: null, rest: 180 };
const KV = ['routines', 'custom', 'notes', 'active', 'rest'];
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
}

// Uloží klíč ze S. Volá se po každé změně, takže zavření aplikace nic neztratí.
export function save(...keys) {
  const tx = db.transaction('kv', 'readwrite');
  keys.forEach((k) => tx.objectStore('kv').put(S[k], k));
  return guard(done(tx));
}
export function putWorkouts(list) {
  const ids = new Set(list.map((w) => w.id));
  S.workouts = [...S.workouts.filter((w) => !ids.has(w.id)), ...list].sort((a, b) => b.start - a.start);
  const tx = db.transaction('workouts', 'readwrite');
  list.forEach((w) => tx.objectStore('workouts').put(w));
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
  Object.assign(S, clean, { active: null });
  S.workouts.sort((a, b) => b.start - a.start);
  const tx = db.transaction(['workouts', 'kv'], 'readwrite');
  tx.objectStore('workouts').clear();
  S.workouts.forEach((w) => tx.objectStore('workouts').put(w));
  KV.forEach((k) => tx.objectStore('kv').put(S[k], k));
  return guard(done(tx));
}
export const backup = () => ({ app: 'paka', v: 1, exported: new Date().toISOString(), workouts: S.workouts, routines: S.routines, custom: S.custom, notes: S.notes, rest: S.rest });
export function checkBackup(d) {
  if (!d || d.app !== 'paka' || !Array.isArray(d.workouts)) throw new Error('Tohle není záloha z Páky.');
  if (!d.workouts.every((w) => w && w.id && Number.isFinite(w.start) && Array.isArray(w.ex))) throw new Error('Záloha je poškozená, některé tréninky nejdou přečíst.');
  return { workouts: d.workouts, routines: d.routines ?? [], custom: d.custom ?? [], notes: d.notes ?? {}, rest: d.rest ?? 180 };
}

// Cvik podle id. Vlastní cvik s base dědí vlákna a setup od příbuzného cviku z knihovny.
export function getEx(id) {
  if (byId[id]) return byId[id];
  const c = S.custom.find((x) => x.id === id);
  if (!c) return { id, name: 'Neznámý cvik', eq: '', p: [], s: [], steps: [], alias: [], missing: true };
  const b = byId[c.base];
  if (!b) return { eq: '', s: [], steps: [], alias: [], ...c, p: c.p ?? [], own: true };
  return { ...b, pair: undefined, draw: undefined, niche: 0, note: undefined, alias: [], ...c, p: c.p ?? b.p, s: c.p ? [] : b.s, own: true };
}
export const allEx = () => [...EXERCISES, ...S.custom.map((c) => getEx(c.id))];

// Poslední trénink s tímhle cvikem, bez toho, který se zrovna upravuje.
export function last(exId, skip) {
  for (const w of S.workouts) {
    if (w.id === skip) continue;
    const e = w.ex.find((x) => x.id === exId);
    if (e) return { w, sets: w.ex.filter((x) => x.id === exId).flatMap((x) => x.sets) };
  }
  return null;
}
