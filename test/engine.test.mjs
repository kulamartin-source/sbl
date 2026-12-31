import test from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, norm } from '../js/exercises.js';
import { MUSCLES, REGIONS, SOURCES, elbowVerdict, muscleOf } from '../js/muscles.js';
import { CURLS, ELBOW, index, share, arm, resistance } from '../js/levers.js';
import { DRAW } from '../js/draw.js';
import { parseCSV, parseDate, parseHevy, plan, routinesFrom, guess, rebase, resolve, hevyNames, moveSets, similar } from '../js/hevy.js';
import { e1rm, volume, weekStart, addWeeks, history, buckets, streak, records, repMax, series, review, plates, tonnage, advice, warmups, autoGoal, harder } from '../js/stats.js';
import { trend, columns, romChart } from '../js/charts.js';
import { MEDIA } from '../js/media.js';
import { KEYS, BOX, W, H } from '../js/bodymap.js';
import { parseNum, plain } from '../js/util.js';
import { S, checkBackup, unsaved, getEx } from '../js/store.js';
import { GROUPS, SPLITS, DAYS, ORDER, offers, calendar, recommend, effortFor, fxAt, tidy, build, overlap } from '../js/builder.js';
import { existsSync, readFileSync } from 'node:fs';

test('library: links, fibres and texts fit', () => {
  const ids = new Set(EXERCISES.map((e) => e.id));
  assert.equal(ids.size, EXERCISES.length);
  const seen = new Map();
  for (const e of EXERCISES) {
    [...e.p, ...e.s].forEach((r) => assert.ok(REGIONS[r], `${e.id}: ${r}`));
    assert.equal(e.p.filter((r) => e.s.includes(r)).length, 0, e.id + ' has a fibre twice');
    assert.ok(e.steps.length >= 4 && e.err && e.why && e.act, e.id);
    if (e.draw) assert.ok(DRAW[e.draw], e.id);
    if (e.pair) assert.ok(ids.has(e.pair[0]));
    new Set([e.name, ...(e.alias ?? [])].map(norm)).forEach((a) => { assert.ok(!seen.has(a), `${a}: ${e.id} and ${seen.get(a)}`); seen.set(a, e.id); });
  }
  for (const m of MUSCLES) {
    m.fibres.forEach(([r, , xs]) => { assert.ok(m.regions.includes(r)); xs.forEach((x) => { assert.ok(ids.has(x), x); const ex = EXERCISES.find((e) => e.id === x); assert.ok([...ex.p, ...ex.s].includes(r), `${m.id}: ${x} does not train ${r}`); }); });
    m.src.forEach((s) => assert.ok(SOURCES[s]));
    if (m.verdict) assert.equal(m.verdict().length, 2);
  }
  Object.keys(REGIONS).forEach((r) => { assert.ok(muscleOf[r], r); assert.ok(EXERCISES.some((e) => e.p.includes(r)), r + ' has no exercise'); });
});

test('both versions of an exercise point at each other', () => {
  const by = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
  EXERCISES.filter((e) => e.pair).forEach((e) => { const o = by[e.pair[0]]; assert.equal(o.pair[0], e.id); assert.equal(e.pair[1], o.label); assert.notEqual(e.label, o.label); });
  // Exercises imported before the plane was in the name keep their id.
  const id = (title) => plan({ workouts: [{ name: 'a', start: 1, end: 2, ex: [{ title, sets: [] }] }], bad: 0, setCount: 0 }, []).workouts[0].ex[0].id;
  assert.equal(id('Single Arm Cable Row'), 'sa-cable-row');
  assert.equal(id('Single Arm Lat Pulldown'), 'sa-pulldown');
  assert.equal(id('Single Arm Lat Pulldown (Cable)'), 'h-single-arm-lat-pulldown-cable');
  // Added to the library later: a new import finds it, one from before takes over its muscles and animation.
  assert.equal(id('supinace'), 'cable-supination');
  const own = { id: 'h-supinace', name: 'supinace', p: [] };
  assert.ok(rebase(own)); assert.equal(own.base, 'cable-supination');
});

test('part of the movement: ranges, peaks and credited muscles agree', () => {
  const by = Object.fromEntries(EXERCISES.map((e) => [e.id, e])), leads = (id, r) => by[id].p.includes(r);
  EXERCISES.filter((e) => e.rom).forEach((e) => {
    const { from, to, peaks, hard } = e.rom, lo = Math.min(from, to), hi = Math.max(from, to);
    assert.ok(lo >= 0 && hi <= 180 && hi - lo >= 45, e.id);
    assert.ok(by[e.pair[0]].rom, e.id + ' has a version without a range');
    peaks.forEach(([, a], i) => { assert.ok(a > 0 && a <= 120 && (!i || a > peaks[i - 1][1]), e.id + ' peaks are ordered and inside what was measured'); });
    if (hard) assert.ok(hard[0] >= lo && hard[1] <= hi && hard[0] < hard[1], e.id);
    assert.ok(!/undefined|NaN/.test(romChart(e.rom, peaks.map(([r, a]) => [r, a, leads(e.id, r)]))), e.id);
  });
  for (const id of ['shoulder-press', 'db-shoulder-press']) { assert.ok(leads(id, 'delt-ant') && leads(id, 'delt-mid')); assert.deepEqual(by[id + '-top'].p, ['delt-ant']); }
  assert.deepEqual([by['front-raise'].p, by['front-raise-top'].p], [['pec-clav'], ['delt-ant']]);
  assert.ok(leads('seated-pullover-lats', 'lat-thor') && !leads('seated-pullover-lats', 'pec-cost')); assert.deepEqual(by['seated-pullover-chest'].p, ['pec-cost']);
  assert.ok(leads('leg-extension', 'rec-fem') && !leads('leg-extension-forward', 'rec-fem'));
});

