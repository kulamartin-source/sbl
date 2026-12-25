// Workout: overview, workout in progress, routines, history.
import { S, save, putWorkouts, delWorkout, getEx, last } from './store.js';
import { esc, num, num1, parseNum, plural, sets as nSets, day, date, clock, duration, uid, ICON, setText } from './util.js';
import { acts, inputs, R, go, ask, toast, pickExercise, targets, gripLine, chevron } from './ui.js';
import { best } from './stats.js';
import { toRoutine } from './hevy.js';

let editMode = false, audio = null, lock = null;
const blank = (warm) => ({ kg: '', reps: '', rir: '', sec: '', ...(warm ? { warm: true } : {}) });
const str = (v) => (v == null ? '' : num(v).replace(/\s/g, ''));

/* ---------- home ---------- */
const routineOf = (w) => S.routines.find((x) => x.id === w.rid) ?? S.routines.find((x) => x.name === w.name);
const lastRun = (r) => S.workouts.find((w) => w.rid === r.id || w.name === r.name);
const wline = (w) => `<a href="#/t/${esc(w.id)}"><span><b>${esc(w.name)}</b><span>${day(w.start)}, ${nSets(w.ex.reduce((a, e) => a + e.sets.length, 0))}, ${duration(w.end - w.start)}</span></span>${chevron}</a>`;

export function home() {
  if (S.active) return workout();
  const r = S.routines;
  // An app on the iPhone Home Screen has its own storage, data from Safari will not be in it.
  const install = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  return `<header class="top"><h1>Workout</h1></header>
${install ? '<section class="card"><h2>Add Páka to your Home Screen first</h2><p class="soft">In Safari tap Share, then Add to Home Screen, and open it from there from now on. Workouts logged here in Safari would not carry over.</p></section>' : ''}
${S.workouts.length ? '' : `<section class="card"><h2>Bring your history from Hevy</h2><p class="soft">In Hevy open Profile, Settings, Export &amp; Import Data and tap Export Workouts. Save the file to your phone and choose it here.</p>${importButton('primary')}<p class="small">Páka also builds routines from it and fills in your last weights.</p></section>`}
${r.map((x) => { const l = lastRun(x); return `<section class="card"><div class="exhead" style="padding:0"><div><h2>${esc(x.name)}</h2><p class="small">${l ? 'Last done ' + day(l.start) : 'Not done yet'}</p></div><a href="#/r/${esc(x.id)}">Edit</a></div><p class="soft">${x.ex.map((e) => esc(getEx(e.id).name)).join(', ') || 'No exercises yet'}</p><button class="primary" data-act="startRoutine" data-a="${esc(x.id)}">Start ${esc(x.name)}</button></section>`; }).join('')}
<div class="row"><button class="second" data-act="startEmpty">Empty workout</button><button class="second" data-act="newRoutine">New routine</button></div>
${S.workouts.length ? `<h2 style="padding:6px 4px 0">Recent workouts</h2><div class="list">${S.workouts.slice(0, 5).map(wline).join('')}</div>${S.workouts.length > 5 ? `<a class="back" href="#/history" style="padding:0 4px">Full history, ${plural(S.workouts.length, 'workout')} ${chevron}</a>` : ''}` : ''}`;
}
export const importButton = (cls = 'second') => `<label class="${cls} wide" style="display:grid;place-items:center;cursor:pointer;border-radius:12px;min-height:50px;font-weight:700">Choose Hevy file<input class="sr" type="file" accept=".csv,text/csv,text/comma-separated-values,text/plain" data-chg="hevyFile"></label>`;

