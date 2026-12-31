// Learning: muscles, fibres, leverage, verdicts and the exercise page.
import { S, save, getEx, allEx } from './store.js';
import { EXERCISES, norm } from './exercises.js';
import { MUSCLES, REGIONS, SOURCES, muscleOf, elbowVerdict } from './muscles.js';
import { CURLS, index, share, resistance } from './levers.js';
import { leverChart, resChart, armDrawing, tricepsChart, armBars, groupName, bars, trend, romChart } from './charts.js';
import { DRAW } from './draw.js';
import { esc, num, num1, plural, day, ICON, setText } from './util.js';
import { acts, inputs, changes, picks, R, search, starts, targets, regionOptions, baseOptions, exText, gripLine, chevron, ask, go, toast, jump, spy, pills, head, effort, setName } from './ui.js';
import { addToWorkout } from './v-train.js';
import { hevyLink } from './v-hevy.js';
import { hevyNames } from './hevy.js';
import { history, records, repMax, series, SERIES } from './stats.js';
import { thumb, player, toggle } from './anim.js';
import { fibreMap } from './body.js';
import { atlas, GROUPS, musclesOf } from './atlas.js';
import { topicList, topicLink, findTopics } from './v-know.js';

const pct = (v) => Math.round(v * 100) + ' %';
const exLink = (x) => `<a href="#/exercise/${esc(x.id)}">${thumb(x)}${exText(x)}${chevron}</a>`;
const muscleLink = (m) => `<a href="#/muscle/${m.id}"><span><b>${m.name}</b><span>${m.sub}</span></span>${chevron}</a>`;

/* ---------- overview ---------- */
let q = '', view = null;
function results() {
  if (!q.trim()) return `${jump([['l-mus', 'Muscles'], ['l-know', 'Know-how'], ['l-ex', 'Exercises']])}<section class="flow" id="l-mus" data-spy tabindex="-1" aria-label="Muscles">${view ? atlas(view) : atlas()}<div class="list">${(view ? musclesOf(view) : MUSCLES).map(muscleLink).join('')}</div></section>
<section class="flow" id="l-know" data-spy tabindex="-1"><h2 class="sec">Know-how</h2>${topicList()}</section><section class="flow" id="l-ex" data-spy tabindex="-1"><h2 class="sec">All exercises</h2><div class="list">${allEx().sort((a, b) => a.name.localeCompare(b.name, 'en')).map(exLink).join('')}</div></section>`;
  const words = norm(q).split(' ').filter(Boolean);
  const ms = MUSCLES.filter((m) => { const t = norm([m.name, m.sub, ...m.regions.map((r) => REGIONS[r]), ...m.actions.flat()].join(' ')); return words.every((w) => starts(t, w)); }), ts = findTopics(words), xs = search(q);
  if (!ms.length && !ts.length && !xs.length) return '<div class="list"><p class="empty">Nothing found. Try a muscle, a fibre group, a topic or another exercise name.</p></div>';
  return `${ms.length ? `<div class="list">${ms.map(muscleLink).join('')}</div>` : ''}${ts.length ? `<div class="list">${ts.map(topicLink).join('')}</div>` : ''}${xs.length ? `<div class="list">${xs.map(exLink).join('')}</div>` : ''}`;
}
export const learn = (part) => {
  view = GROUPS[part] ? part : null;
  return `${head('Learning')}<label><span class="sr">Search muscles, exercises or know-how</span><input type="search" data-inp="learnQ" value="${esc(q)}" placeholder="Muscle, exercise or topic" autocomplete="off" enterkeyhint="search"></label><div id="res" class="flow">${results()}</div>`;
};
inputs.learnQ = (i) => { q = i.value; document.getElementById('res').innerHTML = results(); spy(); };

