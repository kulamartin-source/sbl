// Routine builder: days and split, muscles by priority, exercises in order, saving as routines.
import { S, save, getEx } from './store.js';
import { esc, plural, uid, ICON } from './util.js';
import { acts, changes, R, go, toast, dialog, pickExercise, pills, jump, setBars, EFFORTS, fxPlan, fxSelect } from './ui.js';
import { GROUPS, SPLITS, NAMES, SHORT, DAYS, offers, freq, calendar, recommend, tidy, build, minutes } from './builder.js';
import { SOURCES } from './muscles.js';
import { volume } from './stats.js';
import { setsMap } from './body.js';
import { thumb } from './anim.js';

const G = Object.fromEntries(GROUPS.map((g) => [g.id, g]));
const plan = () => { S.plan = tidy(S.plan ?? {}); return S.plan; };
// Exercises imported from Hevy keep their own history. The plan offers them in place of the same library exercise.
function twins() {
  const n = {}, best = {};
  S.workouts.forEach((w) => w.ex.forEach((e) => { n[e.id] = (n[e.id] ?? 0) + 1; }));
  S.custom.forEach((x) => { if (x.base && n[x.id] > (n[best[x.base] ?? x.base] ?? 0)) best[x.base] = x.id; });
  return (id) => best[id] ?? id;
}
const make = (c) => build(c, getEx, S.rest, twins());
const put = () => { save('plan'); R.render(); };
const times = (f) => String(Math.round(f * 10) / 10);
const src = (k, t) => `<a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${t}</a>`;
const STEPS = [['', 'Days'], ['muscles', 'Muscles'], ['workouts', 'Workouts']];
const steps = (cur) => `<div class="seg three" role="navigation" aria-label="Steps">${STEPS.map(([k, n], i) => `<a href="#/build${k && '/' + k}"${k === cur ? ' aria-current="step"' : ''}>${i + 1}. ${n}</a>`).join('')}</div>`;
const head = (cur) => `<header class="top"><div><a class="back" href="#/">${ICON.back}Workout</a><h1>Build a plan</h1></div></header>${steps(cur)}`;

export const builder = (step) => (step === 'muscles' ? muscles() : step === 'workouts' ? workouts() : days());

/* ---------- 1. days and split ---------- */
function strip(d, split) {
  const c = calendar(d, split), same = c.slice(0, 7).every((x, i) => x === c[i + 7]);
  const row = (l) => l.map((x) => `<span class="${x ? 'on' : ''}">${x ? SHORT[x] : 'Rest'}</span>`).join('');
  return `<span class="strip" aria-hidden="true">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x) => `<i>${x}</i>`).join('')}${row(c.slice(0, 7))}${same ? '' : row(c.slice(7))}</span>`;
}
function days() {
  const c = plan(), l = offers(c.days);
  return `${head('')}
<section class="card"><h2>How many days a week can you train?</h2><div class="days">${pills('bDays', DAYS.map((d) => [String(d), String(d)]), String(c.days))}</div><p class="small">3.5 means every other day.${c.days === 7 ? ' Seven days leave no rest day, your joints and sleep have to keep up.' : ''}</p></section>
<section class="card"><h2>Pick a split</h2>${l.map((o, i) => `<button class="pick split" data-act="bSplit" data-a="${o.id}" aria-pressed="${o.id === c.split}"><span class="sphead"><span><b>${SPLITS[o.id][0]}</b><span>${i ? '' : 'Recommended. '}Each muscle ${times(o.f)} times a week. ${fxPlan(recommend(o.f)).replace(/^./, (x) => x.toUpperCase())}.</span></span><em>${times(o.f)}×</em></span>${strip(c.days, o.id)}</button>`).join('')}
${c.split === 'ap' ? `<h3>Arms</h3>${pills('bArms', [['front', 'Biceps front, triceps back'], ['work', 'Biceps with pulls, triceps with presses']], c.arms)}<p class="small">With the pulls and presses that tire them anyway, the arms get a full day of rest between workouts.</p>` : ''}</section>
<section class="card"><h2>Why more often</h2><p class="soft">Splits that train a muscle only once a week are left out. With the same number of sets a week, studies found little or no difference in growth between frequencies (${src('schoenfeld', 'Schoenfeld 2019')}, ${src('pelland', 'Pelland 2026')}). Training more often still helps to spread the sets: fewer of them at once, each one fresher.</p></section>
<a class="primary btn" href="#/build/muscles">Next: muscles</a>`;
}
acts.bDays = (b) => { const c = plan(), d = +b.dataset.a; if (c.days === d) return; Object.assign(c, { days: d, split: offers(d)[0].id, fx: null, cut: [], add: [] }); put(); };
acts.bSplit = (b) => { const c = plan(); if (c.split === b.dataset.a) return; Object.assign(c, { split: b.dataset.a, fx: null, cut: [], add: [] }); put(); };
acts.bArms = (b) => { plan().arms = b.dataset.a; put(); };