test('renamed exercises keep their history and are still found under the old name', () => {
  const plan1 = (title, custom = []) => plan({ workouts: [{ name: 'a', start: 1, end: 2, ex: [{ title, sets: [] }] }], bad: 0, setCount: 0 }, custom);
  for (const [title, id] of [['Lat prayer', 'lat-prayer'], ['Straight arm lat pulldown', 'lat-prayer'], ['Lat pullover', 'lat-prayer'], ['Front raise', 'front-raise'], ['Machine hip abduction', 'hip-abduction'], ['Hip abduction', 'hip-abduction'], ['Shoulder press', 'shoulder-press'], ['Machine shoulder press', 'shoulder-press'], ['Leg extension, leaned back', 'leg-extension']]) assert.equal(plan1(title).workouts[0].ex[0].id, id, title);
  for (const [title, base] of [['Front Raise (Dumbbell)', 'front-raise'], ['Straight Arm Lat Pulldown (Cable)', 'lat-prayer'], ['Pullover (Cable)', 'lat-prayer'], ['Shoulder Press (Dumbbell)', 'db-shoulder-press'], ['Leg Extension (Machine)', 'leg-extension'], ['Hip Abduction (Machine)', 'hip-abduction']]) assert.equal(plan1(title).make[0].base, base, title);
});

test('anatomy: corrections', () => {
  assert.equal(muscleOf.brachialis.id, 'flexory');
  assert.deepEqual(muscleOf['wrist-flex'].regions, ['wrist-flex', 'wrist-ext']);
  assert.ok(!EXERCISES.find((e) => e.id === 'rdl').p.includes('ham-short'));
  assert.deepEqual(EXERCISES.find((e) => e.id === 'tnf-press').p, ['pec-clav', 'delt-ant']);
});

test('leverage: the toosa curl verdict holds with pessimistic data too', () => {
  Object.values(ELBOW).forEach((v) => assert.equal(v.length, 11));
  const c = (id) => CURLS.find((x) => x.id === id), t = index('bic', 30), p = index('bic', 45), s = index('bic', 90);
  assert.ok(t > p && p > s);
  assert.ok(Math.abs(t - 0.418) < 0.01 && Math.abs(s - 0.359) < 0.01, `${t} ${s}`);
  assert.ok(Math.abs(share('bic', 30) + share('bra', 30) + share('brd', 30) - 1) < 1e-9);
  assert.equal(arm('bra', 0), arm('bra', 20));
  assert.equal(resistance(30, 30), 1);
  // The authors probably underestimated brachioradialis near a straight arm. Even with twice the leverage at 20 to 40° the order stays.
  const keep = [...ELBOW.brd];
  [2.6, 2.9, 3.2].forEach((v, i) => { ELBOW.brd[i] = v; });
  assert.ok(index('bic', 30) > index('bic', 90));
  keep.forEach((v, i) => { ELBOW.brd[i] = v; });
  // Second specimen (female): biceps share at 45° and 90°.
  assert.ok(3 / (3 + 1.72 + 1.74) > 4.25 / (4.25 + 2.4 + 4.66));
  MUSCLES.flatMap((m) => m.charts).filter((x) => x.type === 'elbow').forEach((x) => x.curls.forEach((id) => assert.ok(elbowVerdict(x.muscle, c(id))[0])));
});

test('statistics', () => {
  assert.equal(e1rm({ kg: 100, reps: 1 }), 100);
  assert.ok(Math.abs(e1rm({ kg: 20, reps: 7, rir: 1 }) - 25.333) < 0.01);
  assert.equal(e1rm({ kg: 20, reps: 20 }), null);
  assert.equal(e1rm({ kg: 20, reps: 5, warm: true }), null);
  const mon = weekStart(new Date(2026, 11, 25, 18).getTime());
  assert.equal(new Date(mon).toDateString(), new Date(2026, 11, 21).toDateString());
  assert.equal(new Date(addWeeks(new Date(2026, 9, 19).getTime(), 1)).getHours(), 0, 'clock change');
  const v = volume([{ start: mon + 1, ex: [{ id: 'a', sets: [{ warm: true }, {}, {}, {}] }] }], mon, addWeeks(mon, 1), () => ({ p: ['x'], s: ['y'] }));
  assert.deepEqual(v, { x: 3, y: 1.5 });
  for (const pts of [[{ t: 1, v: 20 }], [{ t: 1, v: 20 }, { t: 2, v: 20 }], [{ t: 1, v: 20.1 }, { t: 9e9, v: 142 }]]) assert.ok(!/NaN|Infinity/.test(trend(pts, 0)));
});

