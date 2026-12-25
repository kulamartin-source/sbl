import test from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, norm } from '../js/exercises.js';
import { MUSCLES, REGIONS, SOURCES, elbowVerdict, muscleOf } from '../js/muscles.js';
import { CURLS, ELBOW, index, share, arm, resistance } from '../js/levers.js';
import { DRAW } from '../js/draw.js';
import { parseCSV, parseDate, parseHevy, plan, routinesFrom, guess, rebase } from '../js/hevy.js';
import { e1rm, volume, weekStart, addWeeks } from '../js/stats.js';
import { trend } from '../js/charts.js';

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