export function historyList() {
  let m = '';
  return `<header class="top"><div><a class="back" href="#/" data-act="back">${ICON.back}Back</a><h1>History</h1></div></header>${S.workouts.map((w) => {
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
const fill = (e) => ({ id: e.id, sets: [...Array(e.warm || 0).fill(1), ...Array(e.sets || 1).fill(0)].map(blank) });
acts.startEmpty = async () => { if (await free()) begin({ name: date(Date.now(), { weekday: 'long' }) + ' workout' }); };
acts.startRoutine = async (b) => { const r = S.routines.find((x) => x.id === b.dataset.a); if (r && await free()) begin({ name: r.name, rid: r.id, ex: r.ex.map(fill) }); };
acts.repeat = async (b) => { const w = S.workouts.find((x) => x.id === b.dataset.a); if (w && await free()) begin({ name: w.name, rid: w.rid, ex: toRoutine(w).ex.map(fill) }); };
acts.editWorkout = async (b) => {
  const w = S.workouts.find((x) => x.id === b.dataset.a);
  if (!w || !(await free())) return;
  begin({ ...w, edit: true, ex: w.ex.map((e) => ({ ...e, sets: e.sets.map((s) => ({ ...s, kg: str(s.kg), reps: str(s.reps), rir: str(s.rir), sec: str(s.sec), done: true })) })) });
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
const doneText = () => { const [d, n] = counts(); return n ? `${d} of ${plural(n, 'set')} done` : 'Add the first exercise'; };

function exCard(e, ei) {
  const x = getEx(e.id), prev = prevOf(e), time = x.kind === 'time', note = S.notes[e.id];
  let no = 0;
  const f = (i, k, label, ph) => `<input class="${e.sets[i].done ? 'done' : ''}" inputmode="${k === 'kg' || k === 'rir' ? 'decimal' : 'numeric'}" autocomplete="off" data-inp="set" data-a="${ei}" data-b="${i}" data-k="${k}" value="${esc(e.sets[i][k])}" placeholder="${esc(ph)}" aria-label="${label}, row ${i + 1}">`;
  return `<section class="card ex"><div class="exhead"><div><h2>${esc(x.name)}</h2><p class="small">${esc(targets(x))} ${gripLine(x)}</p></div><a href="#/exercise/${esc(e.id)}">How to</a></div>
${note ? `<p class="mynote">${esc(note)}</p>` : ''}
${editMode ? `<div class="tools"><button data-act="exUp" data-a="${ei}" aria-label="Move up"${ei ? '' : ' disabled'}>${ICON.up}</button><button data-act="exDown" data-a="${ei}" aria-label="Move down"${ei < S.active.ex.length - 1 ? '' : ' disabled'}>${ICON.down}</button><button data-act="exSwap" data-a="${ei}">Replace</button><button class="danger" data-act="exDel" data-a="${ei}">Remove exercise</button></div>` : ''}
<div class="log"><span class="h"><span class="sr">Set</span></span><span class="h l">Previous</span><span class="h">kg</span><span class="h">${time ? 's' : 'Reps'}</span><span class="h">RIR</span><span class="h"><span class="sr">Done</span></span>
${e.sets.map((s, i) => { const g = ghost(e, i, prev); if (!s.warm) no++; return `<button class="no${s.warm ? ' warm' : ''}" data-act="warm" data-a="${ei}" data-b="${i}" aria-label="${s.warm ? 'Warm-up set, switch to working set' : 'Working set ' + no + ', switch to warm-up'}">${s.warm ? 'W' : no}</button><span class="prev">${g.p ? setText(g.p) : '–'}</span>${f(i, 'kg', 'Weight in kg', g.kg)}${time ? f(i, 'sec', 'Time in seconds', g.sec) : f(i, 'reps', 'Reps', g.reps)}${f(i, 'rir', 'Reps in reserve', '')}<button class="tick" data-act="tick" data-a="${ei}" data-b="${i}" aria-pressed="${!!s.done}" aria-label="Set done">${ICON.check}</button>`; }).join('')}</div>
<div class="row"><button class="quiet" data-act="setAdd" data-a="${ei}">Add set</button><button class="quiet" data-act="setDel" data-a="${ei}"${e.sets.length > 1 ? '' : ' disabled'}>Remove set</button></div></section>`;
}
function workout() {
  const a = S.active;
  return `<header class="top sticky"><div style="flex:1"><label><span class="sr">Workout name</span><input class="wname" data-inp="wname" value="${esc(a.name)}" autocomplete="off"></label><p class="sub" id="doneText">${doneText()}</p></div><button class="primary" data-act="finish">${a.edit ? 'Save' : 'Finish'}</button></header>
${a.ex.map(exCard).join('')}
<button class="${a.ex.length ? 'second' : 'primary'}" data-act="exAdd">Add exercise</button>
${a.ex.length ? `<button class="second" data-act="editMode" aria-pressed="${editMode}">${editMode ? 'Done editing' : 'Reorder or replace exercises'}</button><p class="small" style="padding:0 4px">Tap a set number to mark it as a warm-up (W). Empty fields are filled from last time when you tick the set.</p>` : ''}
<button class="danger" data-act="discard">${a.edit ? 'Discard changes' : 'Discard workout'}</button>`;
}
const upd = () => { save('active'); R.render(); };
inputs.wname = (i) => { S.active.name = i.value; save('active'); };
inputs.set = (i) => { S.active.ex[+i.dataset.a].sets[+i.dataset.b][i.dataset.k] = i.value; i.classList.remove('bad'); save('active'); };
acts.warm = (b) => { const s = S.active.ex[+b.dataset.a].sets[+b.dataset.b]; s.warm = !s.warm; upd(); };
acts.setAdd = (b) => { S.active.ex[+b.dataset.a].sets.push(blank()); upd(); };
acts.setDel = async (b) => { const l = S.active.ex[+b.dataset.a].sets; if (l.at(-1).done && !(await ask('Remove a finished set?', 'The last set is already ticked.', 'Remove set', true))) return; l.pop(); upd(); };
const move = (i, d) => { const l = S.active.ex; [l[i], l[i + d]] = [l[i + d], l[i]]; upd(); };
acts.exUp = (b) => move(+b.dataset.a, -1);
acts.exDown = (b) => move(+b.dataset.a, 1);
acts.exDel = async (b) => { const i = +b.dataset.a, e = S.active.ex[i]; if (e.sets.some((s) => s.done) && !(await ask('Remove exercise?', 'Its ticked sets will be lost.', 'Remove exercise', true))) return; S.active.ex.splice(i, 1); upd(); };
acts.exSwap = async (b) => { const id = await pickExercise('Replace exercise'); if (!id) return; const e = S.active.ex[+b.dataset.a]; e.id = id; delete e.note; upd(); };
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
  for (const k of ['kg', key, 'rir']) {
    if ((k === key && !parseNum(s[k])) || (s[k] !== '' && parseNum(s[k]) === null)) { Object.assign(s, was); bad(b, k); toast(k === key ? (key === 'sec' ? 'Fill in the time in seconds.' : 'Fill in the reps.') : 'This has to be a number.'); return; }
  }
  s.done = true;
  if (!S.active.edit) { S.active.tick = Date.now(); startRest(); }
  upd();
};

const pack = (s) => {
  const o = {};
  for (const k of ['kg', 'reps', 'rir', 'sec']) { const v = parseNum(s[k]); if (v !== null && !(k === 'kg' && v === 0) && !(k === 'sec' && v === 0)) o[k] = v; }
  if (s.km) o.km = s.km;
  if (s.warm) o.warm = true;
  return o;
};
acts.finish = async () => {
  const a = S.active, [d, n] = counts();
  if (!d) { toast('Tick at least one set first.'); return; }
  if (d < n && !(await ask(a.edit ? 'Save workout?' : 'Finish workout?', `${plural(n - d, 'unticked set')} will not be saved.`, a.edit ? 'Save' : 'Finish'))) return;
  const now = Date.now(), end = a.edit ? a.end : now - (a.tick ?? now) > 3600000 ? a.tick : now;
  const w = { id: a.id, name: a.name.trim() || 'Workout', start: a.start, end, ...(a.rid ? { rid: a.rid } : {}), ...(a.src ? { src: a.src } : {}), ex: a.ex.map((e) => ({ id: e.id, ...(e.note ? { note: e.note } : {}), sets: e.sets.filter((s) => s.done).map(pack) })).filter((e) => e.sets.length) };
  await putWorkouts([w]);
  S.active = null; stopRest(); await save('active');
  go('#/t/' + w.id);
};

/* ---------- workout detail ---------- */
export function detail(id) {
  const w = S.workouts.find((x) => x.id === id);
  if (!w) return `<header class="top"><h1>Workout not found</h1></header><a class="back" href="#/">${ICON.back}Workouts</a>`;
  const before = S.workouts.filter((x) => x.start < w.start), r = routineOf(w);
  const n = w.ex.reduce((a, e) => a + e.sets.filter((s) => !s.warm).length, 0);
  return `<header class="top"><div><a class="back" href="#/" data-act="back">${ICON.back}Back</a><h1>${esc(w.name)}</h1><p class="sub">${day(w.start)}, ${duration(w.end - w.start)}, ${plural(n, 'working set')}</p></div></header>
${w.ex.map((e) => {
    const x = getEx(e.id), b = best(e.sets), old = best(before.flatMap((q) => q.ex.filter((y) => y.id === e.id).flatMap((y) => y.sets)));
    let no = 0;
    return `<section class="card"><div class="exhead" style="padding:0"><h2>${esc(x.name)}</h2><a href="#/exercise/${esc(e.id)}">Details</a></div>${b && old && b.v > old.v + 0.05 ? `<p class="pr">Best estimated 1RM so far: ${num1(b.v)} kg, before ${num1(old.v)} kg</p>` : ''}${e.note ? `<p class="soft">${esc(e.note)}</p>` : ''}<table class="hist">${e.sets.map((s) => `<tr><td>${s.warm ? 'Warm-up' : 'Set ' + ++no}</td><td>${s.rir != null ? 'RIR ' + num(s.rir) : ''}</td><td>${setText(s)}</td></tr>`).join('')}</table></section>`;
  }).join('')}
<button class="primary" data-act="repeat" data-a="${esc(w.id)}">Repeat workout</button>
<div class="row"><button class="second" data-act="saveRoutine" data-a="${esc(w.id)}">${r ? 'Overwrite routine ' + esc(r.name) : 'Save as routine'}</button><button class="second" data-act="editWorkout" data-a="${esc(w.id)}">Edit log</button></div>
<button class="danger" data-act="delWorkout" data-a="${esc(w.id)}">Delete workout</button>`;
}
acts.saveRoutine = async (b) => {
  const w = S.workouts.find((x) => x.id === b.dataset.a), i = S.routines.indexOf(routineOf(w));
  if (i >= 0) {
    if (!(await ask('Overwrite routine?', `${S.routines[i].name} gets the exercises and set counts from this workout.`, 'Overwrite routine'))) return;
    S.routines[i] = { ...toRoutine(w, S.routines[i].id), name: S.routines[i].name };
  } else S.routines.push(toRoutine(w, 'r-' + uid()));
  await save('routines'); toast(i >= 0 ? 'Routine overwritten.' : 'Routine saved.'); R.render();
};
acts.delWorkout = async (b) => { if (await ask('Delete workout?', 'It disappears from history and charts and cannot be brought back.', 'Delete workout', true)) { await delWorkout(b.dataset.a); go('#/'); } };

/* ---------- routine ---------- */
export function routine(id) {
  const r = S.routines.find((x) => x.id === id);
  if (!r) return `<header class="top"><h1>Routine not found</h1></header><a class="back" href="#/">${ICON.back}Workouts</a>`;
  return `<header class="top"><div style="flex:1"><a class="back" href="#/" data-act="back">${ICON.back}Back</a><label><span class="sr">Routine name</span><input class="wname" data-inp="rname" data-r="${esc(id)}" value="${esc(r.name)}" autocomplete="off"></label><p class="sub">Changes save themselves.</p></div></header>
${r.ex.map((e, i) => `<section class="card"><div class="exhead" style="padding:0"><div><h2>${esc(getEx(e.id).name)}</h2><p class="small">${esc(targets(getEx(e.id)))} ${gripLine(getEx(e.id))}</p></div><a href="#/exercise/${esc(e.id)}">How to</a></div><div class="tools" style="padding:0"><button data-act="rSets" data-r="${esc(id)}" data-a="${i}" data-b="-1" aria-label="Remove set"${e.sets > 1 ? '' : ' disabled'}>−</button><span style="align-self:center;min-width:64px;text-align:center;font-weight:650">${nSets(e.sets)}</span><button data-act="rSets" data-r="${esc(id)}" data-a="${i}" data-b="1" aria-label="Add set">+</button><button data-act="rMove" data-r="${esc(id)}" data-a="${i}" aria-label="Move up"${i ? '' : ' disabled'}>${ICON.up}</button><button class="danger" data-act="rDel" data-r="${esc(id)}" data-a="${i}">Remove</button></div></section>`).join('')}
<button class="second" data-act="rAdd" data-r="${esc(id)}">Add exercise</button>
${r.ex.length ? `<button class="primary" data-act="startRoutine" data-a="${esc(id)}">Start ${esc(r.name)}</button>` : ''}
<button class="danger" data-act="rDelete" data-r="${esc(id)}">Delete routine</button>`;
}
const rOf = (b) => S.routines.find((x) => x.id === b.dataset.r);
const rUpd = () => { save('routines'); R.render(); };
acts.newRoutine = () => { const r = { id: 'r-' + uid(), name: 'New routine', ex: [] }; S.routines.push(r); save('routines'); go('#/r/' + r.id); };
inputs.rname = (i) => { rOf(i).name = i.value; save('routines'); };
acts.rSets = (b) => { rOf(b).ex[+b.dataset.a].sets += +b.dataset.b; rUpd(); };
acts.rMove = (b) => { const l = rOf(b).ex, i = +b.dataset.a; [l[i - 1], l[i]] = [l[i], l[i - 1]]; rUpd(); };
acts.rDel = (b) => { rOf(b).ex.splice(+b.dataset.a, 1); rUpd(); };
acts.rAdd = async (b) => { const id = await pickExercise(); if (id) { rOf(b).ex.push({ id, sets: 3, warm: 0 }); rUpd(); } };
acts.rDelete = async (b) => { if (await ask('Delete routine?', 'Finished workouts stay in your history.', 'Delete routine', true)) { S.routines = S.routines.filter((x) => x.id !== b.dataset.r); save('routines'); go('#/'); } };

/* ---------- rest ---------- */
function startRest() {
  S.active.restEnd = Date.now() + S.rest * 1000;
  try { audio ??= new AudioContext(); audio.resume(); } catch { audio = null; }
  navigator.wakeLock?.request('screen').then((l) => { lock?.release(); lock = l; }, () => {});
}
export function stopRest() { if (S.active) delete S.active.restEnd; lock?.release(); lock = null; }
function beep() {
  navigator.vibrate?.([200, 100, 200]);
  if (!audio) return;
  [0, 0.25, 0.5].forEach((d) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d; o.frequency.value = 880; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.2); });
}
let shown = '';
export function restBar(onTrain) {
  const el = document.getElementById('rest'), a = S.active;
  const left = a?.restEnd ? Math.ceil((a.restEnd - Date.now()) / 1000) : 0;
  if (a?.restEnd && left <= 0) { if (left > -3) { beep(); toast('Rest is over.'); } stopRest(); save('active'); }
  const mode = left > 0 ? 'run' : a && !a.edit && a.ex.length && onTrain ? 'idle' : '';
  const key = mode + (mode === 'idle' ? S.rest : '');
  if (key !== shown) {
    shown = key;
    el.hidden = !mode;
    document.documentElement.style.setProperty('--rest', mode ? '56px' : '0px');
    el.innerHTML = mode === 'run' ? `<span>Rest</span><div class="row"><button data-act="restAdd" data-a="-15" aria-label="15 seconds less">−15</button><strong role="timer"></strong><button data-act="restAdd" data-a="15" aria-label="15 seconds more">+15</button><button data-act="restSkip">Skip</button></div>`
      : mode === 'idle' ? `<span>Rest after a set</span><div class="row"><button data-act="restSet" data-a="-15" aria-label="Shorten rest by 15 seconds">−15</button><strong>${clock(S.rest)}</strong><button data-act="restSet" data-a="15" aria-label="Extend rest by 15 seconds">+15</button></div>` : '';
  }
  if (mode === 'run') el.querySelector('strong').textContent = clock(left);
}
acts.restAdd = (b) => { S.active.restEnd += b.dataset.a * 1000; save('active'); R.rest(); };
acts.restSkip = () => { stopRest(); save('active'); R.rest(); };
acts.restSet = (b) => { S.rest = Math.min(600, Math.max(15, S.rest + +b.dataset.a)); save('rest'); R.rest(); };
