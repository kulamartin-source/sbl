// Progress: weekly sets per fibre group, estimated one rep max, data.
import { S, save, putWorkouts, replaceAll, backup, checkBackup, unsaved, getEx } from './store.js';
import { MUSCLES, SOURCES } from './muscles.js';
import { volume, weekStart, addWeeks, history } from './stats.js';
import { trend } from './charts.js';
import { parseHevy, plan, routinesFrom } from './hevy.js';
import { esc, num, num1, plural, day, ICON, setText } from './util.js';
import { acts, changes, picks, R, dialog, ask, toast, go, jump, pills, head, gear, effort, setBars } from './ui.js';
import { setsMap } from './body.js';
import { activityCard, calendarCard, bodyCard, yearCard } from './v-stats.js';
import { importButton } from './v-train.js';
import { keepAll, kept, total, MB } from './anim.js';

let week = 0, pickEx = '', sel = -1;

function volumeCard() {
  const from = addWeeks(weekStart(Date.now()), week), to = addWeeks(from, 1), v = volume(S.workouts, from, to, getEx), four = volume(S.workouts, addWeeks(from, -4), from, getEx);
  const title = week === 0 ? 'This week' : week === -1 ? 'Last week' : `${day(from)} to ${day(to - 1)}`;
  const avg = Object.fromEntries(Object.entries(four).map(([r, n]) => [r, n / 4])), any = Object.values(v).some(Boolean), none = MUSCLES.filter((m) => m.regions.every((r) => !v[r]));
  return `<section class="card" id="p-sets" data-spy tabindex="-1"><h2>Sets per muscle</h2><div class="week"><button data-act="week" data-a="-1" aria-label="Previous week">${ICON.back}</button><strong>${title}</strong><button data-act="week" data-a="1" aria-label="Next week"${week < 0 ? '' : ' disabled'}>${ICON.next}</button></div>
${any ? `${setsMap(v, [5, 10])}${setBars(v, avg)}<p class="small">The vertical mark is your average from the four weeks before. A direct set counts in full, a set where the muscle only helps counts as half. <a href="${SOURCES.pelland[1]}" target="_blank" rel="noopener">Pelland 2026</a></p>${none.length ? `<p class="soft">No sets: ${none.map((m) => `<a href="#/muscle/${m.id}">${m.name.toLowerCase()}</a>`).join(', ')}</p>` : ''}` : '<p class="soft">No finished workout in this week.</p>'}</section>`;
}
function trendCard() {
  const cnt = new Map(), since = Date.now() - 84 * 86400000;
  for (const w of S.workouts) for (const e of w.ex) cnt.set(e.id, (cnt.get(e.id) ?? 0) + (w.start > since ? 1000 : 1));
  const ids = [...cnt].sort((a, b) => b[1] - a[1]).map((x) => x[0]).filter((id) => history(S.workouts, id).some((h) => h.best));
  if (!ids.length) return '<section class="card" id="p-1rm" data-spy tabindex="-1"><h2>Estimated one rep max</h2><p class="soft">Shows up after the first workout with weight.</p></section>';
  if (!ids.includes(pickEx)) { pickEx = ids[0]; sel = -1; }
  const h = history(S.workouts, pickEx).filter((x) => x.best), pts = h.map((x) => ({ t: x.t, v: x.best.v })), i = sel < 0 || sel >= pts.length ? pts.length - 1 : sel, c = h[i];
  return `<section class="card" id="p-1rm" data-spy tabindex="-1"><h2>Estimated one rep max</h2><label><span class="sr">Exercise</span><select data-chg="trendEx">${ids.map((id) => `<option value="${esc(id)}"${id === pickEx ? ' selected' : ''}>${esc(getEx(id).name)}</option>`).join('')}</select></label>
<p><strong class="big">${num1(c.best.v)} kg</strong> <span class="soft">${day(c.t)}, from ${setText(c.best.s)}${effort(c.best.s) ? ', ' + effort(c.best.s) : ''}</span></p><div id="trend">${trend(pts, i)}</div><p class="small">${pts.length > 1 ? 'Slide your finger over the chart. ' : ''}Epley formula, RIR is added to the reps. Sets above 15 reps are left out.</p></section>`;
}
export const progress = () => `${head('Progress', { side: gear })}${jump([['p-weeks', 'Weeks'], ['p-cal', 'Calendar'], ['p-sets', 'Muscles'], ['p-1rm', 'Strength'], ['p-body', 'Body']])}${activityCard()}${calendarCard()}${volumeCard()}${trendCard()}${bodyCard()}${yearCard()}
<div class="list"><a href="#/settings"><span><b>Settings and data</b><span>RIR or RPE, rep goals, backup, Hevy import</span></span>${ICON.next}</a></div>`;
export const settings = () => `${head('Settings', { back: '#/' })}
<section class="card"><h2>How you rate effort</h2>${pills('effort', [['rir', 'RIR, reps in reserve'], ['rpe', 'RPE, 1 to 10']], S.effort)}<p class="small">Two reps in reserve is the same as RPE 8. Switching only changes how it is shown, in your plan too. For one arm or one leg at a time, ${S.effort.toUpperCase()} L/R under the sets of an exercise gives each side its own number. The harder side then counts for the estimated 1RM.</p></section>
<section class="card"><h2>Rep goal</h2>${pills('autoGoal', [['on', 'Automatic'], ['', 'Off']], S.autoGoal ? 'on' : '')}<p class="small">Automatic means one rep more than your best with the same weight. An exercise with its own goal keeps it, you change it by tapping the goal in the workout.</p></section>
<section class="card"><h2>Your data</h2><p class="soft">Everything is only on this phone: ${plural(S.workouts.length, 'workout')}, ${plural(S.routines.length, 'routine')}. ${S.saved.at ? `Last backup ${day(S.saved.at)}, ${plural(unsaved(), 'workout')} since then.` : 'No backup yet, save one to Files now and then.'}</p><button class="second" data-act="export">Save backup</button><label class="second wide file">Restore from backup<input class="sr" type="file" accept=".json,application/json" data-chg="restore"></label></section>
<section class="card"><h2>Animations offline</h2><p class="soft" id="kept">Exercises from your routines and recent workouts are saved on their own. All ${total} take about ${MB} MB.</p><button class="second" data-act="keepAll">Save all animations</button></section>
<section class="card"><h2>Import from Hevy</h2><p class="soft">In Hevy: Profile, Settings, Export &amp; Import Data, Export Workouts. Importing again only adds new workouts, those in the app stay as you left them.</p>${importButton()}${S.workouts.some((w) => w.src === 'hevy') ? '<a class="second btn" style="min-height:50px;font-weight:600" href="#/hevy">Change exercises from Hevy</a>' : ''}</section>`;