/* ---------- 2. muscles by priority ---------- */
function muscles() {
  const c = plan();
  return `${head('muscles')}
<p class="soft" style="padding:0 4px">Untick what you do not want to train. Drag the most important ones to the top, they come first in the workout and stay in when time is short.</p>
<div class="list order" role="list">${c.order.map((id, i) => { const g = G[id], on = !c.off.includes(id); return `<div role="listitem" data-id="${id}" class="${on ? '' : 'off'}"><label><input type="checkbox" data-chg="bOn" data-a="${id}"${on ? ' checked' : ''}><span><b>${g.name}</b>${g.sub ? `<span>${g.sub}</span>` : ''}</span></label><button data-act="bTop" data-a="${id}" aria-label="${g.name} to the top"${i ? '' : ' disabled'}>${ICON.top}</button><button class="grab" data-a="${id}" aria-label="Move ${g.name}, use the up and down arrow keys">${ICON.grab}</button></div>`; }).join('')}</div>
<button class="second" data-act="bReset">Back to the default order</button>
<a class="primary btn" href="#/build/workouts">Next: workouts</a>`;
}
changes.bOn = (i) => {
  const c = plan(), id = i.dataset.a;
  if (!i.checked && c.off.length >= c.order.length - 1) { i.checked = true; toast('Keep at least one muscle.'); return; }
  c.off = i.checked ? c.off.filter((x) => x !== id) : [...c.off, id];
  i.closest('[data-id]').classList.toggle('off', !i.checked);
  save('plan');
};
acts.bTop = (b) => { const c = plan(), id = b.dataset.a; c.order = [id, ...c.order.filter((x) => x !== id)]; put(); toast(G[id].name + ' is first now.'); };
acts.bReset = () => { Object.assign(plan(), { order: GROUPS.map((g) => g.id), off: [] }); put(); };
document.addEventListener('keydown', (e) => {
  const b = e.target.closest?.('.grab'), d = { ArrowUp: -1, ArrowDown: 1 }[e.key];
  if (!b || !d) return;
  e.preventDefault();
  const o = plan().order, i = o.indexOf(b.dataset.a), j = i + d;
  if (j < 0 || j >= o.length) return;
  [o[i], o[j]] = [o[j], o[i]];
  put();
  document.querySelector(`.grab[data-a="${b.dataset.a}"]`).focus();
});
// Dragging: the neighbours jump over the dragged row, so it never leaves the page and keeps the finger.
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest?.('.grab');
  if (!b || e.button) return;
  e.preventDefault();
  const row = b.closest('[data-id]'), list = row.parentElement, grip = e.clientY - row.getBoundingClientRect().top;
  let y = e.clientY, raf = 0;
  b.setPointerCapture(e.pointerId);
  row.classList.add('drag');
  const place = () => {
    row.style.transform = '';
    for (let go = true; go;) {
      go = false;
      const top = row.getBoundingClientRect().top, d = y - grip - top, up = row.previousElementSibling, down = row.nextElementSibling;
      if (up && d < -up.offsetHeight / 2) { row.after(up); go = true; } else if (down && d > down.offsetHeight / 2) { row.before(down); go = true; }
    }
    const box = list.getBoundingClientRect(), r = row.getBoundingClientRect();
    row.style.transform = `translateY(${Math.min(box.bottom - r.bottom, Math.max(box.top - r.top, y - grip - r.top))}px)`;
  };
  const step = () => {
    if (y < 130) scrollBy(0, (y - 130) / 8); else if (y > innerHeight - 150) scrollBy(0, (y - innerHeight + 150) / 8);
    place();
    raf = requestAnimationFrame(step);
  };
  const move = (m) => { y = m.clientY; };
  const end = () => {
    cancelAnimationFrame(raf);
    if (row.isConnected) place();
    b.removeEventListener('pointermove', move);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => b.removeEventListener(k, end));
    row.classList.remove('drag'); row.style.transform = '';
    if (!row.isConnected) return;
    plan().order = [...list.children].map((x) => x.dataset.id);
    put();
  };
  b.addEventListener('pointermove', move);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => b.addEventListener(k, end));
  raf = requestAnimationFrame(step);
});