const CSV = `"title","start_time","end_time","description","exercise_title","superset_id","exercise_notes","set_index","set_type","weight_kg","reps","distance_km","duration_seconds","rpe"
"Pull A","22 Dec 2026, 17:03","22 Dec 2026, 18:10","","Lat Pulldown (Cable)",,"wide, ""calm""
second line",0,"warmup",30,12,,,
"Pull A","22 Dec 2026, 17:03","22 Dec 2026, 18:10","","Lat Pulldown (Cable)",,"",1,"normal",62.5,8,,,9
"Pull A","22 Dec 2026, 17:03","22 Dec 2026, 18:10","","Face Pull",,"",0,"normal",20,15,,,
"Pull A","22 Dec 2026, 17:03","22 Dec 2026, 18:10","","Moje divná věc curl",,"",0,"normal",10,10,,,
"Pull A","15 Dec 2026, 17:03","15 Dec 2026, 18:10","","Lat Pulldown (Cable)",,"",0,"normal",60,8,,,
"Core","1 Jan 2026, 09:00","1 Jan 2026, 09:10","","Plank",,"",0,"normal",,,,90,
"X","nonsense","","","Plank",,"",0,"normal",,,,90,
`;
test('Hevy CSV', () => {
  assert.equal(parseCSV('a;b\n1;"x;y"')[1][1], 'x;y');
  const p = parseHevy(CSV);
  assert.equal(p.workouts.length, 3); assert.equal(p.bad, 1); assert.equal(p.setCount, 6);
  const w = p.workouts[0];
  assert.equal(w.start, new Date(2026, 11, 22, 17, 3).getTime());
  assert.deepEqual(w.ex.map((e) => e.title), ['Lat Pulldown (Cable)', 'Face Pull', 'Moje divná věc curl']);
  assert.deepEqual(w.ex[0].sets, [{ kg: 30, reps: 12, warm: true }, { kg: 62.5, reps: 8, rir: 1 }]);
  assert.match(w.ex[0].note, /"calm"\nsecond/);
  const pl = plan(p, []);
  assert.deepEqual(pl.workouts[0].ex.map((e) => e.id), ['h-lat-pulldown-cable', 'face-pull', 'h-moje-divna-vec-curl']);
  assert.equal(pl.make.find((m) => m.id === 'h-lat-pulldown-cable').base, 'lat-pulldown');
  assert.deepEqual(pl.unknown.map((u) => u.p), [['bic-long']]);
  assert.equal(pl.workouts[2].ex[0].id, 'plank');
  assert.equal(plan(p, pl.make).make.length, 0, 'a second import creates nothing');
  assert.deepEqual(plan(p, pl.make).workouts.map((x) => x.id), pl.workouts.map((x) => x.id));
  const r = routinesFrom(pl.workouts, []);
  assert.equal(r.length, 1); assert.deepEqual(r[0].ex[0], { id: 'h-lat-pulldown-cable', sets: 1, warm: 1 });
  assert.throws(() => parseHevy('a,b\n1,2'), /does not look like/);
  assert.equal(parseHevy(CSV.replace('weight_kg', 'weight_lbs')).workouts[0].ex[0].sets[1].kg, 28.35);
});
// Made-up workouts: the same name in two spellings, one that is in the library and one that is not.
const LOG = (...rows) => '"title","start_time","end_time","exercise_title","set_type","weight_kg","reps"\n' + rows.map(([d, ex, kg, title = 'Pull']) => `"${title}","${d} Mar 2026, 10:00","${d} Mar 2026, 11:00","${ex}","normal",${kg},8`).join('\n');
const ROWS = [[9, 'Lat Pulldown (Cable)', 60], [9, 'zebra curl', 12], [6, 'Lat Pulldown (Cable)', 55], [6, 'Zebra Curl', 11], [3, 'Lat Pulldown (Cable)', 50], [3, 'Face Pull', 20]];
const app = (p, more = {}) => ({ workouts: p.workouts, custom: p.make, routines: routinesFrom(p.workouts, []), active: null, rests: {}, goals: {}, bars: {}, notes: {}, sides: {}, ...more });
const namer = (d) => (id) => d.custom.find((c) => c.id === id)?.name ?? EXERCISES.find((e) => e.id === id)?.name ?? 'Unknown exercise';
const saved = (d, r) => ({ ...d, ...r.kv, workouts: d.workouts.map((w) => r.workouts.find((x) => x.id === w.id) ?? w) });