/* ---------- interactive elbow chart ---------- */
const E = {};
const curlOf = (c) => CURLS.find((x) => x.id === E[c.muscle].id);
// For brachialis and brachioradialis the share of both together is used.
const part = (mu, a, grip) => (mu === 'bic' ? share('bic', a, grip) : 1 - share('bic', a, grip));
const avg = (mu, c) => (mu === 'bic' ? index('bic', c.tilt, c.grip) : 1 - index('bic', c.tilt, c.grip));
function elbow(c) {
  E[c.muscle] ??= { id: c.curls[0], angle: CURLS.find((x) => x.id === c.curls[0]).tilt };
  const cur = curlOf(c), a = E[c.muscle].angle, bic = c.muscle === 'bic';
  return `<section class="card"><h2>${bic ? 'Which exercise fits it best' : 'Which exercise fits them best'}</h2><p class="small">The percentage says how much of the leverage ${bic ? 'the biceps has' : 'these two muscles have together'} where the exercise is heavy.</p>
<div class="stack">${c.curls.map((id) => CURLS.find((x) => x.id === id)).map((x) => `<button class="pick" data-act="curl" data-a="${x.id}" data-b="${c.muscle}" aria-pressed="${x.id === cur.id}"><span><b>${x.name}</b><span>Hardest at ${x.tilt}°</span></span><em>${num1(avg(c.muscle, x) * 100)} %</em></button>`).join('')}</div>
<div class="lab2"><div id="eArm">${armDrawing(cur, a)}</div><div class="stack" style="gap:10px" id="eNum">${nums(c, cur, a)}</div></div>
<label style="font-weight:600;font-size:14px">Bend the elbow<input type="range" min="20" max="120" value="${a}" data-inp="angle" data-a="${c.muscle}"></label></section>
<section class="card"><h2>Leverage at the elbow</h2><div id="eLev">${leverChart(cur.grip, c.muscle, a)}</div><h2>Resistance: ${cur.name}</h2><div id="eRes">${resChart(cur.tilt, a)}</div><p class="small">Leverage is measured from 20 to 120°, Murray 1995, read off a chart. Resistance is calculated for a dumbbell.</p></section>
${verdict([`${cur.name}: ${elbowVerdict(c.muscle, cur)[0]}`, elbowVerdict(c.muscle, cur)[1]])}`;
}
const nums = (c, cur, a) => `<div><strong>${a}°</strong>elbow bend</div><div><strong style="color:var(--res)">${pct(resistance(cur.tilt, a))}</strong>of max. resistance</div><div><strong style="color:var(--hot)">${pct(part(c.muscle, a, cur.grip))}</strong>${c.muscle === 'bic' ? 'of leverage is the biceps' : 'of leverage is these two'}</div>`;
acts.curl = (b) => { E[b.dataset.b] = { id: b.dataset.a, angle: CURLS.find((x) => x.id === b.dataset.a).tilt }; R.render(); };
inputs.angle = (i) => {
  const mu = i.dataset.a, a = +i.value, c = { muscle: mu }, $ = (id) => document.getElementById(id);
  E[mu].angle = a;
  const cur = curlOf(c);
  $('eArm').innerHTML = armDrawing(cur, a); $('eNum').innerHTML = nums(c, cur, a); $('eLev').innerHTML = leverChart(cur.grip, mu, a); $('eRes').innerHTML = resChart(cur.tilt, a);
};

/* ---------- muscle ---------- */
const verdict = ([t, p]) => `<section class="card verdict"><h2>Verdict: ${esc(t)}</h2><p>${esc(p)}</p></section>`;
const chart = (c) => {
  if (c.type === 'elbow') return elbow(c);
  if (c.type === 'triceps') return `<section class="card"><h2>Triceps leverage at the elbow</h2>${tricepsChart()}<p class="small">Elbow bend runs left to right. Leverage is largest with an almost straight arm, Murray 1995, read off a chart.</p></section>`;
  if (c.type === 'growth') return `<section class="card"><h2>${esc(c.title)}</h2>${c.rows ? bars(c.rows, Math.max(...c.rows.map((r) => r[1])), c.unit) : ''}${c.text ? `<p class="soft">${esc(c.text)}</p>` : ''}</section>`;
  const key = c.type === 'hip' ? 'hip' : c.group;
  return `<section class="card"><h2>Largest leverage: ${groupName(key).toLowerCase()}</h2>${armBars(key, c.focus)}<p class="small">${c.type === 'hip' ? 'As the hip bends, gluteus maximus loses leverage. The hamstrings gain it up to 35° and adductor magnus up to 75°, then it drops. Németh 1985.' : 'Average of several studies, Hik and Ackland 2019.'}</p>${c.note ? `<p class="soft">${esc(c.note)}</p>` : ''}</section>`;
};
const MANY = new Set(['ramena', 'lats', 'flexory', 'predlokti', 'kvadriceps', 'hamstringy', 'hyzde', 'adduktory', 'kycel', 'lytka', 'bricho', 'vzprimovace']);
export function muscle(id) {
  const m = MUSCLES.find((x) => x.id === id);
  if (!m) return learn();
  const best = new Set(m.fibres.flatMap((f) => f[2])), more = [...EXERCISES, ...S.custom.map((c) => getEx(c.id))].filter((x) => !best.has(x.id) && x.p.some((r) => m.regions.includes(r)));
  return `${head(m.name, { back: '#/learning' })}
<section class="card"><h2>${MANY.has(id) ? 'What they do' : 'What it does'}</h2>${m.lead ? `<p class="soft">${esc(m.lead)}</p>` : ''}<dl class="facts">${m.actions.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></section>
<section class="card"><h2>${MANY.has(id) ? 'How to isolate them' : 'How to isolate it'}</h2>${m.fibres.map(([r, act, xs]) => `<div class="fib">${fibreMap(r, m.regions, REGIONS[r])}<h3>${REGIONS[r]}</h3><p class="small">${esc(act)}</p><div class="chips best">${xs.map((x) => `<a href="#/exercise/${x}">${esc(getEx(x).name)}</a>`).join('')}</div></div>`).join('')}<p class="small">The first choice is light.</p></section>
${m.charts.map(chart).join('')}
${m.verdict ? verdict(m.verdict()) : ''}
${m.extra ? `<section class="card"><h2>${esc(m.extra[0])}</h2><p class="soft">${esc(m.extra[1])}</p></section>` : ''}
<section class="card"><h2>How much to trust this</h2><dl class="facts">${m.trust.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>${m.src.length ? `<div class="links">${m.src.map((s) => `<a href="${SOURCES[s][1]}" target="_blank" rel="noopener">${SOURCES[s][0]}</a>`).join('')}</div><p class="small">The studies were found through PubMed${m.src.includes('farias') ? ', the preprint on Research Square' : ''}.</p>` : ''}</section>
${more.length ? `<h2 class="sec">More exercises</h2><div class="list">${more.map(exLink).join('')}</div>` : ''}`;
}