/* ---------- 3. workouts ---------- */
const LENGTHS = [[60, '60 min'], [75, '75 min'], [90, '90 min'], [120, '2 h'], [0, 'No limit']];
function option(id, slot, o) {
  const x = getEx(id), on = o.id === id;
  return `<button class="opt" data-act="bPick" data-a="${slot}" data-b="${esc(id)}" aria-pressed="${on}">${thumb(x)}<span>${esc(x.name)}</span>${o.opts[0] === id ? '<em>Recommended</em>' : ''}</button>`;
}
function card(w, o, i, fx) {
  const own = !o.opts.includes(o.id), held = o.fx.some((s, k) => s[0] !== fx[k][0]), key = `${w.key}:${o.s.id}`;
  return `<section class="card slot"><div class="exhead" style="padding:0"><div><h3>${i + 1}. ${o.g.name}</h3><p class="small">${o.s.act}</p></div><button class="second" data-act="bOther" data-a="${o.s.id}">Other</button><button class="second danger" data-act="bCut" data-a="${key}" aria-label="Remove ${o.g.name}, ${o.s.act}">Remove</button></div>
<div class="opts" role="group" aria-label="${o.g.name}, ${o.s.act}">${[...(own ? [o.id] : []), ...o.opts].map((id) => option(id, o.s.id, o)).join('')}</div>${held ? `<p class="small">Here ${fxPlan(o.fx)}. One rep stays in reserve, a failed one would not be safe.</p>` : ''}</section>`;
}
const WHY = { time: 'no time left', cut: 'removed', used: 'already in the workout' };
function leftList(w) {
  if (!w.left.length) return '';
  return `<div class="card"><h3>Not in ${w.name}</h3>${w.left.map((o) => `<div class="leftrow"><span><b>${o.g.name}</b> ${o.s.act.replace(/^./, (x) => x.toLowerCase())}, ${WHY[o.why]}</span>${o.why === 'used' ? '' : `<button class="second" data-act="bAdd" data-a="${w.key}:${o.s.id}" aria-label="Add ${o.g.name}, ${o.s.act}">Add</button>`}</div>`).join('')}</div>`;
}
const why = (f) => (f >= 3
  ? `Each muscle comes back after about two days. Failure slows recovery for one to two days (${src('moran', 'Morán-Navarro 2017')}, ${src('refalo', 'Refalo 2023')}), so only the last set goes there.`
  : `Each muscle has about ${f > 2 ? 'two or three' : 'three or four'} days to recover. Failure needs one to two (${src('moran', 'Morán-Navarro 2017')}, ${src('refalo', 'Refalo 2023')}), so every set can go there.`);