test('Hevy names: one exercise for both spellings, every name is listed', () => {
  const p = plan(parseHevy(LOG(...ROWS)), []), d = app(p), l = hevyNames(d.workouts, namer(d));
  assert.deepEqual(p.make.map((m) => m.id), ['h-lat-pulldown-cable', 'h-zebra-curl']);
  assert.equal(p.exercises, 3);
  assert.deepEqual(l.map((o) => [o.key, o.hits.length, [...o.ids]]), [['lat pulldown cable', 3, ['h-lat-pulldown-cable']], ['zebra curl', 2, ['h-zebra-curl']], ['face pull', 1, ['face-pull']]]);
});
test('a Hevy exercise moves to another one everywhere', () => {
  const p = plan(parseHevy(LOG(...ROWS)), []), d = app(p, { rests: { 'h-lat-pulldown-cable': 90 }, sides: { 'h-lat-pulldown-cable': true }, notes: { 'h-lat-pulldown-cable': 'pin 4', 'close-pulldown': 'mine' }, active: { id: 'w-1', ex: [{ id: 'h-lat-pulldown-cable', sets: [] }] } });
  const before = JSON.stringify(d), all = new Set(d.workouts.map((w) => w.id)), e = saved(d, moveSets(d, 'lat pulldown cable', 'close-pulldown', all, namer(d)));
  assert.equal(JSON.stringify(d), before, 'the original stays for undo');
  assert.equal(history(e.workouts, 'close-pulldown').length, 3); assert.equal(history(e.workouts, 'h-lat-pulldown-cable').length, 0);
  assert.deepEqual(e.workouts.flatMap((w) => w.ex.map((x) => x.sets)), d.workouts.flatMap((w) => w.ex.map((x) => x.sets)));
  assert.deepEqual(e.routines[0].ex.map((x) => x.id), ['close-pulldown', 'h-zebra-curl']);
  assert.equal(e.active.ex[0].id, 'close-pulldown');
  assert.deepEqual(e.custom.map((c) => c.id), ['h-zebra-curl']);
  assert.deepEqual([e.rests, e.notes, e.sides], [{ 'close-pulldown': 90 }, { 'close-pulldown': 'mine' }, { 'close-pulldown': true }]);
  assert.equal(hevyNames(e.workouts, namer(e))[0].title, 'Lat Pulldown (Cable)', 'it is still found under the Hevy name');
  // The way back makes the exercise from the import again.
  const o = resolve('Lat Pulldown (Cable)', e.custom);
  assert.equal(o.make.base, 'lat-pulldown');
  assert.deepEqual(saved(e, moveSets(e, 'lat pulldown cable', o.id, all, namer(e))).workouts, d.workouts);
  assert.deepEqual(moveSets(e, 'lat pulldown cable', 'close-pulldown', all, namer(e)), { workouts: [], kv: {} });
});
test('a Hevy exercise moves only in some workouts, the newest one decides about routines', () => {
  const p = plan(parseHevy(LOG(...ROWS)), []), d = app(p), [w9, , w3] = d.workouts.map((w) => w.id), key = 'lat pulldown cable', id = 'h-lat-pulldown-cable';
  const old = saved(d, moveSets(d, key, 'close-pulldown', new Set([w3]), namer(d)));
  assert.deepEqual(old.workouts.map((w) => w.ex[0].id), [id, id, 'close-pulldown']);
  assert.equal(old.routines[0].ex[0].id, id); assert.ok(old.custom.some((c) => c.id === id));
  const late = saved(d, moveSets(d, key, 'close-pulldown', new Set([w9]), namer(d)));
  assert.deepEqual(late.workouts.map((w) => w.ex[0].id), ['close-pulldown', id, id]);
  assert.equal(late.routines[0].ex[0].id, 'close-pulldown'); assert.ok(late.custom.some((c) => c.id === id), 'older workouts still need it');
  // An edit in progress of a moved workout is changed too, other workouts in it are not.
  const edit = { ...d, active: { ...d.workouts[2], edit: true } };
  assert.equal(moveSets(edit, key, 'close-pulldown', new Set([w3]), namer(d)).kv.active.ex[0].id, 'close-pulldown');
  assert.equal(moveSets(edit, key, 'close-pulldown', new Set([w9]), namer(d)).kv.active?.ex[0].id ?? id, id);
});
test('importing again adds new workouts and keeps what was changed by hand', () => {
  const p = plan(parseHevy(LOG(...ROWS)), []), d0 = app(p), d = saved(d0, moveSets(d0, 'lat pulldown cable', 'close-pulldown', new Set(d0.workouts.map((w) => w.id)), namer(d0)));
  const q = plan(parseHevy(LOG([12, 'Lat Pulldown (Cable)', 62.5], [12, 'zebra curl', 13], ...ROWS)), d.custom, d.workouts);
  assert.deepEqual([q.workouts.length, q.again, q.make.length, q.named.length], [1, 3, 0, 0]);
  assert.deepEqual(q.workouts[0].ex.map((e) => e.id), ['close-pulldown', 'h-zebra-curl']);
  assert.equal(plan(parseHevy(LOG(...ROWS.map(([a, b, c]) => [a, b, c, 'Renamed']))), d.custom, d.workouts).workouts.length, 0, 'a workout renamed in Hevy is still the same one');
  // An exercise renamed in the app is found by its id.
  assert.deepEqual(resolve('Zebra Curl', [{ id: 'h-zebra-curl', name: 'My curl' }]), { id: 'h-zebra-curl' });
});
test('workouts imported before Hevy names were kept', () => {
  const file = parseHevy(LOG(...ROWS)), p = plan(file, []), old = p.workouts.map((w) => ({ ...w, ex: w.ex.map(({ hevy, ...e }) => e) })), d = app({ ...p, workouts: old });
  assert.deepEqual(hevyNames(old, namer(d)).map((o) => o.title), ['Lat Pulldown (Cable)', 'zebra curl', 'Face pull']);
  assert.deepEqual(plan(file, p.make, old).named, p.workouts, 'a repeated import adds the names');
  const e = saved(d, moveSets(d, 'face pull', 'cable-rear-delt', new Set(old.map((w) => w.id)), namer(d)));
  assert.deepEqual(hevyNames(e.workouts, namer(e)).map((o) => o.title), ['Lat Pulldown (Cable)', 'zebra curl', 'Face pull'], 'and so does the first change');
  // Something added by hand to a workout from Hevy has no Hevy name.
  const w = p.workouts[0];
  assert.equal(hevyNames([{ ...w, ex: [...w.ex, { id: 'squat', sets: [] }] }], namer(d)).length, 2);
});
test('routines leave out a workout that was cut short', () => {
  const three = (d) => ['Face Pull', 'Plank', 'Dips'].map((x) => [d, x, 10]), p = plan(parseHevy(LOG([20, 'Face Pull', 10], ...three(15), ...three(10))), []);
  assert.equal(routinesFrom(p.workouts, [])[0].ex.length, 3);
});
test('similar exercises are suggested by name and muscle', () => {
  const ids = (t, f) => similar(t, f).map((e) => e.id);
  assert.deepEqual(ids('keenan flap', ['lat-lumb']).slice(0, 2).sort(), ['keenan-frontal', 'keenan-sagittal']);
  assert.ok(ids('one hand front raise', ['delt-ant']).includes('front-raise-top'));
  assert.ok(!similar('Lat Pulldown (Cable)', ['lat-lumb'], ['lat-pulldown']).some((e) => e.id === 'lat-pulldown'));
  assert.deepEqual(ids('xyzzy'), []);
  for (const [t, r] of [['Upper Row (Machine)', 'trap-mid'], ['Stretching', ''], ['Flat Bench', 'pec-stern'], ['Chin ups', 'lat-lumb'], ['Dragon Flag', 'abs'], ['Cable Kelso shrug', 'trap-mid']]) assert.equal(guess(t), r, t);
});
test('Hevy set types', () => {
  const { workouts } = parseHevy(CSV.replace('1,"normal",62.5', '1,"dropset",62.5').replace('0,"normal",20,15', '0,"failure",20,15'));
  const [lat, face] = workouts.find((w) => w.ex.length > 2).ex;
  assert.deepEqual(lat.sets.map((x) => [x.warm, x.t]), [[true, undefined], [undefined, 'd']]);
  assert.equal(face.sets[0].t, 'f');
});
test('dates in various formats', () => {
  const t = new Date(2026, 11, 5, 7, 5).getTime();
  ['5 Dec 2026, 07:05', '2026-12-05 07:05:00', '5. 12. 2026 07:05', '5 pro 2026, 07:05', '5. prosince 2026 07:05', 'Dec 5, 2026, 7:05 AM'].forEach((s) => assert.equal(parseDate(s), t, s));
  assert.equal(new Date(parseDate('5. července 2026 07:05')).getMonth(), 6);
  assert.equal(new Date(parseDate('5. června 2026 07:05')).getMonth(), 5);
  assert.equal(parseDate('ne'), null);
  assert.equal(guess('Seated Leg Curl XY'), 'ham-bi');
});

