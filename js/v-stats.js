// Progress pieces: weekly bars, calendar, body measurements, a year in numbers.
import { S, save, getEx } from './store.js';
import { METRICS, buckets, streak, review } from './stats.js';
import { columns, trend } from './charts.js';
import { MUSCLES, REGIONS, muscleOf } from './muscles.js';
import { thumb } from './anim.js';
import { esc, num, num1, parseNum, plural, day, date, ICON } from './util.js';
import { acts, picks, R, dialog, ask, toast, chevron, pills } from './ui.js';

export const hours = (min) => (min < 60 ? `${num(min)} min` : `${num(Math.floor(min / 60))} h${min % 60 ? ` ${Math.round(min % 60)} min` : ''}`);
export const weight = (kg) => (kg >= 10000 ? `${num1(kg / 1000)} t` : `${num(Math.round(kg))} kg`);
const show = { min: hours, kg: weight, reps: (v) => plural(Math.round(v), 'rep'), sets: (v) => plural(v, 'set') };

/* ---------- weekly bars ---------- */
let metric = 'min', range = 13, sel = -1;
const RANGES = [[13, '3 months'], [26, '6 months'], [52, 'Year'], ['all', 'All']];
export function activityCard() {
  const { unit, rows } = buckets(S.workouts, range, metric), i = sel < 0 || sel >= rows.length ? rows.length - 1 : sel, r = rows[i], last = i === rows.length - 1;
  const name = (o) => (unit === 'week' ? `${date(o.from, { day: 'numeric', month: 'short' })} to ${date(o.to - 1, { day: 'numeric', month: 'short' })}` : unit === 'month' ? date(o.from, { month: 'long', year: 'numeric' }) : String(new Date(o.from).getFullYear()));
  const end = (o) => date(o.from, unit === 'week' ? { day: 'numeric', month: 'short' } : unit === 'month' ? { month: 'short', year: '2-digit' } : { year: 'numeric' });
  // Hours read better than thousands of minutes.
  const plot = metric === 'min' ? rows.map((o) => ({ v: o.v / 60 })) : rows, done = rows.slice(0, -1).filter((o, k) => k >= rows.findIndex((x) => x.n)), avg = done.length ? done.reduce((a, o) => a + o.v, 0) / done.length : 0;
  return `<section class="card" id="p-weeks" data-spy tabindex="-1"><h2>${METRICS[metric][0]} per ${unit}</h2>${pills('metric', Object.entries(METRICS).map(([k, [n]]) => [k, n]), metric)}
<p><strong class="big">${show[metric](r.v)}</strong> <span class="soft">${last ? `this ${unit}` : name(r)}, ${plural(r.n, 'workout')}</span></p>
<div id="weeks">${columns(plot, i, [end(rows[0]), last || rows.length < 2 ? (unit === 'week' ? 'this week' : end(rows.at(-1))) : end(rows.at(-1))], 'weeks', `${METRICS[metric][0]} per ${unit}, average ${show[metric](Math.round(avg))}`)}</div>
${pills('range', RANGES, range)}<p class="small">${metric === 'min' ? 'Axis in hours. ' : metric === 'kg' ? 'Weight times reps, axis in kg. ' : ''}Average ${show[metric](Math.round(avg))} per ${unit}. ${metric === 'min' ? '' : 'Warm-ups do not count. '}Slide your finger over the bars.</p></section>`;
}
acts.metric = (b) => { metric = b.dataset.a; R.render(); };
acts.range = (b) => { range = b.dataset.a === 'all' ? 'all' : +b.dataset.a; sel = -1; R.render(); };
picks.weeks = (k) => { if (k === sel) return; sel = k; document.getElementById('p-weeks').outerHTML = activityCard(); };

/* ---------- calendar ---------- */
let month = 0;
export function calendarCard() {
  const n = new Date(), a = new Date(n.getFullYear(), n.getMonth() + month, 1), len = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate(), pad = (a.getDay() + 6) % 7, by = new Map();
  for (const w of S.workouts) { const d = new Date(w.start); if (d.getFullYear() === a.getFullYear() && d.getMonth() === a.getMonth()) by.set(d.getDate(), [...(by.get(d.getDate()) ?? []), w]); }
  const s = streak(S.workouts), cells = Array.from({ length: len }, (_, i) => {
    const l = by.get(i + 1), today = !month && i + 1 === n.getDate() ? ' today' : '';
    return l ? `<a class="d on${today}" href="#/t/${esc(l.at(-1).id)}" aria-label="${date(new Date(a.getFullYear(), a.getMonth(), i + 1), { day: 'numeric', month: 'long' })}: ${esc(l.map((w) => w.name).join(', '))}">${i + 1}</a>` : `<span class="d${today}">${i + 1}</span>`;
  });
  return `<section class="card" id="p-cal" data-spy tabindex="-1"><h2>Calendar</h2><div class="week"><button data-act="month" data-a="-1" aria-label="Previous month">${ICON.back}</button><strong>${date(a, { month: 'long', year: 'numeric' })}</strong><button data-act="month" data-a="1" aria-label="Next month"${month < 0 ? '' : ' disabled'}>${ICON.next}</button></div>
<div class="cal">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => `<span class="h">${d}</span>`).join('')}${pad ? `<span style="grid-column:span ${pad}"></span>` : ''}${cells.join('')}</div>
<dl class="nums"><div><dd>${num([...by.values()].flat().length)}</dd><dt>this month</dt></div><div><dd>${num(s.now)}</dd><dt>${s.now === 1 ? 'week' : 'weeks'} in a row</dt></div><div><dd>${num(s.best)}</dd><dt>longest streak</dt></div></dl><p class="small">A streak counts weeks with at least one workout. Tap a day to open it.</p></section>`;
}
acts.month = (b) => { month = Math.min(0, month + +b.dataset.a); R.render(); };

