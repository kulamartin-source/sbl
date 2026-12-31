// Workout: overview, workout in progress, routines, history.
import { S, save, putWorkouts, delWorkout, getEx, last, unsaved } from './store.js';
import { esc, num, num1, parseNum, plural, sets as nSets, day, date, clock, duration, uid, ICON, setText, plain as str } from './util.js';
import { acts, inputs, changes, R, go, ask, toast, dialog, pickExercise, targets, gripLine, chevron, effort, setName, setBars, pills, head, gear, info, pic, EFFORTS, fxHint, fxPlan, fxSelect } from './ui.js';
import { best, plates, tonnage, allSets, volume, advice, warmups, autoGoal, harder } from './stats.js';
import { fxAt } from './builder.js';
import { MUSCLES, REGIONS } from './muscles.js';
import { setsMap } from './body.js';
import { toRoutine } from './hevy.js';
import { thumb } from './anim.js';

let editMode = false, audio = null, lock = null;
const blank = (warm) => ({ kg: '', reps: '', rir: '', rl: '', rr: '', sec: '', ...(warm ? { warm: true } : {}) });

/* ---------- home ---------- */
const routineOf = (w) => S.routines.find((x) => x.id === w.rid) ?? S.routines.find((x) => x.name === w.name);
const lastRun = (r) => S.workouts.find((w) => w.rid === r.id || w.name === r.name);
const wline = (w) => `<a href="#/t/${esc(w.id)}"><span><b>${esc(w.name)}</b><span>${day(w.start)}, ${nSets(w.ex.reduce((a, e) => a + e.sets.length, 0))}, ${duration(w.end - w.start)}</span></span>${chevron}</a>`;

export function home() {
  if (S.active) return workout();
  const r = S.routines;
  // An app on the iPhone Home Screen has its own storage, data from Safari will not be in it.
  const install = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  return `${head('Workout', { side: gear })}
${install ? '<section class="card"><h2>Add SBL to your Home Screen first</h2><p class="soft">In Safari tap Share, then Add to Home Screen, and open it from there from now on. Workouts logged here in Safari would not carry over.</p></section>' : ''}
${S.workouts.length ? '' : `<section class="card"><h2>Bring your history from Hevy</h2><p class="soft">In Hevy open Profile, Settings, Export &amp; Import Data and tap Export Workouts. Save the file to your phone and choose it here.</p>${importButton('primary')}<p class="small">SBL also builds routines from it and fills in your last weights.</p></section>`}
${unsaved() >= 8 && Date.now() > S.saved.later ? `<section class="card"><h2>Save a backup</h2><p class="soft">${plural(unsaved(), 'workout')} ${S.saved.at ? 'since the last one ' + day(S.saved.at) : 'and no backup yet'}. Everything is only on this phone, a file in Files or iCloud Drive keeps it safe.</p><div class="row"><button class="second" data-act="backupLater">In two weeks</button><button class="primary" data-act="export">Save backup</button></div></section>` : ''}${r.map((x) => { const l = lastRun(x); return `<section class="card rout"><div class="exhead"><div><h2>${esc(x.name)}</h2><p class="small">${l ? 'Last done ' + day(l.start) : 'Not done yet'}</p></div><a class="cap" href="#/r/${esc(x.id)}" aria-label="Edit ${esc(x.name)}">Edit</a><button class="go soft-hot" data-act="startRoutine" data-a="${esc(x.id)}" aria-label="Start ${esc(x.name)}">${ICON.start}Start</button></div>${x.ex.length ? `<div class="thumbs" aria-hidden="true">${x.ex.slice(0, x.ex.length > 5 ? 4 : 5).map((e) => thumb(getEx(e.id))).join('')}${x.ex.length > 5 ? `<span>+${x.ex.length - 4}</span>` : ''}</div>` : ''}<p class="soft">${x.ex.map((e) => esc(getEx(e.id).name)).join(', ') || 'No exercises yet'}</p></section>`; }).join('')}
<a class="card cta" href="#/build"><span><b>${S.plan?.saved ? 'Change your plan' : 'Build a plan'}</b><span>Pick your days and muscles, get finished routines</span></span>${chevron}</a>
<div class="row"><button class="second" data-act="startEmpty">Empty workout</button><button class="second" data-act="newRoutine">New routine</button></div>
${S.workouts.length ? `<h2 class="sec">Recent workouts</h2><div class="list">${S.workouts.slice(0, 5).map(wline).join('')}</div>${S.workouts.length > 5 ? `<a class="more" href="#/history">Full history, ${plural(S.workouts.length, 'workout')} ${chevron}</a>` : ''}` : ''}`;
}
export const importButton = (cls = 'second') => `<label class="${cls} wide file">Choose Hevy file<input class="sr" type="file" accept=".csv,text/csv,text/comma-separated-values,text/plain" data-chg="hevyFile"></label>`;

export function historyList() {
  let m = '';
  return `${head('History', { back: '#/' })}${S.workouts.map((w) => {
    const k = date(w.start, { month: 'long', year: 'numeric' }), h = k !== m ? `${m ? '</div>' : ''}<div class="ghead">${k}</div><div class="list">` : '';
    m = k;
    return h + wline(w);
  }).join('')}${m ? '</div>' : '<p class="empty">Nothing here yet.</p>'}`;
}