function workouts() {
  const c = plan(), f = freq(c.days, c.split), std = recommend(f), fx = c.fx ?? std, ws = make(c), week = {};
  ws.forEach((w) => { const v = volume([{ start: 0, ex: w.items.map((o) => ({ id: o.id, sets: o.fx.map(() => ({})) })) }], 0, 1, getEx); Object.keys(v).forEach((r) => { week[r] = (week[r] ?? 0) + v[r] * w.f; }); });
  Object.keys(week).forEach((r) => { week[r] = Math.round(week[r] * 2) / 2; });
  const n = ws.length;
  return `${head('workouts')}${jump([['b-sets', 'Sets'], ...ws.map((w) => ['b-' + w.key, w.name]), ['b-week', 'Week']])}
<section class="card" id="b-sets" data-spy tabindex="-1"><h2>${SPLITS[c.split][0]}, each muscle ${times(f)}× a week</h2><h3>Sets of each exercise</h3>${fx.map((s, i) => `<div class="setfx"><span>Set ${i + 1}</span>${fxSelect(s, `data-chg="bFx" data-a="${i}"`, 'Effort of set ' + (i + 1))}</div>`).join('')}
<div class="row"><button class="second" data-act="bSets" data-a="-1"${fx.length > 1 ? '' : ' disabled'}>Remove set</button><button class="second" data-act="bSets" data-a="1"${fx.length < 5 ? '' : ' disabled'}>Add set</button></div>${c.fx ? `<button class="second" data-act="bStd">Back to recommended: ${fxPlan(std)}</button>` : ''}
<p class="soft">${why(f)} Muscles grow a little more the closer you get to failure (${src('robinson', 'Robinson 2024')}), yet stopping one or two reps short gave the same growth over eight weeks (${src('refaloGrow', 'Refalo 2024')}). The exact numbers of sets are my estimate from these studies, no study tested this plan.</p>
<h3>Longest workout</h3>${pills('bLen', LENGTHS.map(([k, t]) => [String(k), t]), String(c.len))}<p class="small">Counted with ${Math.round(minutes(fx.length, S.rest))} minutes for an exercise, from your rest of ${S.rest} seconds. What does not fit is listed under each workout.</p></section>
${ws.map((w) => `<div class="stack day" id="b-${w.key}" data-spy tabindex="-1"><div class="ghead2"><h2>${w.name}</h2><p class="small">${plural(w.items.length, 'exercise')}, ${plural(w.items.reduce((t, o) => t + o.fx.length, 0), 'set')}, about ${w.min} min</p></div>${w.items.map((o, i) => card(w, o, i, fx)).join('') || '<p class="empty">None of your muscles belong to this day.</p>'}${leftList(w)}</div>`).join('')}
<section class="card" id="b-week" data-spy tabindex="-1"><h2>Sets a week</h2>${setsMap(week, [5, 10])}${setBars(week)}<p class="small">A set where the muscle only helps counts as half. In one workout more than about 11 sets of a muscle brought no measurable extra growth (${src('remmert', 'Remmert 2026')}).</p></section>
<button class="primary" data-act="bSave">Save ${n === 1 ? 'the routine' : plural(n, 'routine')}</button>`;
}
const setFx = (fx) => { plan().fx = fx; put(); };
const curFx = () => { const c = plan(); return [...(c.fx ?? recommend(freq(c.days, c.split)))]; };
changes.bFx = (s) => { const l = curFx(); l[+s.dataset.a] = EFFORTS[+s.value]; setFx(l); };
// A new set goes in front with the effort of the first one, the last set stays the hardest.
acts.bSets = (b) => { const l = curFx(); if (+b.dataset.a > 0) l.unshift(l[0]); else l.shift(); setFx(l); };
acts.bStd = () => setFx(null);
acts.bLen = (b) => { const c = plan(); c.len = +b.dataset.a; c.add = []; put(); };
acts.bPick = (b) => { plan().pick[b.dataset.a] = b.dataset.b; put(); };
acts.bOther = async (b) => {
  const id = await pickExercise('Pick an exercise');
  if (!id) return;
  const c = plan(), used = make(c).some((w) => w.items.some((o) => o.id === id && o.s.id !== b.dataset.a) && w.items.some((o) => o.s.id === b.dataset.a));
  if (used) { toast('This exercise is already in the workout.'); return; }
  c.pick[b.dataset.a] = id; put();
};
acts.bCut = (b) => {
  const c = plan(), k = b.dataset.a, { cut, add } = c;
  if (add.includes(k)) c.add = add.filter((x) => x !== k); else c.cut = [...cut, k];
  put();
  toast('Removed from the workout.', ['Undo', () => { Object.assign(plan(), { cut, add }); put(); }]);
};
acts.bAdd = (b) => { const c = plan(), k = b.dataset.a; if (c.cut.includes(k)) c.cut = c.cut.filter((x) => x !== k); else c.add = [...c.add, k]; put(); };
acts.bSave = async () => {
  const c = plan(), ws = make(c).filter((w) => w.items.length), old = (k) => S.routines.find((r) => r.id === c.saved?.[k]), again = ws.filter((w) => old(w.key));
  if (!ws.length) { toast('There is no exercise in the plan.'); return; }
  let over = false;
  if (again.length) {
    const { closed } = dialog(`<div class="stack"><h2>You already saved this plan</h2><p class="soft">Overwriting changes the exercises and sets in ${again.map((w) => esc(old(w.key).name)).join(', ')}. Finished workouts stay as they are.</p><button class="primary" data-act="closeDialog" data-a="over">Overwrite</button><button class="second" data-act="closeDialog" data-a="new">Save as new routines</button><button class="second" data-act="closeDialog">Cancel</button></div>`, { label: 'Save the plan' });
    const r = await closed;
    if (!r) return;
    over = r === 'over';
  }
  const names = new Set(S.routines.map((r) => r.name)), fresh = [], ids = {};
  for (const w of ws) {
    const ex = w.items.map((o) => ({ id: o.id, sets: o.fx.length, warm: 0, fx: o.fx })), r = over && old(w.key);
    if (r) { r.ex = ex; ids[w.key] = r.id; continue; }
    let name = NAMES[w.key];
    for (let i = 2; names.has(name); i++) name = `${NAMES[w.key]} ${i}`;
    names.add(name);
    ids[w.key] = 'r-' + uid();
    fresh.push({ id: ids[w.key], name, ex });
  }
  S.routines = [...fresh, ...S.routines];
  c.saved = { ...(over ? c.saved : {}), ...ids };
  await save('routines', 'plan');
  go('#/');
  toast(`${plural(ws.length, 'routine')} saved.`);
};