test('grips are explicit and old imports move to closer relatives', () => {
  const by = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
  EXERCISES.filter((e) => /\brow\b|pulldown|pull up|chin up/i.test(e.name)).forEach((e) => assert.ok(e.grip, e.id + ' has no grip'));
  assert.match(by['cable-row'].name, /narrow/); assert.match(by['cable-row-wide'].name, /wide/);
  const c = { id: 'h-seated-cable-row-bar-wide-grip', name: 'Seated Cable Row - Bar Wide Grip', base: 'chest-row' };
  assert.equal(rebase(c), true); assert.equal(c.base, 'cable-row-wide'); assert.equal(rebase(c), false);
  const u = { id: 'h-meadows-rows-barbell', name: 'x', p: ['trap-mid'] };
  assert.equal(rebase(u), true); assert.deepEqual(u, { id: 'h-meadows-rows-barbell', name: 'x', base: 'meadows-row' });
  assert.equal(rebase({ id: 'h-t-bar-row', name: 'T Bar Row', base: 'chest-row', fixed: 1 }), false);
  assert.equal(rebase({ id: 'h-t-bar-row', name: 'T Bar Row', p: ['lat-lumb'] }), false);
  assert.equal(plan({ workouts: [{ name: 'a', start: 1, end: 2, ex: [{ title: 'Seated cable row', sets: [] }] }], bad: 0, setCount: 0 }, []).workouts[0].ex[0].id, 'cable-row');
});

test('every exercise has an animation and there are no spare files', () => {
  assert.deepEqual(Object.keys(MEDIA).sort(), EXERCISES.map((e) => e.id).sort());
  Object.keys(MEDIA).forEach((id) => assert.ok(existsSync(new URL(`../anim/${id}.webp`, import.meta.url)), id));
});

test('totals, streaks and records', () => {
  const now = new Date(2026, 11, 26, 12).getTime(), W = (y, m, d, ...ex) => ({ id: `${y}-${m}-${d}`, name: 'A', start: new Date(y, m - 1, d, 17).getTime(), end: new Date(y, m - 1, d, 18, 30).getTime(), ex: ex.map(([id, ...sets]) => ({ id, sets })) });
  const s = (kg, reps, o) => ({ kg, reps, ...o });
  const ws = [W(2026, 12, 22, ['a', s(50, 10, { warm: true }), s(100, 5), s(80, 10)]), W(2026, 12, 15, ['a', s(100, 4), s(90, 5)]), W(2026, 12, 8, ['b', { reps: 12 }]), W(2026, 11, 3, ['a', s(95, 5)]), W(2025, 6, 1, ['a', s(60, 5)])];
  const b = buckets(ws, 13, 'kg', now);
  assert.equal(b.unit, 'week'); assert.equal(b.rows.length, 13);
  assert.equal(b.rows.at(-1).v, 1300, 'warm-ups do not count'); assert.equal(b.rows.at(-2).v, 850);
  assert.equal(buckets(ws, 13, 'min', now).rows.at(-1).v, 90);
  const all = buckets(ws, 'all', 'sets', now);
  assert.equal(all.unit, 'month'); assert.equal(all.rows.length, 19); assert.equal(all.rows.reduce((a, r) => a + r.n, 0), ws.length);
  assert.equal(buckets([W(2019, 1, 5, ['a', s(1, 1)]), ...ws], 'all', 'sets', now).unit, 'year');
  assert.equal(buckets([], 'all', 'sets', now).rows.length, 6);
  // Weeks across both clock changes are neither lost nor doubled.
  const y = buckets(Array.from({ length: 180 }, (_, i) => ({ start: now - i * 86400000, end: now - i * 86400000 + 1, ex: [] })), 26, 'min', now);
  assert.deepEqual([...new Set(y.rows.slice(1, -1).map((r) => r.n))], [7]);
  assert.deepEqual(streak(ws, now), { now: 3, best: 3 });
  assert.deepEqual(streak(ws, new Date(2026, 11, 29).getTime()), { now: 3, best: 3 }, 'a new week does not break the streak yet');
  assert.equal(streak(ws, new Date(2027, 0, 5).getTime()).now, 0);
  assert.deepEqual(streak([], now), { now: 0, best: 0 });
  const h = history(ws, 'a'), r = records(h);
  assert.equal(r.kg.v, 100); assert.equal(r.kg.id, '2026-12-15', 'the first day counts'); assert.equal(r.set.v, 800); assert.equal(r.session.v, 1300);
  assert.deepEqual(repMax(h).map((x) => [x.reps, x.kg]), [[5, 100], [10, 80]]);
  assert.equal(records(history(ws, 'b')).reps.v, 12); assert.equal(records(history(ws, 'b')).kg, null);
  assert.equal(series(h, 'kg').length, 4); assert.equal(tonnage([s(10, 5, { warm: true }), s(10, 5, { t: 'd' })]), 50);
  const v = review(ws, 2026, () => ({ p: ['lat-iliac'], s: [] }));
  assert.equal(v.n, 4); assert.equal(v.months[11], 3); assert.equal(v.top[0][0], 'a'); assert.equal(v.gains[0].id, 'a'); assert.ok(Math.abs(v.gains[0].from - 70) < 1e-9);
  assert.ok(!/NaN|Infinity|undefined/.test(columns(b.rows, 0, ['a', 'b'], 'x', 'y') + columns([{ v: 0 }], 0, ['', ''], 'x', '')));
});