/* ---------- start ---------- */
function begin(a) { S.active = { id: 'w-' + uid(), name: 'Workout', start: Date.now(), ex: [], ...a }; editMode = false; save('active'); navigator.storage?.persist?.(); go('#/'); }
const free = async () => {
  if (!S.active) return true;
  toast('Finish the workout in progress first.', ['Open', () => go('#/')]);
  return false;
};
const fill = (e) => ({ id: e.id, ...(e.ss ? { ss: true } : {}), ...(e.fx ? { fx: e.fx } : {}), ...(S.sides[e.id] ? { lr: true } : {}), sets: [...Array(e.warm || 0).fill(1), ...Array(e.sets || 1).fill(0)].map(blank) });
const sided = (s) => (s.rl ?? '') !== '' || (s.rr ?? '') !== '';
acts.startEmpty = async () => { if (await free()) begin({ name: date(Date.now(), { weekday: 'long' }) + ' workout' }); };
acts.startRoutine = async (b) => { const r = S.routines.find((x) => x.id === b.dataset.a); if (r && await free()) begin({ name: r.name, rid: r.id, ex: r.ex.map(fill) }); };
acts.repeat = async (b) => { const w = S.workouts.find((x) => x.id === b.dataset.a); if (w && await free()) begin({ name: w.name, rid: w.rid, ex: toRoutine(w).ex.map(fill) }); };
acts.editWorkout = async (b) => {
  const w = S.workouts.find((x) => x.id === b.dataset.a);
  if (!w || !(await free())) return;
  begin({ ...w, edit: true, ex: w.ex.map((e) => ({ ...e, ...(e.sets.some(sided) ? { lr: true } : {}), sets: e.sets.map((s) => ({ ...s, kg: str(s.kg), reps: str(s.reps), rir: str(s.rir), rl: str(s.rl), rr: str(s.rr), sec: str(s.sec), done: true })) })) });
};
export async function addToWorkout(id) {
  const l = last(id), n = l ? l.sets.filter((s) => !s.warm).length || 3 : 3;
  if (!S.active) { await begin({ ex: [fill({ id, sets: n })] }); return; }
  S.active.ex.push(fill({ id, sets: n }));
  save('active');
  go('#/');
  toast(getEx(id).name + ' added to the workout.');
}

/* ---------- workout in progress ---------- */
const prevOf = (e) => last(e.id, S.active.id)?.sets ?? [];
function ghost(e, i, prev) {
  const s = e.sets[i], k = e.sets.slice(0, i).filter((x) => !!x.warm === !!s.warm).length, p = prev.filter((x) => !!x.warm === !!s.warm)[k];
  if (p) return { p, kg: str(p.kg), reps: str(p.reps), sec: str(p.sec) };
  const up = e.sets.slice(0, i).reverse().find((x) => !!x.warm === !!s.warm && x.done);
  return up ? { kg: up.kg, reps: up.reps, sec: up.sec } : { kg: '', reps: '', sec: '' };
}
const counts = () => { const all = S.active.ex.flatMap((e) => e.sets); return [all.filter((s) => s.done).length, all.length]; };
const doneText = () => {
  const [d, n] = counts(), a = S.active, kg = a.ex.flatMap((e) => e.sets).filter((s) => s.done && !s.warm).reduce((t, s) => t + (parseNum(s.kg) || 0) * (parseNum(s.reps) || 0), 0);
  return n ? `${a.edit ? '' : duration(Date.now() - a.start) + ', '}${kg ? num(Math.round(kg)) + ' kg, ' : ''}${d} of ${plural(n, 'set')} done` : 'Add the first exercise';
};
const restOf = (id) => S.rests[id] ?? S.rest;
const SAY = { up: 'Every set got to the top last time, add a little weight.', down: 'The first set was below it last time, take a little weight off.', reps: 'Keep the weight, try to add a rep.' };
const goalOf = (id) => S.goals[id] ?? (S.autoGoal ? 'auto' : 'off');
const goalText = (id) => { const g = goalOf(id); return g === 'auto' ? 'Automatic rep goal' : g === 'off' ? 'Set a rep goal' : `Goal ${g[0]} to ${g[1]} reps`; };
const pastSets = (id) => S.workouts.filter((w) => w.id !== S.active?.id).flatMap((w) => w.ex.filter((x) => x.id === id).flatMap((x) => x.sets));
// The automatic goal follows the weight of the next set.
function autoLine(e, prev) {
  const open = e.sets.findIndex((s) => !s.warm && !s.done), i = open < 0 ? e.sets.findLastIndex((s) => !s.warm) : open;
  if (i < 0) return ['Automatic rep goal', ''];
  const kg = parseNum(e.sets[i].kg) ?? parseNum(ghost(e, i, prev).kg) ?? 0, past = pastSets(e.id), g = autoGoal(past, kg);
  if (!g) return ['Automatic rep goal', past.length && kg ? `First time with ${num(kg)} kg.` : 'Starts after the first workout with it.'];
  const hit = e.sets.some((s) => s.done && !s.warm && (parseNum(s.reps) || 0) >= g.goal && (parseNum(s.kg) || 0) >= kg);
  return [`Goal ${plural(g.goal, 'rep')}${kg ? ` with ${num(kg)} kg` : ''}`, hit ? 'Reached.' : g.at > kg ? `You did ${num(g.best)} with ${num(g.at)} kg.` : `Your best is ${num(g.best)}.`];
}
const goalLine = (ei) => {
  const e = S.active.ex[ei], x = getEx(e.id), prev = prevOf(e), g = goalOf(e.id), a = Array.isArray(g) && advice(prev, g), [t, more] = g === 'auto' ? autoLine(e, prev) : [goalText(e.id), a ? SAY[a] : ''];
  return `<p class="goal" id="goal-${ei}"><button class="link" data-act="goal" data-id="${esc(e.id)}">${t}</button>${cold(e, x, prev) ? `<button class="link" data-act="warmUp" data-a="${ei}">Add warm-up</button>` : ''}${more ? `<span>${more}</span>` : ''}</p>`;
};

