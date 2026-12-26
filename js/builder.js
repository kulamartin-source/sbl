// Routine builder: splits by frequency, choice and order of exercises, sets and effort. No interface here.

// Each muscle: id, name, note, its day in upper/lower, push/pull/legs and anterior/posterior, then its exercises:
// [fibre, movement, options with the recommended one first, how soon it is left out when time is short].
const G = (id, name, sub, ul, ppl, ap, ...slots) => ({ id, name, sub, ul, ppl, ap, slots: slots.map(([r, act, opts, tier], i) => ({ id: `${id}.${i}`, r, act, opts, tier: tier ?? i })) });
export const GROUPS = [
  G('chest', 'Chest', 'All fibres first, then upper and lower', 'upper', 'push', 'ant',
    ['pec-stern', 'Horizontal adduction', ['chest-press', 'pec-deck', 'bench-press']],
    ['pec-clav', 'Shoulder flexion, upper chest', ['tnf-press', 'incline-smith', 'low-high-fly']],
    ['pec-cost', 'Adduction, lower chest', ['high-low-fly', 'dips', 'decline-press']]),
  G('lats', 'Lats and teres major', 'Frontal and sagittal plane', 'upper', 'pull', 'post',
    ['lat-lumb', 'Adduction, frontal plane', ['keenan-frontal', 'lat-pulldown', 'pull-up']],
    ['lat-thor', 'Extension, sagittal plane', ['lat-prayer', 'pullover-machine', 'sa-cable-row']]),
  G('back', 'Upper back', 'Middle and lower traps, rhomboids', 'upper', 'pull', 'post',
    ['trap-mid', 'Scapular retraction', ['chest-row', 'cable-row-wide', 'kelso-shrug']],
    ['trap-low', 'Raising the arms overhead, lower traps', ['y-raise'], 2]),
  G('side', 'Side delts', '', 'upper', 'push', 'ant', ['delt-mid', 'Abduction', ['cable-lateral', 'db-lateral', 'machine-lateral']]),
  G('quads', 'Quads', 'Vasti and rectus femoris', 'lower', 'legs', 'ant',
    ['vasti', 'Knee extension in a squat', ['hack-squat', 'leg-press', 'smith-squat']],
    ['rec-fem', 'Knee extension, rectus femoris', ['leg-extension', 'sissy-squat', 'reverse-nordic']]),
  G('hams', 'Hamstrings', 'Knee flexion and hip extension', 'lower', 'legs', 'post',
    ['ham-bi', 'Knee flexion', ['seated-leg-curl', 'lying-leg-curl', 'nordic-curl']],
    ['ham-bi', 'Hip extension', ['rdl', 'db-rdl', 'back-ext'], 0.5]),
  G('biceps', 'Biceps', '', 'upper', 'pull', 'ant', ['bic-long', 'Elbow flexion with supination', ['toosa-curl', 'preacher-curl', 'bayesian-curl']]),
  G('triceps', 'Triceps', 'Overhead first', 'upper', 'push', 'post',
    ['tri-long', 'Elbow extension overhead', ['overhead-ext', 'katana-ext', 'skullcrusher']],
    ['tri-lat', 'Elbow extension', ['jm-press', 'crossbody-pushdown', 'pushdown'], 2]),
  G('rear', 'Rear delts', '', 'upper', 'pull', 'post', ['delt-post', 'Horizontal abduction', ['cable-rear-delt', 'reverse-pec-deck', 'rear-delt-row']]),
  G('glutes', 'Glutes', 'Gluteus maximus, then the side', 'lower', 'legs', 'post',
    ['glute-max', 'Hip extension', ['hip-thrust', 'back-ext', 'split-squat']],
    ['glute-med', 'Hip abduction', ['hip-abduction', 'cable-abduction']]),
  G('calves', 'Calves', '', 'lower', 'legs', 'post', ['gastro', 'Plantar flexion', ['standing-calf', 'leg-press-calf', 'sl-calf']]),
  G('abs', 'Abs', '', 'lower', 'push', 'ant', ['abs', 'Spinal flexion', ['cable-crunch', 'machine-crunch', 'leg-raise']]),
  G('flexors', 'Brachialis and brachioradialis', '', 'upper', 'pull', 'ant', ['brachialis', 'Elbow flexion without supination', ['hammer-curl', 'reverse-curl', 'rope-hammer']]),
  G('front', 'Front delts', 'Every press trains them too', 'upper', 'push', 'ant', ['delt-ant', 'Shoulder flexion', ['shoulder-press', 'db-shoulder-press', 'front-raise']]),
  G('traps', 'Upper traps', '', 'upper', 'pull', 'post', ['trap-up', 'Scapular elevation', ['shrug', 'cable-shrug']]),
  G('adductors', 'Adductors', '', 'lower', 'legs', 'ant', ['add-mag', 'Hip adduction', ['hip-adduction', 'cable-adduction', 'copenhagen']]),
  G('obliques', 'Obliques', '', 'lower', 'push', 'ant', ['obliq', 'Rotation and side bending', ['woodchop', 'side-bend', 'pallof-press']]),
  G('forearms', 'Forearms', 'Wrist extensors, then flexors', 'upper', 'pull', 'post',
    ['wrist-ext', 'Wrist extension', ['wrist-ext']],
    ['wrist-flex', 'Wrist flexion', ['wrist-curl', 'behind-wrist-curl']]),
  G('neck', 'Neck', 'Flexors and extensors', 'upper', 'pull', 'post',
    ['neck-flex', 'Neck flexion', ['neck-curl']],
    ['neck-ext', 'Neck extension', ['neck-ext']]),
  G('cuff', 'Rotator cuff', 'External rotators, then internal', 'upper', 'pull', 'post',
    ['rot-ext', 'External rotation', ['ext-rotation']],
    ['rot-int', 'Internal rotation', ['int-rotation'], 2]),
  G('hipflex', 'Hip flexors', '', 'lower', 'legs', 'ant', ['hip-flex', 'Hip flexion', ['hip-flexion']]),
  G('erectors', 'Spinal erectors', 'Hinges and rows hold them tense already', 'lower', 'legs', 'post', ['erector', 'Spinal extension', ['machine-back-ext', 'spinal-ext']]),
  G('serratus', 'Serratus anterior', '', 'upper', 'push', 'ant', ['serratus', 'Scapular protraction', ['serratus-press']]),
  G('tib', 'Tibialis', '', 'lower', 'legs', 'ant', ['tib-ant', 'Dorsiflexion', ['tibialis-raise']]),
];
const byId = Object.fromEntries(GROUPS.map((g) => [g.id, g]));
export const ORDER = GROUPS.map((g) => g.id);

