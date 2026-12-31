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
// Sides rated on their own: rl and rr are the reps in reserve left and right. rir stays in the set as the harder side, so the estimate never counts reps only one side had left.
export const harder = (l, r) => (l == null ? r : r == null ? l : Math.min(l, r)) ?? null;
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

/* ---------- totals, records, streaks ---------- */
const DAY = 86400000;
export const work = (sets) => sets.filter((s) => !s.warm);
// Double progression: reps go up within the range first, weight only after every set got to the top of it.
export function advice(sets, [lo, hi]) {
  const l = work(sets).filter((s) => s.t !== 'd' && s.reps > 0).map((s) => s.reps);
  return !l.length ? '' : l.every((r) => r >= hi) ? 'up' : l[0] < lo ? 'down' : 'reps';
}
// Automatic goal: one rep more than the best set with this weight. A set with more weight and as many reps counts too.
export function autoGoal(sets, kg) {
  let m = null;
  for (const s of work(sets)) if (s.reps > 0 && (s.kg || 0) >= kg && (!m || s.reps > m.reps || (s.reps === m.reps && (s.kg || 0) < m.kg))) m = { reps: s.reps, kg: s.kg || 0 };
  return m && { goal: Math.floor(m.reps) + 1, best: m.reps, at: m.kg };
}
// Warm-up sets by share of the working weight. Rounded to what can be loaded, never lighter than the empty bar, steps that end up the same are left out.
const WARM = { 1: [[0.6, 6]], 2: [[0.5, 8], [0.75, 4]], 3: [[0.5, 8], [0.7, 4], [0.85, 2]] };
export function warmups(kg, n, bar = 0) {
  const step = kg < 20 ? 1 : 2.5, out = [];
  for (const [p, reps] of WARM[n]) { const w = Math.max(bar, Math.round(kg * p / step) * step); if (w > (out.at(-1)?.kg ?? 0) && w < kg) out.push({ kg: w, reps }); }
  return out;
}
export const tonnage = (sets) => work(sets).reduce((a, s) => a + (s.kg || 0) * (s.reps || 0), 0);
export const allSets = (w) => w.ex.flatMap((e) => e.sets);
export const METRICS = {
  min: ['Duration', (w) => Math.min(6 * 60, Math.max(1, Math.round((w.end - w.start) / 60000)))],
  kg: ['Volume', (w) => tonnage(allSets(w))],
  reps: ['Reps', (w) => work(allSets(w)).reduce((a, s) => a + (s.reps || 0), 0)],
  sets: ['Sets', (w) => work(allSets(w)).length],
};
const monthStart = (t, n = 0) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth() + n, 1).getTime(); };
// Totals per week, for longer ranges per month. range: number of weeks, or 'all'.
export function buckets(workouts, range, metric, now = Date.now()) {
  const f = METRICS[metric][1], out = [], byWeek = range !== 'all' && range <= 26;
  if (byWeek) for (let i = range - 1; i >= 0; i--) out.push({ from: addWeeks(weekStart(now), -i), to: addWeeks(weekStart(now), 1 - i) });
  else {
    const first = range === 'all' && workouts.length ? Math.min(...workouts.map((w) => w.start)) : now, a = new Date(first), b = new Date(now);
    const n = range === 'all' ? Math.max(6, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1) : Math.round(range / 52 * 12);
    if (n > 48) for (let y = a.getFullYear(); y <= b.getFullYear(); y++) out.push({ from: new Date(y, 0, 1).getTime(), to: new Date(y + 1, 0, 1).getTime() });
    else for (let i = n - 1; i >= 0; i--) out.push({ from: monthStart(now, -i), to: monthStart(now, 1 - i) });
  }
  const unit = byWeek ? 'week' : out.length && out[0].to - out[0].from > 40 * DAY ? 'year' : 'month';
  out.forEach((o) => { o.v = 0; o.n = 0; });
  for (const w of workouts) { const o = out.find((x) => w.start >= x.from && w.start < x.to); if (o) { o.v += f(w); o.n++; } }
  return { unit, rows: out };
}
// Weeks in a row with at least one workout. The running week does not break the streak before it is over.
export function streak(workouts, now = Date.now()) {
  const ws = new Set(workouts.map((w) => weekStart(w.start))), run = (t) => { let n = 0; while (ws.has(t)) { n++; t = addWeeks(t, -1); } return n; };
  const cur = weekStart(now);
  return { now: ws.has(cur) ? run(cur) : run(addWeeks(cur, -1)), best: Math.max(0, ...[...ws].filter((t) => !ws.has(addWeeks(t, 1))).map(run)) };
}
// Records of one exercise from its history (oldest first). The first time a value was reached counts.
export function records(h) {
  const top = (f) => { let m = null; for (const x of h) { const r = f(x); if (r && (!m || r.v > m.v + 1e-9)) m = { ...r, t: x.t, id: x.w.id }; } return m; };
  const per = (f) => (x) => work(x.sets).reduce((m, s) => { const v = f(s); return v && (!m || v > m.v) ? { v, s } : m; }, null);
  return { kg: top(per((s) => s.kg)), e1rm: top((x) => x.best), set: top(per((s) => (s.kg && s.reps ? s.kg * s.reps : 0))), session: top((x) => ({ v: tonnage(x.sets) })), reps: top(per((s) => s.reps)), sec: top(per((s) => s.sec)) };
}
// The heaviest weight for each number of reps. A heavier set with more reps covers the lower counts too, those rows are left out.
export function repMax(h, max = 15) {
  const m = new Map();
  for (const x of h) for (const s of work(x.sets)) if (s.kg && s.reps >= 1 && s.reps <= max) { const r = Math.floor(s.reps), o = m.get(r); if (!o || s.kg > o.kg) m.set(r, { reps: r, kg: s.kg, t: x.t, id: x.w.id }); }
  let top = 0;
  return [...m.values()].sort((a, b) => b.reps - a.reps).filter((r) => (r.kg > top ? (top = r.kg, true) : false)).reverse();
}
export const SERIES = {
  e1rm: ['1RM', (x) => x.best?.v],
  kg: ['Heaviest', (x) => Math.max(0, ...work(x.sets).map((s) => s.kg || 0))],
  set: ['Best set', (x) => Math.max(0, ...work(x.sets).map((s) => (s.kg || 0) * (s.reps || 0)))],
  session: ['Volume', (x) => tonnage(x.sets)],
  reps: ['Reps', (x) => work(x.sets).reduce((a, s) => a + (s.reps || 0), 0)],
  sec: ['Longest', (x) => Math.max(0, ...work(x.sets).map((s) => s.sec || 0))],
};
export const series = (h, key) => h.map((x) => ({ t: x.t, v: SERIES[key][1](x) })).filter((p) => p.v > 0);