// Machines and bars loaded with plates.
const LOADED = /barbell|smith|ez bar|trap bar|t bar|landmine|plate loaded|leg press|belt squat/i;
const EFFORT = new Set(['rir', 'rl', 'rr']);
const flip = (v) => { const n = parseNum(v); return n === null ? v : str(Math.max(0, 10 - n)); };
// Exercises done in turns. ss on an exercise links it with the next one.
function groupOf(i) {
  const l = S.active.ex;
  let a = i, b = i;
  while (a > 0 && l[a - 1].ss) a--;
  while (b < l.length - 1 && l[b].ss) b++;
  return Array.from({ length: b - a + 1 }, (_, k) => a + k);
}
// Nothing done yet, no warm-up in the plan and the exercise uses weight.
const cold = (e, x, prev) => !S.active.edit && !e.sets.some((s) => s.warm || s.done) && (!/body weight/i.test(x.eq) || prev.some((s) => s.kg));
function exCard(e, ei) {
  const x = getEx(e.id), prev = prevOf(e), time = x.kind === 'time', note = S.notes[e.id];
  let no = 0;
  const working = e.sets.filter((s) => !s.warm), hint = (i) => (e.fx && !e.sets[i].warm ? fxHint(fxAt(e.fx, working.indexOf(e.sets[i]), working.length)) : '');
  const rpe = S.effort === 'rpe', g = groupOf(ei), part = g.length > 1 ? g.indexOf(ei) + 1 : 0;
  // One field for the effort, or one for each side.
  const unit = rpe ? 'RPE' : 'RIR', says = rpe ? 'Effort, RPE' : 'Reps in reserve', rates = e.lr ? [['rl', unit + ' L', says + ', left side'], ['rr', unit + ' R', says + ', right side']] : [['rir', unit, says]];
  const f = (i, k, label, ph) => `<input class="${e.sets[i].done ? 'done' : ''}" inputmode="${k === 'reps' || k === 'sec' ? 'numeric' : 'decimal'}" autocomplete="off" data-inp="set" data-a="${ei}" data-b="${i}" data-k="${k}" value="${esc(rpe && EFFORT.has(k) ? flip(e.sets[i][k]) : e.sets[i][k])}" placeholder="${esc(ph)}" aria-label="${label}, row ${i + 1}">`;
  return `<section class="card ex${part ? ' ss' : ''}" id="ex-${ei}">${part ? `<p class="sslab">Superset, ${part} of ${g.length}</p>` : ''}<div class="exhead">${pic(x)}<div><h2>${esc(x.name)}</h2><p class="small">${esc(targets(x))} ${gripLine(x)}</p></div>${info(x)}</div>
${note ? `<p class="mynote">${esc(note)}</p>` : ''}${e.fx && working.length ? `<p class="fx">Plan: ${fxPlan(working.map((s, i) => fxAt(e.fx, i, working.length)))}</p>` : ''}${time ? '' : goalLine(ei)}
${editMode ? `<div class="tools"><button data-act="exUp" data-a="${ei}" aria-label="Move up"${ei ? '' : ' disabled'}>${ICON.up}</button><button data-act="exDown" data-a="${ei}" aria-label="Move down"${ei < S.active.ex.length - 1 ? '' : ' disabled'}>${ICON.down}</button><button data-act="exSwap" data-a="${ei}">Replace</button><button class="danger" data-act="exDel" data-a="${ei}">Remove</button></div>${ei < S.active.ex.length - 1 ? `<div class="tools"><button data-act="exLink" data-a="${ei}" aria-pressed="${!!e.ss}">${e.ss ? 'Split superset with the next one' : 'Superset with the next one'}</button></div>` : ''}` : ''}
<div class="log${e.lr ? ' lr' : ''}"><span class="h"><span class="sr">Set</span></span><span class="h l">Previous</span><span class="h">kg</span><span class="h">${time ? 's' : 'Reps'}</span>${rates.map(([, n]) => `<span class="h">${n}</span>`).join('')}<span class="h"><span class="sr">Done</span></span>
${e.sets.map((s, i) => { const g = ghost(e, i, prev); if (!s.warm) no++; return `<button class="no${s.warm || s.t ? ' warm' : ''}" data-act="setKind" data-a="${ei}" data-b="${i}" aria-label="${setName(s, no)}, change type">${s.warm ? 'W' : s.t ? s.t.toUpperCase() : no}</button><span class="prev">${g.p ? setText(g.p) : '–'}</span>${f(i, 'kg', 'Weight in kg', g.kg)}${time ? f(i, 'sec', 'Time in seconds', g.sec) : f(i, 'reps', 'Reps', g.reps)}${rates.map(([k, , label]) => f(i, k, label, hint(i))).join('')}<button class="tick" data-act="tick" data-a="${ei}" data-b="${i}" aria-pressed="${!!s.done}" aria-label="Set done">${ICON.check}</button>`; }).join('')}</div>
<div class="row setrow"><button data-act="setAdd" data-a="${ei}">Add set</button><button data-act="setDel" data-a="${ei}" aria-label="Remove the last set"${e.sets.length > 1 ? '' : ' disabled'}>Remove</button>${LOADED.test(x.eq) ? `<button data-act="plates" data-a="${ei}">Plates</button>` : ''}<button data-act="sides" data-a="${ei}" aria-pressed="${!!e.lr}" aria-label="${unit} for the left and right side">${unit} L/R</button><button data-act="restEx" data-a="${ei}" aria-label="Rest after a set ${clock(restOf(e.id))}, change">Rest ${clock(restOf(e.id))}</button></div></section>`;
}
function workout() {
  const a = S.active, [d, n] = counts();
  return `<header class="top sticky"><div><label><span class="sr">Workout name</span><input class="wname" data-inp="wname" value="${esc(a.name)}" autocomplete="off"></label><p class="sub" id="doneText">${doneText()}</p></div><button class="primary" data-act="finish">${a.edit ? 'Save' : 'Finish'}</button><i class="prog" style="--p:${n ? d / n : 0}"></i></header>
${a.ex.map(exCard).join('')}
<button class="${a.ex.length ? 'second' : 'primary'}" data-act="exAdd">Add exercise</button>
${a.ex.length ? `<button class="second" data-act="editMode" aria-pressed="${editMode}">${editMode ? 'Done editing' : 'Reorder or replace exercises'}</button><p class="small" style="padding:0 4px">Tap a set number to mark a warm-up, a drop set or a set to failure. Empty weight and reps are filled from last time when you tick the set, ${S.effort.toUpperCase()} stays empty. ${S.effort.toUpperCase()} L/R rates each side on its own.</p>` : ''}
${a.ex.length ? `<label class="card" style="gap:4px;font-weight:600">Workout note<textarea rows="2" data-inp="wnote" maxlength="1000" placeholder="How it went, what to change">${esc(a.note ?? '')}</textarea></label>` : ''}
<button class="danger" data-act="discard">${a.edit ? 'Discard changes' : 'Discard workout'}</button>`;
}
const upd = () => { const l = S.active.ex.at(-1); if (l) delete l.ss; save('active'); R.render(); };
inputs.wnote = (i) => { S.active.note = i.value; save('active'); };
inputs.wname = (i) => { S.active.name = i.value; save('active'); };
inputs.set = (i) => { const s = S.active.ex[+i.dataset.a].sets[+i.dataset.b], k = i.dataset.k; s[k] = EFFORT.has(k) && S.effort === 'rpe' ? flip(i.value) : i.value; if (k === 'rir') s.rl = s.rr = ''; i.classList.remove('bad'); save('active'); const g = k === 'kg' && document.getElementById('goal-' + i.dataset.a); if (g) g.outerHTML = goalLine(+i.dataset.a); };
const KINDS = [['', 'Working set', 'Counts in volume and records'], ['w', 'Warm-up', 'Does not count anywhere'], ['d', 'Drop set', 'Lighter, right after the set before'], ['f', 'To failure', 'No rep left, counts like a working set']];
acts.setKind = async (b) => {
  const e = S.active.ex[+b.dataset.a], i = +b.dataset.b, s = e.sets[i], cur = s.warm ? 'w' : s.t ?? '';
  const { closed } = dialog(`<div class="stack"><h2>Set type</h2>${KINDS.map(([k, n, t]) => `<button class="pick" data-act="closeDialog" data-a="k${k}" aria-pressed="${k === cur}"><span><b>${n}</b><span>${t}</span></span><em>${k ? k.toUpperCase() : ''}</em></button>`).join('')}<div class="row"><button class="second danger" data-act="closeDialog" data-a="del"${e.sets.length > 1 ? '' : ' disabled'}>Remove this set</button><button class="second" data-act="closeDialog">Cancel</button></div></div>`, { label: 'Set type' });
  const r = await closed;
  if (r === 'del') { if (s.done && !(await ask('Remove a finished set?', 'It is already ticked.', 'Remove set', true))) return; e.sets.splice(i, 1); upd(); return; }
  if (r[0] !== 'k') return;
  delete s.warm; delete s.t;
  if (r === 'kw') s.warm = true; else if (r[1]) s.t = r[1];
  if (r === 'kf' && !(e.lr ? sided(s) : s.rir)) { s.rir = '0'; if (e.lr) s.rl = s.rr = '0'; }
  upd();
};
// Effort of the left and right side. Remembered for the exercise, except while an old workout is being edited.
// Switched on, both sides start from the shared number. Switched off, the harder one stays and the sides wait in the set in case it was a slip.
function rateSides(e, on) {
  if (on) e.lr = true; else delete e.lr;
  for (const s of e.sets) if (!on) s.rir = str(harder(parseNum(s.rl), parseNum(s.rr))); else if (!sided(s)) s.rl = s.rr = s.rir;
}
acts.sides = (b) => {
  const e = S.active.ex[+b.dataset.a];
  rateSides(e, !e.lr);
  if (!S.active.edit) { if (e.lr) S.sides[e.id] = true; else delete S.sides[e.id]; save('sides'); }
  upd();
};
acts.exLink = (b) => { const e = S.active.ex[+b.dataset.a]; if (e.ss) delete e.ss; else e.ss = true; upd(); };

