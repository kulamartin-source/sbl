import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SRC, PEAKS, TURN, LAB, HEIGHT, NEAR, TOPICS, place, pull, hardest, match } from '../js/knowhow.js';
import { EXERCISES } from '../js/exercises.js';

const EX = Object.fromEntries(EXERCISES.map((x) => [x.id, x]));
const page = await readFile(new URL('../js/v-know.js', import.meta.url), 'utf8');

test('every exercise and source the know-how pages name exists', () => {
  const ids = [...page.matchAll(/(?:tiles|chips)\(\[([^\]]+)\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
  const planes = [...page.matchAll(/\]\], \[('[a-z-]+'(?:, '[a-z-]+')*)\]\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
  assert.ok(ids.length > 10 && planes.length === 9, `${ids.length} ${planes.length}`);
  for (const id of [...ids, ...planes, ...Object.entries(LAB).flatMap(([k, p]) => (k === 'pullover' ? [] : p.ex))]) assert.ok(EX[id], id);
  const src = [...page.matchAll(/\]\], \[('[A-Za-z]+'(?:, '[A-Za-z]+')*)\]\)/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
  assert.ok(src.length > 20, String(src.length));
  for (const s of src) assert.match(SRC[s]?.[1] ?? '', /^https:\/\//, s);
  for (const t of TOPICS) assert.ok(page.includes(`  ${t.id}: () =>`), t.id);
});

test('a cable is hardest at a right angle to the limb', () => {
  for (const [k, p] of Object.entries(LAB)) {
    for (const h of [HEIGHT[0], 60, 110, 160, HEIGHT[1]]) for (const d of p.dist) {
      const { at, v } = hardest(p, h, d), [x, y] = place(p, h, d, 0).pulley;
      assert.ok(v >= 0 && v <= 1 + 1e-9 && at >= p.range[0] && at <= p.range[1], `${k} ${h} ${d}`);
      // A pulley closer than the arm is long never makes a right angle.
      if (at > p.range[0] && at < p.range[1] && Math.hypot(x, y) > p.len) assert.ok(v > 0.99, `${k} ${h} ${d}: ${v}`);
    }
  }
  // A pulley on the floor next to the foot, arm out: the cable runs from the side, so the lateral raise peaks early.
  assert.ok(hardest(LAB.lateral, 10, 40).at < hardest(LAB.pulldown, 210, 80).at);
  assert.equal(pull(LAB.pulldown, 210, 40, 178), 0);
});

test('the button finds a pulley position, or the lab says why there is none', () => {
  for (const [k, p] of Object.entries(LAB)) for (const [g, best] of p.goals) {
    const m = match(p, best, p.h, p.d), gap = Math.abs(hardest(p, m.h, m.d).at - best);
    assert.ok(gap <= NEAR || p.no, `${k} ${g} ${gap}`);
    assert.ok(m.h >= HEIGHT[0] && m.h <= HEIGHT[1] && m.d >= p.dist[0] && m.d <= p.dist[1]);
  }
});

test('leverage tables stay in the measured range', () => {
  for (const { rows } of Object.values(PEAKS)) for (const [n, a, mm] of rows) assert.ok(a >= 0 && a <= 120 && mm > 5 && mm < 120, n);
  for (const [n, [first, second]] of TURN) assert.ok(first[1] > second[1], n);
});