test('every exercise can be found through an equipment filter', async () => {
  const src = readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8').match(/export const KIT = (\[\[.*\]\]);/)[1], KIT = Function('return ' + src)();
  EXERCISES.forEach((x) => assert.ok(KIT.some(([, , re]) => re.test(x.eq)) || /plate|harness|handles|bench/.test(x.eq), `${x.id}: ${x.eq}`));
  KIT.forEach(([k, , re]) => assert.ok(EXERCISES.filter((x) => re.test(x.eq)).length >= 5, k));
});
test('plates', () => {
  assert.deepEqual(plates(100, 20), { side: [25, 15], rest: 0 });
  assert.deepEqual(plates(22.5, 20), { side: [1.25], rest: 0 });
  assert.deepEqual(plates(61, 20), { side: [20], rest: 1 });
  assert.equal(plates(15, 20).rest, -5); assert.deepEqual(plates(20, 20).side, []);
});

test('body map knows every muscle that can be seen', () => {
  const hidden = ['rhomb', 'ham-short']; // under the middle traps and the long hamstrings
  assert.deepEqual(Object.keys(REGIONS).filter((r) => !KEYS.includes(r)).sort(), hidden.sort());
  KEYS.forEach((k) => { const [side, l, t, r, b] = BOX[k]; assert.ok(REGIONS[k] && (side === 0 || side === 1) && l < r && t < b && r < W && b < H, k); });
  ['anim/body.webp', 'anim/body-id.webp'].forEach((f) => assert.ok(existsSync(new URL('../' + f, import.meta.url))));
});

test('close views: every fibre group has a labelled picture that leads to its muscle', async () => {
  Object.assign(globalThis, { HTMLElement: class {}, customElements: { define() {} }, document: { baseURI: 'http://localhost/', documentElement: { style: { setProperty() {} } }, addEventListener() {} }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) });
  const { GROUPS, viewOf, regionsOf, musclesOf, labelOf, twoLines, arrange } = await import('../js/atlas.js'), { VIEWS, REGS, DEEP } = await import('../js/atlasmap.js');
  assert.deepEqual(Object.keys(VIEWS).sort(), Object.keys(GROUPS).sort());
  const shown = new Set();
  for (const [v, { size, at, box }] of Object.entries(VIEWS)) {
    assert.ok(VIEWS[GROUPS[v][1]] && VIEWS[GROUPS[v][1]].side !== VIEWS[v].side, v + ' has another side');
    ['', '-id'].forEach((q) => assert.ok(existsSync(new URL(`../anim/body-${v}${q}.webp`, import.meta.url)), v));
    assert.ok(Math.abs(size[0] / size[1] - box[2] / box[3]) < 0.01, v);
    regionsOf(v).forEach((r) => { shown.add(r); const [c, x, y] = at[r]; assert.ok(REGS.includes(r) && REGIONS[r] && muscleOf[r] && labelOf(r)[0] && (c === 0 || c === 1) && x > 0 && y > 0 && x < size[0] && y < size[1], v + ' ' + r); });
    assert.ok(musclesOf(v).length);
  }
  assert.deepEqual(Object.keys(REGIONS).filter((r) => !shown.has(r)), []);
  KEYS.forEach((r) => [0, 1].forEach((s) => assert.equal(VIEWS[viewOf(r, s)].side, s, r)));
  Object.keys(REGIONS).forEach((r) => assert.ok(DEEP[r] || KEYS.includes(r), r + ' has a picture on its muscle page'));
  assert.equal(twoLines('Tibialis anterior'), 'Tibialis<br>anterior'); assert.equal(twoLines('Brachioradialis'), 'Brachioradialis');
  const L = [[20, 44], [22, 60], [30, 44], [200, 44]].map(([py, h]) => ({ py, h, hides: () => 0 })), y = arrange(L, 260), o = [...y.keys()].sort((a, b) => y[a] - y[b]);
  o.forEach((i, k) => assert.ok(y[i] >= 0 && y[i] + L[i].h <= (k < 3 ? y[o[k + 1]] : 260), 'labels do not overlap'));
  assert.ok(Math.abs(y[3] + 22 - 200) <= 4, 'a label with room stays next to its muscle');
  assert.ok(arrange([{ py: 100, h: 44, hides: (t) => (t < 100 && t + 44 > 100 ? 1 : 0) }], 260)[0] % 100 <= 56, 'and off a covered point');
});

