// Exercises from Hevy: which exercise in SBL each Hevy name stands for, and changing it for all or some workouts.
import { S, putWorkouts, getEx } from './store.js';
import { hevyNames, moveSets, resolve, similar } from './hevy.js';
import { esc, plural, day, ICON, setText } from './util.js';
import { acts, changes, R, go, toast, pickExercise, targets, regionOptions, exText, pills, head } from './ui.js';
import { importButton } from './v-train.js';
import { thumb } from './anim.js';

const nameOf = (id) => getEx(id).name;
export const hevyLink = (key) => '#/hevy/' + encodeURIComponent(key);
// Where the import puts a name on its own. make is set when that exercise does not exist now.
const origin = (title) => resolve(title, S.custom);
const span = (hits) => (hits.length > 1 ? `${day(hits.at(-1).w.start)} to ${day(hits[0].w.start)}` : day(hits[0].w.start));

/* ---------- all names ---------- */
let fromList = false;
export function hevyList() {
  fromList = false;
  st = {};
  const l = hevyNames(S.workouts, nameOf).sort((a, b) => b.hits.length - a.hits.length);
  if (!l.length) return `${head('Exercises from Hevy', { back: '#/settings' })}<section class="card"><p class="soft">Nothing from Hevy is in the app yet. In Hevy: Profile, Settings, Export &amp; Import Data, Export Workouts.</p>${importButton('primary')}</section>`;
  const groups = { own: [], same: [], moved: [] };
  l.forEach((o) => { const [id] = o.ids, x = getEx(id); groups[o.ids.size > 1 || id !== origin(o.title).id ? 'moved' : x.own && !x.base ? 'own' : 'same'].push(o); });
  const row = (o, text) => { const x = getEx([...o.ids][0]); return `<a href="${hevyLink(o.key)}" data-act="hevyOpen">${thumb(x)}<span><b>${esc(o.title)}</b><span>${text(x, o)}</span><span>${plural(o.hits.length, 'workout')}, last ${day(o.hits[0].w.start)}</span></span>${ICON.next}</a>`; };
  const group = (k, title, note, text) => (groups[k].length ? `<h2 class="sec">${title}</h2><p class="small" style="padding:0 4px">${note}</p><div class="list">${groups[k].map((o) => row(o, text)).join('')}</div>` : '');
  return `${head('Exercises from Hevy', { back: '#/settings', sub: `<p class="sub">${plural(l.length, 'name')} in Hevy</p>` })}
<p class="soft" style="padding:0 4px">Tap one that was really a different exercise and pick the right one. Its sets, records and charts move there.</p>
${group('own', 'Not in the library', 'SBL has no exercise with this name, so it made one with a guessed muscle.', (x) => esc(targets(x)))}
${group('same', 'Matched by name', 'The bold name is from Hevy, under it is what SBL takes it for.', (x) => esc(x.own ? nameOf(x.base) : x.name))}
${group('moved', 'Changed by you', 'The bold name is from Hevy, under it is what you changed it to.', (x, o) => esc([...o.ids].map(nameOf).join(' and ')))}
${groups.moved.length ? '<section class="card"><p class="soft">What you change here is only on this phone, the Hevy file does not have it. Save a backup when you are done.</p><button class="second" data-act="export">Save backup</button></section>' : ''}`;
}
acts.hevyOpen = () => { fromList = true; };

/* ---------- one name ---------- */
let st = {};
const fresh = (o) => ({ key: o.key, some: false, from: iso(o.hits.at(-1).w.start), to: iso(o.hits[0].w.start), off: new Set() });
const find = (key) => hevyNames(S.workouts, nameOf).find((o) => o.key === key);
const iso = (t) => new Date(t).toLocaleDateString('sv-SE');
const inRange = (h) => { const d = iso(h.w.start); return d >= st.from && d <= st.to; };
const chosen = (o) => (st.some ? o.hits.filter((h) => inRange(h) && !st.off.has(h.w.id)) : o.hits);
const setsOf = (h) => h.ex.flatMap((e) => e.sets).map((s) => (s.warm ? 'W ' : '') + setText(s)).join(', ');

const manyNow = (o) => o.ids.size > 1;
const line = (o, h) => `<b>${day(h.w.start)}</b><span>${esc(setsOf(h))}</span>${manyNow(o) ? `<span>${esc([...new Set(h.ex.map((e) => nameOf(e.id)))].join(' and '))}</span>` : ''}`;
const countOf = (o) => `<strong>${plural(chosen(o).length, 'workout')}</strong> will change. Untick below those that stay as they are.`;
const ticks = (o) => o.hits.filter(inRange).map((h) => `<div><label><input type="checkbox" data-chg="hevyTick" data-a="${esc(h.w.id)}"${st.off.has(h.w.id) ? '' : ' checked'}><span>${line(o, h)}</span></label></div>`).join('') || '<p class="empty">No workout between these two days.</p>';