/* ---------- exercise ---------- */
let exId = '', kind = 'e1rm', span = 'all', sel = -1, many = false;
const UNIT = { e1rm: 'kg', kg: 'kg', set: 'kg', session: 'kg', reps: 'reps', sec: 's' };
const when = (r) => `<a href="#/t/${esc(r.id)}">${day(r.t)}</a>`;
function recordsCard(id) {
  const h = history(S.workouts, id), r = records(h), keys = Object.keys(SERIES).filter((k) => series(h, k).length && (k !== 'reps' || !r.kg || k === kind) && (k !== 'sec' || r.sec));
  if (!keys.length) return '';
  if (!keys.includes(kind)) kind = keys[0];
  const since = span === 'all' ? 0 : Date.now() - span * 86400000;
  let pts = series(h, kind).filter((p) => p.t >= since);
  const none = !pts.length;
  if (none) pts = series(h, kind).slice(-1);
  const i = sel < 0 || sel >= pts.length ? pts.length - 1 : sel, rm = repMax(h);
  const rows = [r.kg && ['Heaviest weight', setText(r.kg.s), r.kg], r.e1rm && ['Best estimated 1RM', `${num1(r.e1rm.v)} kg`, r.e1rm], r.set && ['Best set', `${setText(r.set.s)}, ${num(r.set.v)} kg`, r.set], r.session && ['Most volume in a workout', `${num(r.session.v)} kg`, r.session], !r.kg && r.reps && ['Most reps in a set', num(r.reps.v), r.reps], r.sec && ['Longest set', `${num(r.sec.v)} s`, r.sec]].filter(Boolean);
  return `<section class="card" id="x-rec" data-spy tabindex="-1"><h2>Records</h2><table class="hist">${rows.map(([n, v, x]) => `<tr><td>${n}</td><td>${v}<br>${when(x)}</td></tr>`).join('')}</table>
${pills('exKind', keys.map((k) => [k, SERIES[k][0]]), kind)}<p><strong class="big">${num1(pts[i].v)} ${UNIT[kind]}</strong> <span class="soft">${day(pts[i].t)}${none ? ', nothing newer in this range' : ''}</span></p><div>${trend(pts, i, 'exercise')}</div>${pills('exSpan', [[90, '3 months'], [365, 'Year'], ['all', 'All']], span)}
${rm.length > 1 ? `<h3>Heaviest weight by reps</h3><table class="hist">${rm.map((x) => `<tr><td>${plural(x.reps, 'rep')}</td><td>${num(x.kg)} kg</td><td>${when(x)}</td></tr>`).join('')}</table>` : ''}</section>`;
}
const fromHevy = (id) => {
  const l = hevyNames(S.workouts, (x) => getEx(x).name).filter((o) => o.ids.has(id));
  return l.length ? `<p class="soft">In Hevy it was ${l.map((o) => `<a href="${hevyLink(o.key)}">${esc(o.title)}</a>`).join(', ')}. Tap the name if it was really a different exercise.</p>` : '';
};
function historyCard(id) {
  const h = history(S.workouts, id).reverse(), l = many ? h : h.slice(0, 8);
  if (!h.length) return '';
  return `<section class="card" id="x-hist" data-spy tabindex="-1"><h2>History</h2><p class="small">Done ${plural(h.length, 'time')}, first on ${day(h.at(-1).t)}.</p>${fromHevy(id)}${l.map((x) => { let no = 0; return `<div class="ses"><h3><a href="#/t/${esc(x.w.id)}">${esc(x.w.name)}</a><span>${day(x.t)}</span></h3><table class="hist">${x.sets.map((s) => { if (!s.warm) no++; return `<tr><td>${setName(s, no)}</td><td>${effort(s)}</td><td>${setText(s)}</td></tr>`; }).join('')}</table></div>`; }).join('')}${l.length < h.length ? `<button class="second" data-act="exMany">Show all ${num(h.length)}</button>` : ''}</section>`;
}
acts.exKind = (b) => { kind = b.dataset.a; sel = -1; R.render(); };
acts.exSpan = (b) => { span = b.dataset.a === 'all' ? 'all' : +b.dataset.a; sel = -1; R.render(); };
acts.exMany = () => { many = true; R.render(); };
picks.exercise = (k) => { if (k === sel) return; sel = k; document.getElementById('x-rec').outerHTML = recordsCard(exId); };
const PEAK = { 'pec-clav': 'Upper chest', 'pec-cost': 'Lower chest', 'delt-ant': 'Front delt', 'delt-mid': 'Side delt', 'lat-thor': 'Lats' };
const romCard = (x) => (x.rom ? `<section class="card"><h2>Which part of the movement</h2><p class="soft">The arm goes from ${x.rom.from}° to ${x.rom.to}°.</p>${romChart(x.rom, x.rom.peaks.map(([r, a]) => [PEAK[r], a, x.p.includes(r)]))}<div class="key"><span><i class="hot"></i>This version</span>${x.rom.hard ? '<span><i class="res"></i>Hardest part</span>' : ''}<span><b></b>Largest leverage</span></div><p class="small">${x.rom.note ? esc(x.rom.note) + ' ' : ''}Leverage was measured up to 120° on cadavers, nobody has compared how the versions grow the muscle.</p></section>` : '');
export function exercise(id) {
  const x = getEx(id);
  if (x.missing) return head('Exercise not found', { back: '#/learning' });
  if (exId !== id) { exId = id; sel = -1; many = false; span = 'all'; }
  const rel = x.own && x.base ? getEx(x.base) : null, rec = recordsCard(id), hist = historyCard(id);
  const ms = [...new Set(x.p.map((r) => muscleOf[r]).filter(Boolean))], tk = 'https://www.tiktok.com/search?q=' + encodeURIComponent((x.name + ' exercise').replace(/[()]/g, ''));
  return `${head(esc(x.name), { back: '#/learning', links: hist && jump([['x-how', 'How to'], ...(rec ? [['x-rec', 'Records']] : []), ['x-hist', 'History']]), sub: `<p class="sub">${esc(targets(x))} ${gripLine(x)}</p>${rel?.grip ? '<button class="link" data-act="toEdit" style="margin-top:8px">Not your grip? Change it</button>' : ''}` })}
${rel?.pair ? `<div class="stack"><div class="seg" role="group" aria-label="The version you do">${[rel, getEx(rel.pair[0])].sort((a, b) => (a.label > b.label ? 1 : -1)).map((v) => `<button data-act="setBase" data-a="${esc(id)}" data-b="${v.id}" aria-pressed="${v.id === rel.id}">${v.label}</button>`).join('')}</div><p class="small" style="padding:0 4px">Pick the version you do. It sets the muscles for all your sets of this exercise.</p></div>` : ''}${x.pair ? `<div class="seg" role="group" aria-label="Exercise version">${[x, getEx(x.pair[0])].sort((a, b) => (a.label > b.label ? 1 : -1)).map((v) => `<a href="#/exercise/${v.id}" data-act="swap"${v.id === id ? ' aria-current="page"' : ''}>${v.label}</a>`).join('')}</div>` : ''}
${player(x)}
<section class="card" id="x-how" data-spy tabindex="-1">${x.draw ? DRAW[x.draw] : ''}${x.act ? `<h2>${esc(x.act)}</h2>` : ''}${x.why ? `<p class="soft">${esc(x.why)}</p>` : '<p class="soft">Custom exercise. You can write the setup into the note below.</p>'}${x.hard ? `<p class="small">Resistance: ${esc(x.hard)}.</p>` : ''}${x.eq ? `<p class="small">Equipment: ${esc(x.eq)}</p>` : ''}${x.basis ? `<p class="small">Based on: ${esc(x.basis)}</p>` : ''}${ms.length ? `<div class="chips">${ms.map((m) => `<a href="#/muscle/${m.id}">Leverage and verdict: ${m.name}</a>`).join('')}</div>` : ''}</section>
${romCard(x)}${x.steps.length ? `<section class="card"><h2>How to, step by step</h2>${rel ? `<p class="small">Taken from the related exercise <a href="#/exercise/${rel.id}">${esc(rel.name)}</a>, details may differ.</p>` : ''}<ol>${x.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><p class="err"><strong>Common mistake:</strong> ${esc(x.err)}</p>${x.note ? `<p class="small">${esc(x.note)}</p>` : ''}</section>` : ''}
<section class="card"><label for="note"><h2>My settings</h2></label><input id="note" data-inp="note" data-a="${esc(id)}" value="${esc(S.notes[id] ?? '')}" maxlength="200" placeholder="For example pulley 14, cuff 2nd hole" autocomplete="off"><p class="small">Shown with the exercise in every workout.${/cable/.test(x.eq ?? '') ? ' <a href="#/know/cables">Where to put the pulley</a>' : ''}</p></section>
<button class="primary" data-act="addEx" data-a="${esc(id)}">${S.active ? 'Add to the workout in progress' : 'Start a workout with this exercise'}</button>
${rec}${hist}
<section class="card"><h2>Videos${x.src ? ' and sources' : ''}</h2><div class="links">${(x.src ?? []).map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}<a href="${esc(tk)}" target="_blank" rel="noopener">Search ${esc(x.name)} on TikTok</a></div><p class="small">${player(x) ? 'Animation rendered for SBL from the <a href="https://www.z-anatomy.com" target="_blank" rel="noopener">Z-Anatomy</a> model (BodyParts3D), licence <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.' : ''}</p></section>
${x.own ? `<section class="card" id="edit"><h2>Edit custom exercise</h2><label>Name<input data-inp="cName" data-a="${esc(id)}" value="${esc(x.name)}" maxlength="80" autocomplete="off"></label><label>Same movement as<select data-chg="cBase" data-a="${esc(id)}">${baseOptions(x.base)}</select></label><p class="small">Sets the grip, muscles and how to. Pick the version you really do, for example the wide or the narrow row.</p><label>Main muscle<select data-chg="cReg" data-a="${esc(id)}">${regionOptions(S.custom.find((c) => c.id === id).p?.[0] ?? '', rel ? 'Same as ' + rel.name : 'Not set')}</select></label>${S.workouts.some((w) => w.ex.some((e) => e.id === id)) ? '' : `<button class="danger" data-act="cDel" data-a="${esc(id)}">Delete exercise</button>`}</section>` : ''}`;
}
inputs.note = (i) => { const v = i.value.trim(); if (v) S.notes[i.dataset.a] = v; else delete S.notes[i.dataset.a]; save('notes'); };
acts.anim = toggle;
acts.toEdit = () => document.getElementById('edit').scrollIntoView({ block: 'center' });
acts.addEx = (b) => addToWorkout(b.dataset.a);
acts.swap = (b, e) => { e.preventDefault(); R.swap = true; location.replace(b.getAttribute('href')); };
const own = (el) => S.custom.find((c) => c.id === el.dataset.a);
inputs.cName = (i) => { if (i.value.trim()) { own(i).name = i.value.trim(); save('custom'); } };
changes.cReg = (s) => { const c = own(s); if (s.value) c.p = [s.value]; else delete c.p; save('custom'); R.render(); toast('Muscle saved.'); };
changes.cBase = (s) => { const c = own(s); if (s.value) { c.base = s.value; delete c.p; } else { c.p = [...getEx(c.id).p]; delete c.base; } c.fixed = 1; save('custom'); R.render(); toast('Exercise saved.'); };
acts.setBase = (b) => { const c = own(b); if (c.base === b.dataset.b) return; c.base = b.dataset.b; delete c.p; c.fixed = 1; save('custom'); R.render(); toast('Exercise saved.'); };
acts.cDel = async (b) => {
  const id = b.dataset.a;
  if (S.active?.ex.some((e) => e.id === id) || S.routines.some((r) => r.ex.some((e) => e.id === id))) { toast('The exercise is in a routine or workout. Remove it there first.'); return; }
  if (await ask('Delete exercise?', 'It is in no workout, so you will not lose any history.', 'Delete exercise', true)) { S.custom = S.custom.filter((c) => c.id !== id); save('custom'); go('#/learning'); }
};
export { num };