/* ---------- splits ---------- */
// name, workouts in one round, how often a round trains each muscle
export const SPLITS = {
  full: ['Full body', ['full'], 1],
  ap: ['Anterior and posterior', ['ant', 'post'], 1],
  ul: ['Upper and lower', ['upper', 'lower'], 1],
  ppl: ['Push, pull, legs', ['push', 'pull', 'legs'], 1],
  mix: ['Push, pull, legs, upper, lower', ['push', 'pull', 'legs', 'upper', 'lower'], 2],
};
export const NAMES = { full: 'Full body', ant: 'Anterior', post: 'Posterior', upper: 'Upper', lower: 'Lower', push: 'Push', pull: 'Pull', legs: 'Legs' };
export const SHORT = { full: 'Full', ant: 'Ant', post: 'Post', upper: 'Upper', lower: 'Lower', push: 'Push', pull: 'Pull', legs: 'Legs' };
// Training days in a week from Monday. 3.5 is every other day.
const WEEK = { 2: [0, 3], 3: [0, 2, 4], 3.5: [0, 2, 4, 6, 8, 10, 12], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
export const DAYS = Object.keys(WEEK).map(Number).sort((a, b) => a - b);
export const freq = (days, split) => days * SPLITS[split][2] / SPLITS[split][1].length;
// Between two and three and a half times a week for each muscle, the most frequent first.
export const offers = (days) => Object.keys(SPLITS).map((k) => ({ id: k, f: freq(days, k) })).filter((o) => o.f >= 2 && o.f <= 3.5 && (o.id !== 'mix' || days === 5)).sort((a, b) => b.f - a.f);
// Two weeks of workouts, null is a rest day.
export function calendar(days, split) {
  const on = days === 3.5 ? WEEK[3.5] : [...WEEK[days], ...WEEK[days].map((d) => d + 7)], keys = SPLITS[split][1], out = Array(14).fill(null);
  on.forEach((d, i) => { out[d] = keys[i % keys.length]; });
  return out;
}

/* ---------- sets and effort ---------- */
// One pair [lowest, highest] reps in reserve per set, 0 is failure.
// Failure slows recovery for 24 to 48 hours (Morán-Navarro 2017, Refalo 2023), so with a muscle back every other day only the last set goes there.
export const recommend = (f) => (f >= 3 ? [[1, 2], [0, 0]] : f > 2 ? [[0, 0], [0, 0]] : [[0, 0], [0, 0], [0, 0]]);
// Here a failed rep pins you under the bar or bends a loaded spine or neck, one rep stays in reserve.
const HOLD = new Set(['squat', 'front-squat', 'bench-press', 'incline-bb', 'decline-press', 'close-bench', 'ohp', 'deadlift', 'sumo-deadlift', 'trap-bar-deadlift', 'rack-pull', 'rdl', 'db-rdl', 'sl-rdl', 'good-morning', 'bb-row', 'bb-row-under', 'spinal-ext', 'neck-curl', 'neck-ext']);
export const effortFor = (id, fx) => (HOLD.has(id) ? fx.map((s) => (s[1] === 0 ? [1, 1] : s)) : fx);
// The plan of set i out of n. It is lined up from the end, the last set stays the hardest when sets are added or removed.
export const fxAt = (fx, i, n) => fx[fx.length - n + i] ?? fx[0];
export const minutes = (n, rest) => (n * (45 + rest) + 60) / 60;

/* ---------- workouts ---------- */
export const defaults = () => ({ days: 6, split: 'ap', order: [...ORDER], off: [], len: 90, fx: null, arms: 'front', pick: {}, cut: [], add: [] });
// Data saved by another version can miss a muscle or have one that is gone.
export function tidy(c) {
  const d = { ...defaults(), ...c }, known = d.order.filter((id) => byId[id]);
  d.order = [...known, ...ORDER.filter((id) => !known.includes(id))];
  d.off = d.off.filter((id) => byId[id]);
  const o = offers(d.days);
  if (!o.length) return { ...d, days: 6, split: 'ap' };
  if (!o.some((x) => x.id === d.split)) d.split = o[0].id;
  return d;
}
const dayOf = (g, split, arms) => {
  if (split !== 'ap' || arms === 'front') return g[split];
  // Arms next to the exercises that tire them anyway, so they rest the whole next day.
  return { biceps: 'post', flexors: 'post', triceps: 'ant' }[g.id] ?? g.ap;
};
const inDay = (g, key, split, arms) => key === 'full' || (split === 'mix' ? g[key === 'upper' || key === 'lower' ? 'ul' : 'ppl'] : dayOf(g, split, arms)) === key;
const share = (x) => { const w = {}; x.p.forEach((r) => { w[r] = 1; }); x.s.forEach((r) => { w[r] = 0.5; }); return w; };
// How much two exercises train the same fibres. Fibres that only help in both do not count.
export const overlap = (a, b) => { const u = share(a), v = share(b); return Object.keys(u).reduce((t, r) => t + (u[r] + (v[r] ?? 0) > 1 ? Math.min(u[r], v[r]) : 0), 0); };

// own maps a library exercise to the record that holds your history, such as the one imported from Hevy.
export function build(c, getEx, rest = 180, own = (id) => id) {
  const f = freq(c.days, c.split), fx = c.fx ?? recommend(f), n = fx.length, room = c.len ? Math.max(3, Math.floor(c.len / minutes(n, rest))) : 99;
  const rank = c.order.filter((id) => !c.off.includes(id));
  return SPLITS[c.split][1].map((key) => {
    const has = (l, s) => l.includes(key + ':' + s.id), used = new Set(), got = {}, items = [], left = [];
    let pool = rank.flatMap((id, i) => (inDay(byId[id], key, c.split, c.arms) ? byId[id].slots.map((s) => ({ s, g: byId[id], i })) : []));
    pool = pool.filter((o) => (has(c.cut, o.s) ? (left.push({ ...o, why: 'cut' }), false) : true));
    // A removed exercise leaves its place empty, one added by hand comes on top of the limit.
    const fits = room - left.length;
    // The first exercise of every muscle goes before the second one of another, and what other exercises already train can wait.
    while (pool.length) {
      const score = (o) => (has(c.add, o.s) ? -100 : 0) + o.i + 8 * o.s.tier + 6 * Math.min(1, got[o.s.r] ?? 0);
      const o = pool.reduce((a, b) => (score(b) < score(a) ? b : a));
      pool.splice(pool.indexOf(o), 1);
      if (!has(c.add, o.s) && items.filter((x) => !has(c.add, x.s)).length >= fits) { left.push({ ...o, why: 'time' }); continue; }
      const opts = o.s.opts.map(own), mine = c.pick[o.s.id] && own(c.pick[o.s.id]), id = mine && !used.has(mine) && !getEx(mine).missing ? mine : opts.find((x) => !used.has(x));
      if (!id) { left.push({ ...o, why: 'used' }); continue; }
      const x = getEx(id), w = share(x);
      used.add(id);
      Object.keys(w).forEach((r) => { got[r] = (got[r] ?? 0) + w[r]; });
      items.push({ ...o, id, x, opts, fx: effortFor(x.base ?? id, fx) });
    }
    return { key, name: NAMES[key], f: f / (c.split === 'mix' ? 2 : 1), items: arrange(items), left: left.sort((a, b) => a.i - b.i || a.s.tier - b.s.tier), min: Math.round(items.length * minutes(n, rest) / 5) * 5 };
  });
}

// Priority from the top, but never two exercises for the same muscles in a row when it can be avoided.
// Within one muscle the order is the one in GROUPS: the exercise that covers most of it first, a chest press before an incline.
export function arrange(items) {
  const groups = [...new Set(items.map((o) => o.i))].sort((a, b) => a - b), inG = new Map(groups.map((i) => [i, items.filter((o) => o.i === i).sort((a, b) => a.s.tier - b.s.tier)]));
  const want = groups.flatMap((i, q) => inG.get(i).map((o, k) => ({ o, q, k, at: q + 3 * k }))).sort((a, b) => a.at - b.at || a.k - b.k);
  const n = want.length, hold = want.map((w) => (w.k ? 1 : w.q === 0 ? 40 : w.q === 1 ? 3 : w.q < 4 ? 2 : 1)), prev = want.map((w) => want.findIndex((z) => z.q === w.q && z.k === w.k - 1));
  const clash = want.map((a) => want.map((b) => { const v = overlap(a.o.x, b.o.x); return a.q === b.q ? 40 : v ? 14 + 6 * v : 0; }));
  const cost = (l) => { const seen = []; return l.reduce((t, w, i) => { seen[w] = 1; return t + hold[w] * Math.abs(i - w) + (i ? clash[l[i - 1]][w] : 0) + (prev[w] >= 0 && !seen[prev[w]] ? 1000 : 0); }, 0); };
  const swap = (l, i, j) => { const s = [...l]; [s[i], s[j]] = [s[j], s[i]]; return s; };
  const move = (l, i, j) => { const s = [...l]; s.splice(j, 0, ...s.splice(i, 1)); return s; };
  const improve = (l) => {
    let c = cost(l);
    for (let again = true; again;) {
      again = false;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) for (const s of [move(l, i, j), swap(l, i, j)]) { const v = cost(s); if (v < c - 1e-9) { l = s; c = v; again = true; } }
    }
    return { l, c };
  };
  // One start can get stuck, so it tries again from every exchange of two exercises. A long workout has room enough and would take too long.
  const start = want.map((_, i) => i);
  let best = improve(start);
  if (n <= 12) for (let i = 1; i < n; i++) for (let j = i + 1; j < n; j++) { const r = improve(swap(start, i, j)); if (r.c < best.c - 1e-9) best = r; }
  return best.l.map((i) => want[i].o);
}
