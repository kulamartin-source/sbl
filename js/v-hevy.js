// Exercises from Hevy: which exercise in SBL each Hevy name stands for, and changing it for all or some workouts.
import { S, putWorkouts, getEx } from './store.js';
import { hevyNames, moveSets, resolve, similar } from './hevy.js';
import { esc, plural, day, ICON, setText } from './util.js';
import { acts, changes, R, go, toast, pickExercise, targets, exText, pills, head } from './ui.js';
import { importButton } from './v-train.js';
import { thumb } from './anim.js';

const nameOf = (id) => getEx(id).name;
export const hevyLink = (key) => '#/hevy/' + encodeURIComponent(key);
// Where the import puts a name on its own. make is set when that exercise does not exist now.
const origin = (title) => resolve(title, S.custom);
const span = (hits) => (hits.length > 1 ? `${day(hits.at(-1).w.start)} to ${day(hits[0].w.start)}` : day(hits[0].w.start));

/* ---------- all names ---------- */
// Two columns: the Hevy name on the left, what it is in SBL on the right. A name the library does not know is empty there, the import only made an exercise so that its sets are not lost.
const isEmpty = (o) => { const [id] = o.ids, x = getEx(id); return o.ids.size === 1 && !!x.own && !x.base && id.startsWith('h-') && id === origin(o.title).id; };
const isMoved = (o) => o.ids.size > 1 || !o.ids.has(origin(o.title).id);
const inSbl = (id) => { const x = getEx(id); return x.own && x.base ? nameOf(x.base) : x.name; };
let fromList = false;
export function hevyList() {
  fromList = false;
  st = {};
  const l = hevyNames(S.workouts, nameOf).sort((a, b) => b.hits.length - a.hits.length);
  if (!l.length) return `${head('Exercises from Hevy', { back: '#/settings' })}<section class="card"><p class="soft">Nothing from Hevy is in the app yet. In Hevy: Profile, Settings, Export &amp; Import Data, Export Workouts.</p>${importButton('primary')}</section>`;
  const empty = l.filter(isEmpty), full = l.filter((o) => !isEmpty(o)), moved = l.some(isMoved);
  const right = (o) => {
    const key = esc(o.key), ids = [...o.ids], name = ids.map(inSbl).join(' and ');
    if (ids.length > 1) return `<a class="to more" href="${hevyLink(o.key)}" data-act="hevyOpen"><span>${ids.length} exercises<small>${esc(name)}</small></span>${ICON.next}</a>`;
    return isEmpty(o) ? `<button class="to soft-hot" data-act="hevySet" data-a="${key}" aria-label="Choose the SBL exercise for ${esc(o.title)}">Choose</button>`
      : `<button class="to" data-act="hevySet" data-a="${key}" aria-label="${esc(o.title)} is ${esc(name)} in SBL, change">${thumb(getEx(ids[0]))}<span>${esc(name)}${isMoved(o) ? '<small>Changed by you</small>' : ''}</span></button>`;
  };
  const table = (title, note, g) => (g.length ? `<h2 class="sec">${title}</h2><p class="small" style="padding:0 4px">${note}</p><div class="pairs"><div class="ph" aria-hidden="true"><span>Hevy</span><span>SBL</span></div>${g.map((o) => `<div><a class="hn" href="${hevyLink(o.key)}" data-act="hevyOpen"><b>${esc(o.title)}</b><span>${plural(o.hits.length, 'workout')}${ICON.next}</span></a>${right(o)}</div>`).join('')}</div>` : '');
  return `${head('Exercises from Hevy', { back: '#/settings', sub: `<p class="sub">${plural(l.length, 'name')} in Hevy</p>` })}
<p class="soft" style="padding:0 4px">Tap the right side to choose or change the exercise. The left side opens the workouts, there you can change only some of them.</p>
${table(`Empty, ${empty.length}`, 'SBL does not know these names. Choose an exercise, or leave them empty: they stay under the Hevy name and the muscle is guessed from it.', empty)}
${table(`Assigned, ${full.length}`, 'Matched by name or chosen by you.', full)}
${moved ? '<section class="card"><p class="soft">What you change here is only on this phone, the Hevy file does not have it. Save a backup when you are done.</p><button class="second" data-act="export">Save backup</button></section>' : ''}`;
}
acts.hevyOpen = () => { fromList = true; };
// The way back to what the import did with the name.
const asImported = (o, act, none) => { const from = origin(o.title); return `<button data-act="${act}" data-a="${none}"><i class="th none">${ICON.turn}</i><span><b>As it came from Hevy</b><span>${esc(from.make ? o.title : nameOf(from.id))}</span></span></button>`; };
const alike = (o) => { const ids = [...o.ids], x = getEx(ids[0]), not = ids.length > 1 ? [] : [ids[0], x.base], l = similar(o.title, x.p, not); return l.length ? l : similar(o.title, [], not); };
acts.hevySet = async (b) => {
  const o = find(b.dataset.a), sug = alike(o), back = isMoved(o);
  const id = await pickExercise(o.title, { first: getEx([...o.ids][0]).p[0] ?? '', top: `${sug.length ? `<div class="ghead">Similar names</div><div class="list">${sug.map((e) => `<button data-act="pickEx" data-a="${e.id}">${thumb(e)}${exText(e)}</button>`).join('')}</div>` : ''}${back ? `<div class="list" style="margin-top:12px">${asImported(o, 'pickEx', '*')}</div>` : ''}` });
  if (id && await move(o, new Set(o.hits.map((h) => h.w.id)), id === '*' ? '' : id)) R.render();
};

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
  const ids = [...o.ids], split = manyNow(o), n = o.hits.length;
  const count = (id) => o.hits.filter((h) => h.ex.some((e) => e.id === id)).length;
  const now = ids.map((id) => { const y = getEx(id); return `<a href="#/exercise/${esc(id)}">${thumb(y)}<span><b>${esc(y.name)}</b>${y.own && y.base ? `<span>Same movement as ${esc(nameOf(y.base))}</span>` : ''}<span>${esc(targets(y))}</span>${split ? `<span>${plural(count(id), 'workout')}</span>` : ''}</span>${ICON.next}</a>`; }).join('');
  const sug = alike(o), back = isMoved(o);
  return `${head(esc(o.title), { back: '#/hevy', sub: `<p class="sub">Name in Hevy, ${plural(n, 'workout')}, ${span(o.hits)}</p>` })}
<section class="card"><h2>In SBL it counts as</h2><div class="list in">${now}</div></section>
<section class="card" id="hevy-move"><h2>It was a different exercise</h2>${n > 1 ? pills('hevyScope', [['', `In all ${n} workouts`], ['some', 'Only in some']], st.some ? 'some' : '') : ''}
${st.some ? `<div class="two"><label>From<input type="date" data-chg="hevyFrom" value="${st.from}"></label><label>To<input type="date" data-chg="hevyTo" value="${st.to}"></label></div><p class="soft" id="hevy-n">${countOf(o)}</p>` : ''}
${sug.length || back ? `<p class="small">Similar names, tap to change it right away:</p><div class="list in">${sug.map((e) => `<button data-act="hevyMove" data-a="${e.id}">${thumb(e)}${exText(e)}</button>`).join('')}${back ? asImported(o, 'hevyMove', '') : ''}</div>` : ''}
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

acts.hevyPick = async () => { if (!chosen(find(st.key)).length) { toast('Tick at least one workout first.'); return; } const o = find(st.key), id = await pickExercise(o.title, { first: getEx([...o.ids][0]).p[0] ?? '' }); if (id) await some(id); };
acts.hevyMove = (b) => some(b.dataset.a);

// From the page of one name: the workouts chosen there.
async function some(id) {
  const o = find(st.key), ids = new Set(chosen(o).map((h) => h.w.id));
  if (!ids.size) { toast('Tick at least one workout first.'); return; }
  if (!(await move(o, ids, id))) return;
  st = fresh(o);
  if (ids.size < o.hits.length) { R.render(); scrollTo(0, 0); } else if (fromList) history.back(); else go('#/hevy');
}
// Moves the sets of a name in the workouts with these ids, without id back to where the import put them.
async function move(o, ids, id) {
  const from = id ? {} : origin(o.title), to = id || from.id, r = moveSets(S, o.key, to, ids, nameOf);
  if (!r.workouts.length) { toast(`${ids.size > 1 ? 'They already count' : 'It already counts'} as ${from.make?.name ?? nameOf(to)}.`); return false; }
  if (from.make) r.kv.custom = [...(r.kv.custom ?? S.custom), from.make];
  const old = r.workouts.map((w) => S.workouts.find((x) => x.id === w.id)), kv = Object.fromEntries(Object.keys(r.kv).map((k) => [k, S[k]]));
  await putWorkouts(r.workouts, r.kv);
  toast(`${plural(r.workouts.length, 'workout')} moved to ${nameOf(to)}.`, ['Undo', async () => { await putWorkouts(old, kv); R.render(); toast('Back as it was.'); }], 8000);
  return true;
}