/* ---------- plates ---------- */
const BARS = [[20, 'Barbell, 20 kg'], [15, 'Barbell, 15 kg'], [10, 'EZ bar, 10 kg'], [25, 'Trap bar, 25 kg'], [0, 'Plates only'], [-1, 'T bar, one end']];
function plateView(kg, bar) {
  const one = bar < 0, p2 = one ? plates(kg * 2, 0) : plates(kg, bar), side = p2.side, rest = one ? p2.rest / 2 : p2.rest, W = { 25: 78, 20: 78, 15: 66, 10: 54, 5: 42, 2.5: 34, 1.25: 28 };
  let x = 26;
  const draw = side.map((p) => { const w = p >= 10 ? 15 : 11, r = `<rect x="${x}" y="${50 - W[p] / 2}" width="${w}" height="${W[p]}" rx="3" fill="var(--mute)"/>`; x += w + 2; return r; }).join('');
  const names = [...new Set(side)].map((p) => { const n = side.filter((q) => q === p).length; return (n > 1 ? n + ' × ' : '') + num(p); }).join(' + ');
  return `<svg viewBox="0 0 ${Math.max(200, x + 30)} 100" aria-hidden="true" style="width:100%;height:100px"><path d="M4 50H${x + 22}" stroke="var(--bone)" stroke-width="6" stroke-linecap="round"/><path d="M22 40V60" stroke="var(--bone)" stroke-width="5" stroke-linecap="round"/>${draw}</svg><p><strong class="big">${rest < 0 ? 'Lighter than the bar' : names || 'Empty bar'}</strong>${side.length ? ' <span class="soft">kg ' + (one ? 'on the one end' : 'on each side') + '</span>' : ''}</p>${rest > 0 ? `<p class="soft">${num(rest)} kg cannot be loaded, the closest is ${num(kg - rest)} kg.</p>` : ''}`;
}
const barOf = (id, eq) => S.bars[id] ?? (/t bar|landmine/i.test(eq) ? -1 : /barbell|smith/i.test(eq) ? 20 : /ez bar/i.test(eq) ? 10 : /trap bar/i.test(eq) ? 25 : 0);
let pl = null;
acts.plates = async (b) => {
  const ei = +b.dataset.a, e = S.active.ex[ei], x = getEx(e.id), i = Math.max(0, e.sets.findIndex((s) => !s.done)), g = ghost(e, i, prevOf(e)), kg = parseNum(e.sets[i].kg) || parseNum(g.kg) || 60;
  pl = { id: e.id, kg, bar: barOf(e.id, x.eq) };
  const { closed } = dialog(`<div class="stack"><h2>Plates</h2><p class="small">${esc(x.name)}</p><div class="two"><label>Total, kg<input inputmode="decimal" autocomplete="off" data-inp="plKg" value="${str(kg)}"></label><label>Bar<select data-chg="plBar">${BARS.map(([v, n]) => `<option value="${v}"${v === pl.bar ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><div id="plates">${plateView(kg, pl.bar)}</div><div class="row"><button class="second" data-act="closeDialog">Close</button><button class="primary" data-act="closeDialog" data-a="use">Use it</button></div></div>`, { label: 'Plates' });
  if ((await closed) === 'use' && !e.sets[i].done && pl.kg) { e.sets[i].kg = str(pl.kg); upd(); }
};
const plUpd = () => { document.getElementById('plates').innerHTML = plateView(pl.kg, pl.bar); };
inputs.plKg = (i) => { pl.kg = parseNum(i.value) ?? 0; plUpd(); };
changes.plBar = (s) => { pl.bar = +s.value; S.bars[pl.id] = pl.bar; save('bars'); plUpd(); };

/* ---------- warm-up ---------- */
let wu = null;
const wuView = () => {
  const l = wu.kg ? warmups(wu.kg, wu.n, wu.bar) : [];
  return `<div class="pills" role="group" aria-label="Number of warm-up sets">${[1, 2, 3].map((n) => `<button data-act="wuN" data-a="${n}" aria-pressed="${n === wu.n}"${n === wu.n && wu.kg ? ' autofocus' : ''}>${nSets(n)}</button>`).join('')}</div>${l.length ? `<table class="hist">${l.map((s, i) => `<tr><td>Warm-up ${i + 1}</td><td>${Math.round(s.kg / wu.kg * 100)} %</td><td>${setText(s)}</td></tr>`).join('')}</table>` : `<p class="soft">${wu.kg ? 'Too light to need a warm-up set.' : 'Fill in the weight of your first working set.'}</p>`}<div class="row"><button class="second" data-act="closeDialog">Cancel</button><button class="primary" data-act="closeDialog" data-a="add"${l.length ? '' : ' disabled'}>Add</button></div>`;
};
acts.warmUp = async (b) => {
  const ei = +b.dataset.a, e = S.active.ex[ei], x = getEx(e.id), kg = parseNum(e.sets[0].kg) || parseNum(ghost(e, 0, prevOf(e)).kg) || 0;
  wu = { kg, n: ei ? 2 : 3, bar: Math.max(0, barOf(e.id, x.eq)) };
  const { closed } = dialog(`<div class="stack"><h2>Warm-up sets</h2><p class="small">${esc(x.name)}. They do not count in volume or records.</p><label>Working weight, kg<input inputmode="decimal" autocomplete="off" data-inp="wuKg" value="${kg ? str(kg) : ''}"></label><div id="wu" class="stack">${wuView()}</div></div>`, { label: 'Warm-up sets' });
  if ((await closed) !== 'add') return;
  // A new working weight goes to the sets that are still empty.
  if (wu.kg !== kg) e.sets.forEach((s) => { if (s.kg === '') s.kg = str(wu.kg); });
  e.sets.unshift(...warmups(wu.kg, wu.n, wu.bar).map((s) => ({ ...blank(true), kg: str(s.kg), reps: str(s.reps) })));
  upd();
};
const wuUpd = () => { document.getElementById('wu').innerHTML = wuView(); };
inputs.wuKg = (i) => { wu.kg = parseNum(i.value) ?? 0; wuUpd(); };
acts.wuN = (b) => { wu.n = +b.dataset.a; wuUpd(); document.querySelector(`[data-act=wuN][data-a="${wu.n}"]`).focus(); };
acts.setAdd = (b) => { S.active.ex[+b.dataset.a].sets.push(blank()); upd(); };
acts.setDel = async (b) => { const l = S.active.ex[+b.dataset.a].sets; if (l.at(-1).done && !(await ask('Remove a finished set?', 'The last set is already ticked.', 'Remove set', true))) return; l.pop(); upd(); };
const move = (i, d) => { const l = S.active.ex; [l[i - 1], l[i], l[i + d]].forEach((e) => { if (e) delete e.ss; }); [l[i], l[i + d]] = [l[i + d], l[i]]; upd(); };
acts.exUp = (b) => move(+b.dataset.a, -1);
acts.exDown = (b) => move(+b.dataset.a, 1);
acts.exDel = async (b) => { const i = +b.dataset.a, e = S.active.ex[i]; if (e.sets.some((s) => s.done) && !(await ask('Remove exercise?', 'Its ticked sets will be lost.', 'Remove exercise', true))) return; if (S.active.ex[i - 1] && !e.ss) delete S.active.ex[i - 1].ss; S.active.ex.splice(i, 1); upd(); };
acts.exSwap = async (b) => { const id = await pickExercise('Replace exercise'); if (!id) return; const e = S.active.ex[+b.dataset.a]; e.id = id; delete e.note; const on = !!S.sides[id] || (!!e.lr && e.sets.some(sided)); if (on !== !!e.lr) rateSides(e, on); upd(); };
acts.exAdd = async () => { const id = await pickExercise(); if (!id) return; const l = last(id); S.active.ex.push(fill({ id, sets: l ? l.sets.filter((s) => !s.warm).length || 3 : 3 })); upd(); window.scrollTo({ top: document.body.scrollHeight }); };
acts.editMode = () => { editMode = !editMode; R.render(); };
acts.discard = async () => {
  const a = S.active, n = counts()[0];
  if ((a.edit || n) && !(await ask(a.edit ? 'Discard changes?' : 'Discard workout?', a.edit ? 'The workout stays as it was.' : `You will lose ${plural(n, 'ticked set')}.`, 'Discard', true))) return;
  S.active = null; stopRest(); save('active'); go(a.edit ? '#/t/' + a.id : '#/');
};

function bad(b, k) { const i = document.querySelector(`[data-inp=set][data-a="${b.dataset.a}"][data-b="${b.dataset.b}"][data-k="${k}"]`); i.classList.add('bad'); i.focus(); }
acts.tick = (b) => {
  const e = S.active.ex[+b.dataset.a], i = +b.dataset.b, s = e.sets[i], key = getEx(e.id).kind === 'time' ? 'sec' : 'reps';
  if (s.done) { s.done = false; upd(); return; }
  const g = ghost(e, i, prevOf(e)), was = { ...s };
  if (s.kg === '') s.kg = g.kg;
  if (s[key] === '') s[key] = g[key];
  for (const k of ['kg', key, ...(e.lr ? ['rl', 'rr'] : ['rir'])]) {
    if ((k === key && !parseNum(s[k])) || ((s[k] ?? '') !== '' && parseNum(s[k]) === null)) { Object.assign(s, was); bad(b, k); toast(k === key ? (key === 'sec' ? 'Fill in the time in seconds.' : 'Fill in the reps.') : 'This has to be a number.'); return; }
  }
  s.done = true;
  // In a superset the rest starts after the last exercise of the round.
  const count = (j) => S.active.ex[j].sets.filter((q) => q.done).length, ei = +b.dataset.a, grp = groupOf(ei), turn = [...grp.slice(grp.indexOf(ei) + 1), ...grp].find((j) => j !== ei && count(j) < count(ei) && count(j) < S.active.ex[j].sets.length);
  // A drop set follows without a rest.
  const drop = e.sets[i + 1]?.t === 'd' && !e.sets[i + 1].done, show = drop ? undefined : turn ?? (grp.length > 1 ? grp.find((j) => count(j) < S.active.ex[j].sets.length) : undefined);
  if (!S.active.edit) { S.active.tick = Date.now(); if (turn === undefined && !drop) startRest(e.id); else stopRest(); }
  upd();
  if (show !== undefined && show !== ei && !S.active.edit) document.getElementById('ex-' + show).scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  if (!S.active.edit) praise(e, s);
};

// Says right away when a set beats everything before it.
function praise(e, s) {
  const p = pack(s, e.lr), now = best([p]), before = [...S.workouts.filter((w) => w.id !== S.active.id).flatMap((w) => w.ex), ...S.active.ex.map((x) => ({ id: x.id, sets: x.sets.filter((q) => q.done && q !== s).map((q) => pack(q, x.lr)) }))].filter((x) => x.id === e.id).flatMap((x) => x.sets).filter((q) => !q.warm);
  if (p.warm || !before.length) return;
  const old = best(before), top = Math.max(0, ...before.map((q) => q.kg || 0));
  if (now && old && now.v > old.v + 0.05) toast(`New record: estimated 1RM ${num1(now.v)} kg, before ${num1(old.v)} kg.`, null, 5000);
  else if (p.kg && top && p.kg > top) toast(`New record: heaviest weight ${num(p.kg)} kg, before ${num(top)} kg.`, null, 5000);
  else if (goalOf(e.id) === 'auto' && p.reps) { const g = autoGoal(before, p.kg || 0); if (g && p.reps >= g.goal) toast(`Goal reached: ${plural(p.reps, 'rep')}${p.kg ? ` with ${num(p.kg)} kg` : ''}, before ${num(g.best)}.`, null, 5000); }
}
const pack = (s, lr) => {
  const o = {};
  for (const k of ['kg', 'reps', ...(lr ? ['rl', 'rr'] : ['rir']), 'sec']) { const v = parseNum(s[k]); if (v !== null && !(k === 'kg' && v === 0) && !(k === 'sec' && v === 0)) o[k] = v; }
  if (lr) { const h = harder(o.rl, o.rr); if (h !== null) o.rir = h; }
  if (s.km) o.km = s.km;
  if (s.warm) o.warm = true;
  else if (s.t) o.t = s.t;
  return o;
};
acts.finish = async () => {
  const a = S.active, [d, n] = counts();
  if (!d) { toast('Tick at least one set first.'); return; }
  if (d < n && !(await ask(a.edit ? 'Save workout?' : 'Finish workout?', `${plural(n - d, 'unticked set')} will not be saved.`, a.edit ? 'Save' : 'Finish'))) return;
  const now = Date.now(), end = a.edit ? a.end : now - (a.tick ?? now) > 3600000 ? a.tick : now;
  const w = { id: a.id, name: a.name.trim() || 'Workout', start: a.start, end, ...(a.rid ? { rid: a.rid } : {}), ...(a.src ? { src: a.src } : {}), ...(a.note?.trim() ? { note: a.note.trim() } : {}), ex: a.ex.map((e) => ({ id: e.id, ...(e.hevy ? { hevy: e.hevy } : {}), ...(e.ss ? { ss: true } : {}), ...(e.note ? { note: e.note } : {}), sets: e.sets.filter((s) => s.done).map((s) => pack(s, e.lr)) })).filter((e) => e.sets.length) };
  await putWorkouts([w]);
  S.active = null; stopRest(); await save('active');
  go('#/t/' + w.id);
};

/* ---------- workout detail ---------- */
export function detail(id) {
  const w = S.workouts.find((x) => x.id === id);
  if (!w) return head('Workout not found', { back: '#/' });
  const before = S.workouts.filter((x) => x.start < w.start), r = routineOf(w);
  const n = w.ex.reduce((a, e) => a + e.sets.filter((s) => !s.warm).length, 0), kg = tonnage(allSets(w));
  return `${head(esc(w.name), { back: '#/', sub: `<p class="sub">${day(w.start)}, ${duration(w.end - w.start)}, ${plural(n, 'working set')}${kg ? `, ${num(Math.round(kg))} kg lifted` : ''}</p>` })}${w.note ? `<p class="mynote">${esc(w.note)}</p>` : ''}
${w.ex.map((e, i) => {
    const x = getEx(e.id), b = best(e.sets), old = best(before.flatMap((q) => q.ex.filter((y) => y.id === e.id).flatMap((y) => y.sets)));
    let no = 0;
    return `<section class="card${e.ss || w.ex[i - 1]?.ss ? ' ss' : ''}">${e.ss && !w.ex[i - 1]?.ss ? '<p class="sslab">Superset</p>' : ''}<div class="exhead" style="align-items:center">${pic(x)}<div><h2>${esc(x.name)}</h2></div>${info(x)}</div>${b && old && b.v > old.v + 0.05 ? `<p class="pr">Best estimated 1RM so far: ${num1(b.v)} kg, before ${num1(old.v)} kg</p>` : ''}${e.note ? `<p class="soft">${esc(e.note)}</p>` : ''}<table class="hist">${e.sets.map((s) => { if (!s.warm) no++; return `<tr><td>${setName(s, no)}</td><td>${effort(s)}</td><td>${setText(s)}</td></tr>`; }).join('')}</table></section>`;
  }).join('')}
${n ? `<section class="card"><h2>Muscles worked</h2>${setsMap(volume([w], w.start, w.start + 1, getEx), [3, 6])}<p class="small">Sets in this workout, a set where the muscle only helps counts as half.</p></section>` : ''}
<button class="primary" data-act="repeat" data-a="${esc(w.id)}">Repeat workout</button>
<div class="row"><button class="second" data-act="saveRoutine" data-a="${esc(w.id)}">${r ? 'Overwrite routine ' + esc(r.name) : 'Save as routine'}</button><button class="second" data-act="editWorkout" data-a="${esc(w.id)}">Edit log</button></div>
<button class="danger" data-act="delWorkout" data-a="${esc(w.id)}">Delete workout</button>`;
}
acts.saveRoutine = async (b) => {
  const w = S.workouts.find((x) => x.id === b.dataset.a), i = S.routines.indexOf(routineOf(w));
  if (i >= 0) {
    if (!(await ask('Overwrite routine?', `${S.routines[i].name} gets the exercises and set counts from this workout.`, 'Overwrite routine'))) return;
    const old = S.routines[i], fx = new Map(old.ex.map((e) => [e.id, e.fx])), next = toRoutine(w, old.id);
    next.ex.forEach((e) => { if (fx.get(e.id)) e.fx = fx.get(e.id); });
    S.routines[i] = { ...next, name: old.name };
  } else S.routines.push(toRoutine(w, 'r-' + uid()));
  await save('routines'); toast(i >= 0 ? 'Routine overwritten.' : 'Routine saved.'); R.render();
};
acts.delWorkout = async (b) => { if (await ask('Delete workout?', 'It disappears from history and charts and cannot be brought back.', 'Delete workout', true)) { await delWorkout(b.dataset.a); go('#/'); } };

/* ---------- routine ---------- */
export function routine(id) {
  const r = S.routines.find((x) => x.id === id);
  if (!r) return head('Routine not found', { back: '#/' });
  return `${head(`<label><span class="sr">Routine name</span><input class="wname" data-inp="rname" data-r="${esc(id)}" value="${esc(r.name)}" autocomplete="off"></label>`, { back: '#/', name: esc(r.name), sub: '<p class="sub">Changes save themselves.</p>' })}
${r.ex.map((e, i) => `<section class="card${e.ss || r.ex[i - 1]?.ss ? ' ss' : ''}">${e.ss && !r.ex[i - 1]?.ss ? '<p class="sslab">Superset</p>' : ''}<div class="exhead">${pic(getEx(e.id))}<div><h2>${esc(getEx(e.id).name)}</h2><p class="small">${esc(targets(getEx(e.id)))} ${gripLine(getEx(e.id))}</p></div>${info(getEx(e.id))}</div><p class="goal"><button class="link" data-act="rFx" data-r="${esc(id)}" data-a="${i}">${e.fx ? fxPlan(Array.from({ length: e.sets }, (_, k) => fxAt(e.fx, k, e.sets))) : 'Plan effort'}</button>${getEx(e.id).kind === 'time' ? '' : `<button class="link" data-act="goal" data-id="${esc(e.id)}">${goalText(e.id)}</button>`}</p><div class="tools"><button data-act="rSets" data-r="${esc(id)}" data-a="${i}" data-b="-1" aria-label="Remove set"${e.sets > 1 ? '' : ' disabled'}>−</button><span style="align-self:center;min-width:56px;text-align:center;font-weight:650">${nSets(e.sets)}</span><button data-act="rSets" data-r="${esc(id)}" data-a="${i}" data-b="1" aria-label="Add set">+</button><button data-act="rMove" data-r="${esc(id)}" data-a="${i}" aria-label="Move up"${i ? '' : ' disabled'}>${ICON.up}</button><button class="danger" data-act="rDel" data-r="${esc(id)}" data-a="${i}">Remove</button></div>${i < r.ex.length - 1 ? `<div class="tools"><button data-act="rLink" data-r="${esc(id)}" data-a="${i}" aria-pressed="${!!e.ss}">${e.ss ? 'Split superset with the next one' : 'Superset with the next one'}</button></div>` : ''}</section>`).join('')}
<button class="second" data-act="rAdd" data-r="${esc(id)}">Add exercise</button>
${r.ex.length ? `<button class="primary" data-act="startRoutine" data-a="${esc(id)}">Start ${esc(r.name)}</button>` : ''}
${r.ex.length ? planCard(r) : ''}
<div class="row"><button class="second" data-act="rCopy" data-r="${esc(id)}">Duplicate routine</button><button class="second danger" data-act="rDelete" data-r="${esc(id)}">Delete routine</button></div>`;
}
// What the plan trains before you do it: one routine, or a week with every routine once.
let whole = false;
const planned = (rs) => volume(rs.map((r) => ({ start: 0, ex: r.ex.map((e) => ({ id: e.id, sets: Array(e.sets).fill({}) })) })), 0, 1, getEx);
function planCard(r) {
  const many = S.routines.filter((x) => x.ex.length).length > 1, all = whole && many, v = planned(all ? S.routines : [r]);
  const gaps = MUSCLES.flatMap((m) => { const no = m.regions.filter((q) => !v[q]); return no.length === m.regions.length ? [[m, m.name.toLowerCase()]] : no.map((q) => [m, `${m.name.toLowerCase()} (${REGIONS[q].toLowerCase()})`]); });
  return `<section class="card"><h2>Planned sets</h2>${many ? pills('plan', [['one', 'This routine'], ['all', 'All routines once']], all ? 'all' : 'one') : ''}${setsMap(v, all ? [5, 10] : [3, 6])}${all || !many ? (gaps.length ? `<p class="soft">No sets: ${gaps.map(([m, n]) => `<a href="#/muscle/${m.id}">${n}</a>`).join(', ')}</p>` : '<p class="soft">Every muscle gets at least some work.</p>') : ''}${setBars(v)}<p class="small">A set where the muscle only helps counts as half.</p></section>`;
}
acts.plan = (b) => { whole = b.dataset.a === 'all'; R.render(); };
acts.rCopy = (b) => { const r = rOf(b), c = { ...structuredClone(r), id: 'r-' + uid(), name: r.name + ' copy' }; S.routines.splice(S.routines.indexOf(r) + 1, 0, c); save('routines'); go('#/r/' + c.id); toast('Routine duplicated.'); };
const rOf = (b) => S.routines.find((x) => x.id === b.dataset.r);
const rUpd = () => { save('routines'); R.render(); };
acts.newRoutine = () => { const r = { id: 'r-' + uid(), name: 'New routine', ex: [] }; S.routines.push(r); save('routines'); go('#/r/' + r.id); };
inputs.rname = (i) => { rOf(i).name = i.value; save('routines'); };
acts.rSets = (b) => { rOf(b).ex[+b.dataset.a].sets += +b.dataset.b; rUpd(); };
acts.rFx = async (b) => {
  const e = rOf(b).ex[+b.dataset.a], cur = Array.from({ length: e.sets }, (_, k) => (e.fx ? fxAt(e.fx, k, e.sets) : [1, 2]));
  const { el, closed } = dialog(`<div class="stack"><h2>Effort per set</h2><p class="small">${esc(getEx(e.id).name)}. Shown next to each set while you train.</p>${cur.map((s, k) => `<label class="setfx"><span>Set ${k + 1}</span>${fxSelect(s, '', 'Effort of set ' + (k + 1))}</label>`).join('')}${e.fx ? '<button class="second" data-act="closeDialog" data-a="none">No plan</button>' : ''}<div class="row"><button class="second" data-act="closeDialog">Cancel</button><button class="primary" data-act="closeDialog" data-a="ok">Save</button></div></div>`, { label: 'Effort per set' });
  const l = [...el.querySelectorAll('select')], r = await closed;
  if (r === 'none') delete e.fx; else if (r === 'ok') e.fx = l.map((s) => EFFORTS[+s.value]); else return;
  rUpd();
};
acts.rLink = (b) => { const e = rOf(b).ex[+b.dataset.a]; if (e.ss) delete e.ss; else e.ss = true; rUpd(); };
acts.rMove = (b) => { const l = rOf(b).ex, i = +b.dataset.a; [l[i - 2], l[i - 1], l[i]].forEach((e) => { if (e) delete e.ss; }); [l[i - 1], l[i]] = [l[i], l[i - 1]]; rUpd(); };
acts.rDel = (b) => { const l = rOf(b).ex, i = +b.dataset.a; if (l[i - 1] && !l[i].ss) delete l[i - 1].ss; l.splice(i, 1); if (l.length) delete l.at(-1).ss; rUpd(); };
acts.rAdd = async (b) => { const id = await pickExercise(); if (id) { rOf(b).ex.push({ id, sets: 3, warm: 0 }); rUpd(); } };
acts.rDelete = async (b) => { if (await ask('Delete routine?', 'Finished workouts stay in your history.', 'Delete routine', true)) { S.routines = S.routines.filter((x) => x.id !== b.dataset.r); save('routines'); go('#/'); } };

/* ---------- rest ---------- */
function startRest(id) {
  total = restOf(id);
  S.active.restEnd = Date.now() + total * 1000;
  try { audio ??= new AudioContext(); audio.resume(); } catch { audio = null; }
  navigator.wakeLock?.request('screen').then((l) => { lock?.release(); lock = l; }, () => {});
}
export function stopRest() { if (S.active) delete S.active.restEnd; lock?.release(); lock = null; }
function beep() {
  navigator.vibrate?.([200, 100, 200]);
  if (!audio) return;
  [0, 0.25, 0.5].forEach((d) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d; o.frequency.value = 880; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.2); });
}
let shown = '', total = 0; // total: seconds the bar counts from, only for the picture
export function restBar(onTrain) {
  const head = document.getElementById('doneText');
  if (head && S.active) { const t = doneText(); if (head.textContent !== t) head.textContent = t; }
  const el = document.getElementById('rest'), a = S.active;
  const left = a?.restEnd ? Math.ceil((a.restEnd - Date.now()) / 1000) : 0;
  if (a?.restEnd && left <= 0) { if (left > -3) { beep(); toast('Rest is over.'); } stopRest(); save('active'); }
  const mode = left > 0 ? 'run' : a && !a.edit && a.ex.length && onTrain ? 'idle' : '';
  const key = mode + (mode === 'idle' ? S.rest : '');
  if (key !== shown) {
    shown = key;
    el.hidden = !mode;
    document.documentElement.style.setProperty('--rest', mode ? '66px' : '0px');
    el.innerHTML = mode === 'run' ? `<span>Rest</span><div class="row"><button data-act="restAdd" data-a="-15" aria-label="15 seconds less">−15</button><strong role="timer"></strong><button data-act="restAdd" data-a="15" aria-label="15 seconds more">+15</button><button data-act="restSkip">Skip</button></div>`
      : mode === 'idle' ? `<span>Rest after a set</span><div class="row"><button data-act="restSet" data-a="-15" aria-label="Shorten rest by 15 seconds">−15</button><strong>${clock(S.rest)}</strong><button data-act="restSet" data-a="15" aria-label="Extend rest by 15 seconds">+15</button></div>` : '';
  }
  total = Math.max(total, left);
  el.style.setProperty('--p', mode === 'run' ? left / total : 0);
  if (mode === 'run') el.querySelector('strong').textContent = clock(left);
}
acts.restAdd = (b) => { S.active.restEnd += b.dataset.a * 1000; save('active'); R.rest(); };
acts.restSkip = () => { stopRest(); save('active'); R.rest(); };
acts.restSet = (b) => { S.rest = Math.min(600, Math.max(15, S.rest + +b.dataset.a)); save('rest'); R.render(); };
const RANGES = [[3, 5], [4, 6], [5, 8], [6, 10], [8, 12], [10, 15], [12, 20], [15, 30]];
acts.goal = async (b) => {
  const id = b.dataset.id, cur = goalOf(id);
  const { closed } = dialog(`<div class="stack"><h2>Rep goal</h2><p class="small">${esc(getEx(id).name)}</p><button class="pick" data-act="closeDialog" data-a="auto" aria-pressed="${cur === 'auto'}"><span><b>Automatic</b><span>One rep more than your best with the same weight</span></span></button><p class="small">Or a range: add reps within it first. Once every set gets to the top, SBL tells you to add weight.</p><div class="pills">${RANGES.map(([l, h], i) => `<button data-act="closeDialog" data-a="g${i}" aria-pressed="${cur[0] === l && cur[1] === h}">${l} to ${h}</button>`).join('')}</div>${cur !== 'off' ? '<button class="second" data-act="closeDialog" data-a="off">No goal</button>' : ''}<button class="second" data-act="closeDialog">Cancel</button></div>`, { label: 'Rep goal' });
  const r = await closed;
  if (r === 'auto' || r === 'off') S.goals[id] = r; else if (r?.[0] === 'g') S.goals[id] = RANGES[+r.slice(1)]; else return;
  save('goals'); R.render();
};
acts.restEx = async (b) => {
  const id = S.active.ex[+b.dataset.a].id, cur = S.rests[id];
  const { closed } = dialog(`<div class="stack"><h2>Rest after a set</h2><p class="small">${esc(getEx(id).name)}, remembered for next time.</p><button class="pick" data-act="closeDialog" data-a="r0" aria-pressed="${cur === undefined}"><span><b>Same as the others</b><span>${clock(S.rest)} now, set at the bottom of the screen</span></span></button><div class="pills">${[45, 60, 90, 120, 150, 180, 240, 300].map((t) => `<button data-act="closeDialog" data-a="r${t}" aria-pressed="${cur === t}">${clock(t)}</button>`).join('')}</div><button class="second" data-act="closeDialog">Cancel</button></div>`, { label: 'Rest after a set' });
  const r = await closed;
  if (r?.[0] !== 'r') return;
  if (r === 'r0') delete S.rests[id]; else S.rests[id] = +r.slice(1);
  save('rests'); R.render();
};