/* ---------- body ---------- */
const BODY = [['weight', 'Body weight', 'kg'], ['fat', 'Body fat', '%'], ['shoulders', 'Shoulders', 'cm'], ['chest', 'Chest', 'cm'], ['waist', 'Waist', 'cm'], ['hips', 'Hips', 'cm'], ['arm', 'Upper arm', 'cm'], ['forearm', 'Forearm', 'cm'], ['thigh', 'Thigh', 'cm'], ['calf', 'Calf', 'cm'], ['neck', 'Neck', 'cm']];
let part = 'weight', bsel = -1;
export function bodyCard() {
  const have = BODY.filter(([k]) => S.body.some((b) => b[k] != null));
  if (!have.length) return '<section class="card" id="p-body" data-spy tabindex="-1"><h2>Body measurements</h2><p class="soft">Weigh or measure yourself now and then and you will see here how it changes.</p><button class="second" data-act="bodyAdd">Add measurement</button></section>';
  if (!have.some(([k]) => k === part)) part = have[0][0];
  const [, name, unit] = BODY.find(([k]) => k === part), l = S.body.filter((b) => b[part] != null).sort((a, b) => (a.d < b.d ? -1 : 1)), pts = l.map((b) => ({ t: new Date(b.d + 'T12:00').getTime(), v: b[part] })), i = bsel < 0 || bsel >= pts.length ? pts.length - 1 : bsel, diff = pts[i].v - pts[0].v;
  return `<section class="card" id="p-body" data-spy tabindex="-1"><h2>Body measurements</h2>${have.length > 1 ? pills('part', have.map(([k, n]) => [k, n]), part) : ''}
<p><strong class="big">${num1(pts[i].v)} ${unit}</strong> <span class="soft">${have.length > 1 ? '' : name.toLowerCase() + ', '}${day(pts[i].t)}${i ? `, ${diff > 0 ? '+' : diff < 0 ? '−' : ''}${num1(Math.abs(diff))} ${unit} since ${day(pts[0].t)}` : ''}</span></p>${pts.length > 1 ? `<div id="body">${trend(pts, i, 'body')}</div>` : ''}
<div class="list in">${[...S.body].sort((a, b) => (a.d < b.d ? 1 : -1)).slice(0, 4).map((b) => `<button data-act="bodyAdd" data-a="${b.d}"><span><b>${day(new Date(b.d + 'T12:00'))}</b><span>${BODY.filter(([k]) => b[k] != null).map(([k, n, u]) => `${n.toLowerCase()} ${num1(b[k])} ${u}`).join(', ')}</span></span>${chevron}</button>`).join('')}</div><button class="second" data-act="bodyAdd">Add measurement</button></section>`;
}
acts.part = (b) => { part = b.dataset.a; bsel = -1; R.render(); };
picks.body = (k) => { if (k === bsel) return; bsel = k; document.getElementById('p-body').outerHTML = bodyCard(); };
acts.bodyAdd = async (b) => {
  const old = S.body.find((x) => x.d === b.dataset.a), today = new Date().toLocaleDateString('sv-SE');
  const { el, closed } = dialog(`<form method="dialog" class="stack"><h2>${old ? 'Edit measurement' : 'Add measurement'}</h2><label>Date<input type="date" name="d" required max="${today}" value="${old?.d ?? today}"></label><div class="two">${BODY.map(([k, n, u]) => `<label>${n}, ${u}<input name="${k}" inputmode="decimal" autocomplete="off" value="${old?.[k] != null ? String(old[k]) : ''}"></label>`).join('')}</div><p class="small">Fill in only what you measured.</p>${old ? '<button type="button" class="danger" data-act="closeDialog" data-a="del">Delete measurement</button>' : ''}<div class="row"><button type="button" class="second" data-act="closeDialog">Cancel</button><button class="primary" value="ok">Save</button></div></form>`, { label: 'Measurement' });
  const f = el.querySelector('form');
  // The dialog stays open until every number can be read.
  f.addEventListener('submit', (e) => { const bad = BODY.map(([k]) => f.elements[k]).find((i) => i.value.trim() && !parseNum(i.value)); if (bad) { e.preventDefault(); bad.classList.add('bad'); bad.focus(); } });
  const how = await closed;
  if (how === 'del') { if (await ask('Delete measurement?', 'It disappears from the chart too.', 'Delete measurement', true)) { S.body = S.body.filter((x) => x !== old); await save('body'); R.render(); } return; }
  if (how !== 'ok') return;
  const row = { d: f.elements.d.value };
  BODY.forEach(([k]) => { const v = parseNum(f.elements[k].value); if (v) row[k] = v; });
  if (Object.keys(row).length < 2) { toast('Nothing was filled in.'); return; }
  const same = S.body.find((x) => x.d === row.d && x !== old);
  S.body = [...S.body.filter((x) => x !== old && x !== same), { ...same, ...row }];
  bsel = -1; await save('body'); R.render(); toast('Measurement saved.');
};