test('numbers survive the way into an input and back', () => {
  [0, 0.25, 7.5, 62.5, 999, 1000, 1800, 12345.67].forEach((v) => assert.equal(parseNum(plain(v)), v));
  assert.equal(plain(null), ''); assert.equal(plain(undefined), '');
});

test('warm-up sets', () => {
  const l = (...a) => warmups(...a).map((s) => [s.kg, s.reps]);
  assert.deepEqual(l(100, 3, 20), [[50, 8], [70, 4], [85, 2]]);
  assert.deepEqual(l(30, 3, 20), [[20, 8], [25, 2]], 'never under the empty bar, no step twice');
  assert.deepEqual(l(20, 3, 20), [], 'the empty bar needs no warm-up');
  assert.deepEqual(l(7.5, 2), [[4, 8], [6, 4]]);
  assert.deepEqual(l(1, 3), [[1, 8]].slice(1), 'nothing as heavy as the working set');
  for (let kg = 1; kg <= 300; kg += 0.5) for (const n of [1, 2, 3]) { const w = l(kg, n); assert.ok(w.every(([k], i) => k > 0 && k < kg && (!i || k > w[i - 1][0])), `${kg} ${n}`); }
});

test('backup reminder counts only what cannot be imported again', () => {
  const W = (id, end, src) => ({ id, start: end - 10, end, ex: [], ...(src ? { src } : {}) }), old = { ...S };
  S.workouts = [W('a', 100), W('b', 200), W('c', 300, 'hevy')];
  S.saved = { at: 0, later: 0 }; assert.equal(unsaved(), 2);
  S.saved = { at: 150, later: 0 }; assert.equal(unsaved(), 1);
  Object.assign(S, old);
  const d = { app: 'paka', workouts: [] };
  assert.deepEqual(checkBackup({ ...d, exported: '2026-12-26T10:00:00.000Z' }).saved, { at: Date.UTC(2026, 11, 26, 10), later: 0 });
  assert.deepEqual(checkBackup(d).saved, { at: 0, later: 0 }); assert.deepEqual(checkBackup(d).goals, {}); assert.deepEqual(checkBackup(d).rests, {});
  assert.throws(() => checkBackup({ workouts: [] }));
});

test('double progression', () => {
  const l = (...r) => r.map((reps) => ({ kg: 50, reps }));
  assert.equal(advice(l(10, 10, 11), [6, 10]), 'up');
  assert.equal(advice(l(10, 9, 8), [6, 10]), 'reps');
  assert.equal(advice(l(5, 5, 4), [6, 10]), 'down');
  assert.equal(advice([{ kg: 20, reps: 5, warm: true }, ...l(10, 10), { kg: 30, reps: 4, t: 'd' }], [6, 10]), 'up', 'warm-ups and drop sets do not count');
  assert.equal(advice([], [6, 10]), '');
});

const contacts = (l) => l.slice(1).filter((o, i) => overlap(l[i].x, o.x)).length;
test('plan builder: splits from 2 to 3.5 times a week, the most frequent first', () => {
  const ids = (d) => offers(d).map((o) => `${o.id} ${Math.round(o.f * 10) / 10}`);
  assert.deepEqual(ids(2), ['full 2']); assert.deepEqual(ids(3), ['full 3']); assert.deepEqual(ids(3.5), ['full 3.5']);
  assert.deepEqual(ids(4), ['ap 2', 'ul 2']); assert.deepEqual(ids(6), ['ap 3', 'ul 3', 'ppl 2']);
  for (const d of DAYS) for (const o of offers(d)) {
    assert.ok(o.f >= 2 && o.f <= 3.5);
    assert.equal(calendar(d, o.id).filter(Boolean).length, d * 2, `${d} ${o.id}`);
  }
});

test('plan builder: every option exists and trains its fibres directly', () => {
  assert.equal(new Set(GROUPS.map((g) => g.id)).size, GROUPS.length);
  for (const g of GROUPS) for (const s of g.slots) for (const id of s.opts) { const x = getEx(id); assert.ok(!x.missing && x.p.includes(s.r), `${s.id}: ${id}`); }
  const covered = new Set(GROUPS.flatMap((g) => g.slots).flatMap((s) => { const x = getEx(s.opts[0]); return [...x.p, ...x.s]; }));
  for (const r of Object.keys(REGIONS)) if (EXERCISES.some((e) => e.p.includes(r))) assert.ok(covered.has(r), r + ' is not in the plan');
});

