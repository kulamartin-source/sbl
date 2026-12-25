// Volume per fibre group and estimated one rep max.
export function weekStart(t) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  return d.getTime();
}
export function addWeeks(t, n) { const d = new Date(t); d.setDate(d.getDate() + 7 * n); return d.getTime(); }

// A direct set counts as 1, an indirect one as 0.5 (Pelland 2026). Warm-ups do not count.
export function volume(workouts, from, to, getEx) {
  const v = {};
  for (const w of workouts) {
    if (w.start < from || w.start >= to) continue;
    for (const e of w.ex) {
      const n = e.sets.filter((s) => !s.warm).length, x = getEx(e.id);
      x.p.forEach((r) => { v[r] = (v[r] || 0) + n; });
      x.s.forEach((r) => { v[r] = (v[r] || 0) + n / 2; });
    }
  }
  return v;
}

// Epley with reserve: weight × (1 + (reps + RIR) / 30). Above 15 reps the estimate stops making sense.
export function e1rm(s) {
  if (s.warm || !s.kg || !s.reps) return null;
  const r = s.reps + (s.rir ?? 0);
  if (r > 15) return null;
  return r === 1 ? s.kg : s.kg * (1 + r / 30);
}
export function best(sets) {
  let m = null;
  for (const s of sets) { const v = e1rm(s); if (v && (!m || v > m.v)) m = { v, s }; }
  return m;
}
export function history(workouts, exId) {
  return workouts.filter((w) => w.ex.some((e) => e.id === exId))
    .map((w) => ({ w, t: w.start, sets: w.ex.filter((e) => e.id === exId).flatMap((e) => e.sets) }))
    .map((h) => ({ ...h, best: best(h.sets) })).sort((a, b) => a.t - b.t);
}