/* ---------- year ---------- */
const years = () => [...new Set(S.workouts.map((w) => new Date(w.start).getFullYear()))].sort((a, b) => b - a);
export const yearCard = () => (years().length ? `<h2 style="padding:6px 4px 0">Year in review</h2><div class="list">${years().map((y) => `<a href="#/year/${y}"><span><b>${y}</b><span>${plural(S.workouts.filter((w) => new Date(w.start).getFullYear() === y).length, 'workout')}</span></span>${chevron}</a>`).join('')}</div>` : '');
const WEEKDAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
let ysel = -1;
export function year(y) {
  y = +y;
  const r = review(S.workouts, y, getEx), now = new Date().getFullYear() === y;
  if (!r.n) return `<header class="top"><div><a class="back" href="#/progress" data-act="back">${ICON.back}Back</a><h1>${esc(y || '')}</h1></div></header><p class="empty">No workouts in this year.</p>`;
  const busiest = r.days.indexOf(Math.max(...r.days)), i = ysel < 0 ? r.months.indexOf(Math.max(...r.months)) : ysel, mName = (k) => date(new Date(y, k, 1), { month: 'long' });
  return `<header class="top"><div><a class="back" href="#/progress" data-act="back">${ICON.back}Back</a><h1>${y} in review</h1><p class="sub">${now ? 'So far this year' : 'The whole year'}</p></div></header>
<section class="card"><dl class="nums four"><div><dd>${num(r.n)}</dd><dt>workouts</dt></div><div><dd>${num(Math.round(r.min / 60))} h</dd><dt>in the gym</dt></div><div><dd>${weight(r.kg)}</dd><dt>lifted</dt></div><div><dd>${num(r.sets)}</dd><dt>working sets</dt></div></dl><p class="soft">${plural(r.reps, 'rep')}. You trained most often on a ${WEEKDAY[busiest]}, and the longest streak was ${plural(r.streak, 'week')} in a row.</p></section>
<section class="card" id="y-months"><h2>Workouts per month</h2><p><strong class="big">${num(r.months[i])}</strong> <span class="soft">in ${mName(i)}</span></p>${columns(r.months.map((v) => ({ v })), i, ['January', 'December'], 'months', `Workouts per month, most in ${mName(r.months.indexOf(Math.max(...r.months)))}`)}</section>
${r.gains.length ? `<h2 style="padding:6px 4px 0">Biggest strength gains</h2><div class="list">${r.gains.map((g) => `<a href="#/exercise/${esc(g.id)}">${thumb(getEx(g.id))}<span><b>${esc(getEx(g.id).name)}</b><span>Estimated 1RM ${num1(g.from)} to ${num1(g.to)} kg</span></span><strong>+${num(Math.round(g.pct))} %</strong></a>`).join('')}</div>` : ''}
<h2 style="padding:6px 4px 0">Most sets</h2><div class="list">${r.top.map(([id, n]) => `<a href="#/exercise/${esc(id)}">${thumb(getEx(id))}<span><b>${esc(getEx(id).name)}</b></span><strong>${plural(n, 'set')}</strong></a>`).join('')}</div>
<section class="card"><h2>Most trained fibres</h2><div class="bars">${r.regions.map(([k, v]) => `<a href="#/muscle/${muscleOf[k].id}">${MUSCLES.includes(muscleOf[k]) && muscleOf[k].regions.length > 1 ? `${muscleOf[k].name}: ${REGIONS[k].toLowerCase()}` : muscleOf[k].name}</a><div class="bar"><i style="width:calc((100% - 62px) * ${(v / r.regions[0][1]).toFixed(3)})"></i><span>${num(v)}</span></div>`).join('')}</div><p class="small">Sets, an indirect set counts as half.</p></section>`;
}
picks.months = (k) => { if (k === ysel) return; ysel = k; const y = document.querySelector('h1').textContent.slice(0, 4), t = document.createElement('div'); t.innerHTML = year(y); document.getElementById('y-months').replaceWith(t.querySelector('#y-months')); };