// One year in numbers.
export function review(workouts, year, getEx) {
  const a = new Date(year, 0, 1).getTime(), b = new Date(year + 1, 0, 1).getTime(), ws = workouts.filter((w) => w.start >= a && w.start < b), sum = (k) => ws.reduce((s, w) => s + METRICS[k][1](w), 0);
  const cnt = new Map(), days = Array(7).fill(0), months = Array(12).fill(0);
  for (const w of ws) { days[(new Date(w.start).getDay() + 6) % 7]++; months[new Date(w.start).getMonth()]++; for (const e of w.ex) cnt.set(e.id, (cnt.get(e.id) || 0) + work(e.sets).length); }
  const v = volume(ws, a, b, getEx);
  // Progress: best estimate of the year against the best one before it, or against the first workout of the year.
  const gains = [...cnt.keys()].map((id) => {
    const h = history(workouts, id).filter((x) => x.best && x.t < b), inY = h.filter((x) => x.t >= a), before = h.filter((x) => x.t < a), base = before.length ? Math.max(...before.map((x) => x.best.v)) : inY[0]?.best.v;
    if (inY.length < 3 || !base) return null;
    const top = Math.max(...inY.map((x) => x.best.v));
    return { id, from: base, to: top, pct: (top / base - 1) * 100 };
  }).filter((g) => g && g.pct > 0.5).sort((x, y) => y.pct - x.pct);
  return { n: ws.length, min: sum('min'), kg: sum('kg'), reps: sum('reps'), sets: sum('sets'), days, months, streak: streak(ws, b - 1).best, top: [...cnt].sort((x, y) => y[1] - x[1]).slice(0, 5), regions: Object.entries(v).sort((x, y) => y[1] - x[1]).slice(0, 5), gains: gains.slice(0, 5) };
}

// Plates for one side of the bar, biggest first. rest: what cannot be loaded.
export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
export function plates(total, bar) {
  let left = Math.round((total - bar) / 2 * 1000) / 1000;
  const side = [];
  if (left < 0) return { side, rest: Math.round((total - bar) * 100) / 100 };
  for (const p of PLATES) while (left >= p - 1e-9) { side.push(p); left = Math.round((left - p) * 1000) / 1000; }
  return { side, rest: Math.round(left * 200) / 100 };
}