acts.keepAll = async (b) => {
  const p = document.getElementById('kept');
  b.disabled = true;
  try { await keepAll((n) => { p.textContent = `Saved ${n} of ${total}`; }); p.textContent = `All ${await kept()} animations are saved on this phone.`; } catch { p.textContent = `Saved ${await kept()} of ${total}. The download stopped, try again when you are online.`; b.disabled = false; }
};
acts.autoGoal = (b) => { S.autoGoal = !!b.dataset.a; save('autoGoal'); R.render(); };
acts.effort = (b) => { S.effort = b.dataset.a; save('effort'); R.render(); };
acts.week = (b) => { week = Math.min(0, week + +b.dataset.a); R.render(); };
changes.trendEx = (s) => { pickEx = s.value; sel = -1; R.render(); };
picks.trend = (k) => { if (k === sel) return; sel = k; document.getElementById('p-1rm').outerHTML = trendCard(); };

/* ---------- backup ---------- */
acts.export = async () => {
  const f = new File([JSON.stringify(backup())], `sbl-backup-${new Date().toLocaleDateString('sv-SE')}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); backedUp(); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(f); a.download = f.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  backedUp();
};
const backedUp = () => { S.saved = { at: Date.now(), later: 0 }; save('saved'); R.render(); toast('Backup saved.'); };
acts.backupLater = () => { S.saved = { ...S.saved, later: Date.now() + 14 * 86400000 }; save('saved'); R.render(); };
changes.restore = async (i) => {
  const f = i.files[0]; i.value = '';
  if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    checkBackup(d);
    if (!(await ask('Restore from backup?', `The backup has ${plural(d.workouts.length, 'workout')}. It replaces everything you have in the app now (${plural(S.workouts.length, 'workout')})${S.active ? ' and discards the workout in progress' : ''}.`, 'Restore', true))) return;
    await replaceAll(d); toast('Backup restored.'); R.render();
  } catch (e) { toast(e instanceof SyntaxError ? 'The file cannot be read. Choose a backup in JSON format.' : e.message, null, 6000); }
};

/* ---------- Hevy ---------- */
changes.hevyFile = async (i) => {
  const f = i.files[0]; i.value = '';
  if (!f) return;
  let p;
  try { p = plan(parseHevy(await f.text()), S.custom, S.workouts); } catch (e) { toast(e.message, null, 7000); return; }
  const n = p.workouts.length;
  if (!n && !p.again) { toast('There is no readable workout in the file.', null, 6000); return; }
  if (!n) {
    if (p.named.length) await putWorkouts(p.named);
    toast(`Nothing new, ${p.again > 1 ? `all ${num(p.again)} workouts are` : 'the workout is'} already in the app.`, null, 6000);
    go('#/hevy');
    return;
  }
  const rs = routinesFrom(p.workouts, S.routines);
  const { el, closed } = dialog(`<div class="dtop"><div class="row"><h2>Import from Hevy</h2><button class="second" data-act="closeDialog">Cancel</button></div></div><div class="stack">
<section class="card"><p><strong>${plural(n, p.again ? 'new workout' : 'workout')}</strong>${p.again ? '' : `, ${plural(p.sets, 'set')} and ${plural(p.exercises, 'exercise')}`}</p><p class="soft">${day(p.workouts.at(-1).start)} to ${day(p.workouts[0].start)}</p>${p.again ? `<p class="soft">${plural(p.again, 'workout')} already in the app ${p.again > 1 ? 'stay as they are' : 'stays as it is'}, with everything you changed.</p>` : ''}${p.bad ? `<p class="pr">${plural(p.bad, 'row')} could not be read and will be skipped.</p>` : ''}</section>
<section class="card"><h2>Exercises come next</h2><p class="soft">Hevy names are matched with the SBL library${p.unknown.length ? `, ${num(p.unknown.length)} of them ${p.unknown.length > 1 ? 'are' : 'is'} not in it` : ''}. After the import you see them all and can change those that were really something else.</p></section>
${rs.length ? `<section class="card"><h2>Routines from the last eight weeks</h2><div class="stack">${rs.map((r, k) => `<label style="display:flex;align-items:center;gap:12px;min-height:44px"><input type="checkbox" data-r="${k}" checked style="width:22px;min-height:22px;accent-color:var(--hot);flex:none"><span><b>${esc(r.name)}</b><span class="small" style="display:block">${plural(r.ex.length, 'exercise')}</span></span></label>`).join('')}</div></section>` : ''}
<button class="primary" data-act="closeDialog" data-a="ok">Import ${plural(n, 'workout')}</button></div>`, { full: true, label: 'Import from Hevy' });
  if ((await closed) !== 'ok') return;
  await putWorkouts([...p.workouts, ...p.named], { custom: [...S.custom, ...p.make], routines: [...S.routines, ...rs.filter((_, k) => el.querySelector(`[data-r="${k}"]`).checked)] });
  navigator.storage?.persist?.();
  toast(`Done, ${plural(n, 'workout is', 'workouts are')} in the app.`);
  go('#/hevy');
};