test('plan builder: workouts follow the choices', () => {
  for (const d of DAYS) for (const o of offers(d)) for (const len of [60, 90, 0]) {
    const c = tidy({ days: d, split: o.id, len, off: ['tib', 'glutes'] }), ws = build(c, getEx), tag = `${d} ${o.id} ${len}`;
    assert.equal(ws.length, SPLITS[o.id][1].length);
    for (const w of ws) {
      const pos = (id) => w.items.findIndex((x) => x.s.id === id);
      assert.ok(w.items.length && new Set(w.items.map((x) => x.id)).size === w.items.length, tag);
      assert.ok(![...w.items, ...w.left].some((x) => ['tib', 'glutes'].includes(x.g.id)), tag);
      if (pos('chest.1') >= 0) assert.ok(pos('chest.0') < pos('chest.1'), tag + ' chest press before incline');
      if (len) assert.ok(w.min <= len, `${tag} ${w.min}`); else assert.equal(w.left.length, 0, tag);
      const v = volume([{ start: 0, ex: w.items.map((x) => ({ id: x.id, sets: x.fx.map(() => ({})) })) }], 0, 1, getEx);
      Object.entries(v).forEach(([r, n]) => assert.ok(n <= 11, `${tag} ${w.key} ${r} ${n}`));
      if (['ap', 'ul', 'full'].includes(o.id) && w.items.length > 4) assert.equal(contacts(w.items), 0, `${tag} ${w.key} neighbours`);
    }
  }
});

test('plan builder: priority, hand made changes and history', () => {
  const base = { days: 6, split: 'ap' }, ant = (c, own) => build(tidy({ ...base, ...c }), getEx, 180, own)[0], ids = (w) => w.items.map((o) => o.s.id);
  assert.equal(ant({}).items[0].g.id, 'chest');
  // The split goes by where the muscle is, also for a plan saved while the arms had a switch.
  const [front, back] = build(tidy({ ...base, len: 0, arms: 'work' }), getEx).map((w) => new Set(w.items.map((o) => o.g.id)));
  assert.ok(front.has('biceps') && front.has('flexors') && !front.has('triceps') && back.has('triceps') && !back.has('biceps'));
  assert.equal(ant({ order: ['tib', ...ORDER.filter((x) => x !== 'tib')] }).items[0].g.id, 'tib');
  const n = ids(ant({})).length;
  assert.equal(ids(ant({ cut: ['ant:chest.0'] })).length, n - 1); assert.ok(!ids(ant({ cut: ['ant:chest.0'] })).includes('chest.0'));
  assert.equal(ids(ant({ add: ['ant:tib.0'] })).length, n + 1);
  assert.equal(ant({ pick: { 'chest.0': 'bench-press' } }).items[0].id, 'bench-press');
  assert.equal(ant({}, (id) => (id === 'chest-press' ? 'pec-deck' : id)).items[0].id, 'pec-deck');
  assert.equal(tidy({ days: 2, split: 'ap' }).split, 'full'); assert.equal(tidy({ order: ['gone', 'abs'] }).order.length, ORDER.length);
});

test('plan builder: effort follows the frequency', () => {
  assert.deepEqual(recommend(3), [[1, 2], [0, 0]]); assert.deepEqual(recommend(2.5), [[0, 0], [0, 0]]); assert.equal(recommend(2).length, 3);
  assert.deepEqual(effortFor('bench-press', recommend(3)), [[1, 2], [1, 1]]); assert.deepEqual(effortFor('leg-extension', recommend(3)), recommend(3));
  assert.deepEqual([0, 1, 2].map((i) => fxAt([[1, 2], [0, 0]], i, 3)), [[1, 2], [1, 2], [0, 0]]); assert.deepEqual(fxAt([[1, 2], [0, 0]], 0, 1), [0, 0]);
});

test('automatic goal is one rep more with the same weight', () => {
  const l = [{ kg: 60, reps: 10 }, { kg: 60, reps: 9 }, { kg: 70, reps: 6 }, { kg: 40, reps: 20, warm: true }];
  assert.deepEqual(autoGoal(l, 60), { goal: 11, best: 10, at: 60 }); assert.deepEqual(autoGoal(l, 65), { goal: 7, best: 6, at: 70 });
  assert.equal(autoGoal(l, 80), null); assert.equal(autoGoal([], 0), null); assert.equal(autoGoal([{ kg: null, reps: 12 }], 0).goal, 13);
  const d = { app: 'paka', workouts: [] };
  assert.equal(checkBackup(d).autoGoal, true); assert.equal(checkBackup({ ...d, autoGoal: false }).autoGoal, false); assert.deepEqual(checkBackup({ ...d, plan: { days: 4 } }).plan, { days: 4 });
});
test('effort of the left and right side', async () => {
  assert.equal(harder(3, 1), 1); assert.equal(harder(0, 2), 0); assert.equal(harder(undefined, 2), 2); assert.equal(harder(1, null), 1); assert.equal(harder(undefined, undefined), null);
  // The harder side is also in rir, so the estimate and older versions of the app read the set like any other.
  assert.equal(e1rm({ kg: 20, reps: 7, rl: 3, rr: 1, rir: 1 }), e1rm({ kg: 20, reps: 7, rir: 1 }));
  globalThis.document ??= { documentElement: { style: { setProperty() {} } }, addEventListener() {}, baseURI: 'http://x/' };
  const { effort } = await import('../js/ui.js');
  assert.equal(effort({ rir: 2 }), 'RIR 2'); assert.equal(effort({}), ''); assert.equal(effort({ rl: 3, rr: 0, rir: 0 }), 'RIR 3 left, 0 right'); assert.equal(effort({ rr: 1, rir: 1 }), 'RIR 1 right');
  S.effort = 'rpe';
  assert.equal(effort({ rl: 3, rr: 0.5, rir: 0.5 }), 'RPE 7 left, 9.5 right'); assert.equal(effort({ rir: 2 }), 'RPE 8');
  S.effort = 'rir';
  const d = { app: 'paka', workouts: [] };
  assert.deepEqual(checkBackup(d).sides, {}); assert.deepEqual(checkBackup({ ...d, sides: { 'db-row': true } }).sides, { 'db-row': true });
});