export function hevyOne(key) {
  const o = find(key);
  if (!o) return head('Exercise not found', { back: '#/hevy' });
  if (st.key !== key) st = fresh(o);
  const ids = [...o.ids], split = manyNow(o), n = o.hits.length, from = origin(o.title), x = getEx(ids[0]);
  const count = (id) => o.hits.filter((h) => h.ex.some((e) => e.id === id)).length;
  const now = ids.map((id) => { const y = getEx(id); return `<a href="#/exercise/${esc(id)}">${thumb(y)}<span><b>${esc(y.name)}</b>${y.own && y.base ? `<span>Same movement as ${esc(nameOf(y.base))}</span>` : ''}<span>${esc(targets(y))}</span>${split ? `<span>${plural(count(id), 'workout')}</span>` : ''}</span>${ICON.next}</a>`; }).join('');
  const sug = similar(o.title, x.p, split ? [] : [ids[0], x.base]), back = split || ids[0] !== from.id;
  return `${head(esc(o.title), { back: '#/hevy', sub: `<p class="sub">Name in Hevy, ${plural(n, 'workout')}, ${span(o.hits)}</p>` })}
<section class="card"><h2>In SBL it counts as</h2><div class="list in">${now}</div>${!split && x.own && !x.base ? `<label>Main muscle<select data-chg="cReg" data-a="${esc(ids[0])}">${regionOptions(S.custom.find((c) => c.id === ids[0])?.p?.[0] ?? '', 'Not set')}</select></label>` : ''}</section>
<section class="card" id="hevy-move"><h2>It was a different exercise</h2>${n > 1 ? pills('hevyScope', [['', `In all ${n} workouts`], ['some', 'Only in some']], st.some ? 'some' : '') : ''}
${st.some ? `<div class="two"><label>From<input type="date" data-chg="hevyFrom" value="${st.from}"></label><label>To<input type="date" data-chg="hevyTo" value="${st.to}"></label></div><p class="soft" id="hevy-n">${countOf(o)}</p>` : ''}
${sug.length || back ? `<p class="small">Similar names, tap to change it right away:</p><div class="list in">${sug.map((e) => `<button data-act="hevyMove" data-a="${e.id}">${thumb(e)}${exText(e)}</button>`).join('')}${back ? `<button data-act="hevyMove" data-a=""><i class="th none">${ICON.turn}</i><span><b>As it came from Hevy</b><span>${esc(from.make ? o.title : nameOf(from.id))}</span></span></button>` : ''}</div>` : ''}
<button class="primary" data-act="hevyPick">Find the right exercise</button><p class="small">Routines and later imports follow the newest workout with this name.</p></section>
<h2 class="sec">Workouts with it</h2>
${st.some ? `<div class="list order ticks" id="hevy-l">${ticks(o)}</div>`
    : `<div class="list">${o.hits.slice(0, 6).map((h) => `<a href="#/t/${esc(h.w.id)}"><span>${line(o, h)}</span>${ICON.next}</a>`).join('')}</div>${n > 6 ? '<button class="second" data-act="hevyScope" data-a="some">Show all and choose some</button>' : ''}`}`;
}
acts.hevyScope = (b) => { st.some = !!b.dataset.a; R.render(); };
// Only the count and the list change. A date field replaced under an open calendar would close it on the iPhone.
const recount = (list) => { const o = find(st.key); document.getElementById('hevy-n').innerHTML = countOf(o); if (list) document.getElementById('hevy-l').innerHTML = ticks(o); };
// A cleared date means the first or the last workout.
changes.hevyFrom = (i) => { st.from = i.value || fresh(find(st.key)).from; recount(true); };
changes.hevyTo = (i) => { st.to = i.value || fresh(find(st.key)).to; recount(true); };
changes.hevyTick = (i) => { if (i.checked) st.off.delete(i.dataset.a); else st.off.add(i.dataset.a); recount(); };

acts.hevyPick = async () => { if (!chosen(find(st.key)).length) { toast('Tick at least one workout first.'); return; } const id = await pickExercise('What was it really?'); if (id) await move(id); };
acts.hevyMove = (b) => move(b.dataset.a);

async function move(id) {
  const o = find(st.key), ids = new Set(chosen(o).map((h) => h.w.id));
  if (!ids.size) { toast('Tick at least one workout first.'); return; }
  const from = id ? {} : origin(o.title), to = id || from.id, r = moveSets(S, o.key, to, ids, nameOf);
  if (!r.workouts.length) { toast(`${ids.size > 1 ? 'They already count' : 'It already counts'} as ${from.make?.name ?? nameOf(to)}.`); return; }
  if (from.make) r.kv.custom = [...(r.kv.custom ?? S.custom), from.make];
  const old = r.workouts.map((w) => S.workouts.find((x) => x.id === w.id)), kv = Object.fromEntries(Object.keys(r.kv).map((k) => [k, S[k]]));
  await putWorkouts(r.workouts, r.kv);
  const all = ids.size === o.hits.length;
  st = fresh(o);
  toast(`${plural(r.workouts.length, 'workout')} moved to ${nameOf(to)}.`, ['Undo', async () => { await putWorkouts(old, kv); R.render(); toast('Back as it was.'); }], 8000);
  if (!all) { R.render(); scrollTo(0, 0); } else if (fromList) history.back(); else go('#/hevy');
}
