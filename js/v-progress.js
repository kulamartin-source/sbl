// Progres: týdenní série podle vláken, odhad maxima, data.
import { S, save, putWorkouts, replaceAll, backup, checkBackup, getEx } from './store.js';
import { MUSCLES, REGIONS, SOURCES } from './muscles.js';
import { volume, weekStart, addWeeks, history } from './stats.js';
import { trend } from './charts.js';
import { parseHevy, plan, routinesFrom } from './hevy.js';
import { esc, num, num1, plural, day, ICON, setText } from './util.js';
import { acts, changes, R, dialog, ask, toast, go, regionOptions } from './ui.js';
import { importButton } from './v-train.js';

let week = 0, pickEx = '', sel = -1;

function volumeCard() {
  const from = addWeeks(weekStart(Date.now()), week), to = addWeeks(from, 1), v = volume(S.workouts, from, to, getEx), four = volume(S.workouts, addWeeks(from, -4), from, getEx);
  const max = Math.max(10, ...Object.values(v), ...Object.values(four).map((x) => x / 4)), w = (n) => `calc((100% - 44px) * ${(n / max).toFixed(3)})`;
  const title = week === 0 ? 'Tento týden' : week === -1 ? 'Minulý týden' : `${day(from)} až ${day(to - 1)}`;
  const groups = MUSCLES.map((m) => [m, m.regions.filter((r) => v[r])]).filter((g) => g[1].length), none = MUSCLES.filter((m) => m.regions.every((r) => !v[r]));
  return `<section class="card"><h2>Série podle vláken</h2><div class="week"><button data-act="week" data-a="-1" aria-label="Předchozí týden">${ICON.back}</button><strong>${title}</strong><button data-act="week" data-a="1" aria-label="Další týden"${week < 0 ? '' : ' disabled'}>${ICON.next}</button></div>
${groups.length ? `<div class="bars">${groups.map(([m, rs]) => `${m.regions.length > 1 ? `<h3>${m.name}</h3>` : ''}${rs.map((r) => `<a href="#/sval/${m.id}">${REGIONS[r]}</a><div class="bar"><i style="width:${w(v[r])}"></i>${four[r] ? `<b class="avg" style="left:${w(four[r] / 4)}"></b>` : ''}<span>${num(v[r])}</span></div>`).join('')}`).join('')}</div><p class="small">Svislá čárka je tvůj průměr z předchozích čtyř týdnů. Přímá série se počítá celá, série, kde sval jen pomáhá, jako půl. <a href="${SOURCES.pelland[1]}" target="_blank" rel="noopener">Pelland 2026</a></p>${none.length ? `<p class="soft">Bez série: ${none.map((m) => `<a href="#/sval/${m.id}">${m.name.toLowerCase()}</a>`).join(', ')}</p>` : ''}` : '<p class="soft">V tomhle týdnu nemáš žádný dokončený trénink.</p>'}</section>`;
}
function trendCard() {
  const cnt = new Map(), since = Date.now() - 84 * 86400000;
  for (const w of S.workouts) for (const e of w.ex) cnt.set(e.id, (cnt.get(e.id) ?? 0) + (w.start > since ? 1000 : 1));
  const ids = [...cnt].sort((a, b) => b[1] - a[1]).map((x) => x[0]).filter((id) => history(S.workouts, id).some((h) => h.best));
  if (!ids.length) return '<section class="card"><h2>Odhad maxima</h2><p class="soft">Objeví se po prvním tréninku s váhou.</p></section>';
  if (!ids.includes(pickEx)) { pickEx = ids[0]; sel = -1; }
  const h = history(S.workouts, pickEx).filter((x) => x.best), pts = h.map((x) => ({ t: x.t, v: x.best.v })), i = sel < 0 || sel >= pts.length ? pts.length - 1 : sel, c = h[i];
  return `<section class="card"><h2>Odhad maxima na jedno opakování</h2><label><span class="sr">Cvik</span><select data-chg="trendEx">${ids.map((id) => `<option value="${esc(id)}"${id === pickEx ? ' selected' : ''}>${esc(getEx(id).name)}</option>`).join('')}</select></label>
<p><strong style="font-size:24px">${num1(c.best.v)} kg</strong> <span class="soft">${day(c.t)}, ze série ${setText(c.best.s)}${c.best.s.rir != null ? `, RIR ${num(c.best.s.rir)}` : ''}</span></p><div id="trend">${trend(pts, i)}</div><p class="small">${pts.length > 1 ? 'Přejeď prstem po grafu. ' : ''}Epleyho vzorec, RIR se přičítá k opakováním. Série nad 15 opakování se nepočítají.</p></section>`;
}
export const progress = () => `<header class="top"><h1>Progres</h1></header>${volumeCard()}${trendCard()}
<section class="card"><h2>Tvoje data</h2><p class="soft">Všechno je jen v tomhle telefonu: ${plural(S.workouts.length, 'trénink', 'tréninky', 'tréninků')}, ${plural(S.routines.length, 'rutina', 'rutiny', 'rutin')}. Zálohu si občas ulož do Souborů.</p><button class="second" data-act="export">Uložit zálohu</button><label class="second wide" style="display:grid;place-items:center;cursor:pointer;border-radius:10px;min-height:44px;font-weight:650">Obnovit ze zálohy<input class="sr" type="file" accept=".json,application/json" data-chg="restore"></label></section>
<section class="card"><h2>Import z Hevy</h2><p class="soft">V Hevy: Profil, Settings, Export &amp; Import Data, Export Workouts. Opakovaný import nic nezdvojí.</p>${importButton()}</section>`;

acts.week = (b) => { week = Math.min(0, week + +b.dataset.a); R.render(); };
changes.trendEx = (s) => { pickEx = s.value; sel = -1; R.render(); };
export function trendPointer(e) {
  const svg = e.target.closest?.('#trend svg');
  if (!svg) return;
  const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 326, xs = svg.dataset.trend.split(',').map(Number);
  let k = 0;
  xs.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(xs[k] - x)) k = i; });
  if (k !== sel) { sel = k; const y = scrollY, c = svg.closest('section'); c.outerHTML = trendCard(); scrollTo(0, y); }
}

/* ---------- záloha ---------- */
acts.export = async () => {
  const f = new File([JSON.stringify(backup())], `paka-zaloha-${new Date().toLocaleDateString('sv-SE')}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(f); a.download = f.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
changes.restore = async (i) => {
  const f = i.files[0]; i.value = '';
  if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    checkBackup(d);
    if (!(await ask('Obnovit ze zálohy?', `V záloze je ${plural(d.workouts.length, 'trénink', 'tréninky', 'tréninků')}. Nahradí všechno, co teď v aplikaci máš (${plural(S.workouts.length, 'trénink', 'tréninky', 'tréninků')}).`, 'Obnovit', true))) return;
    await replaceAll(d); toast('Záloha je obnovená.'); R.render();
  } catch (e) { toast(e instanceof SyntaxError ? 'Soubor nejde přečíst. Vyber zálohu ve formátu JSON.' : e.message, null, 6000); }
};

/* ---------- Hevy ---------- */
changes.hevyFile = async (i) => {
  const f = i.files[0]; i.value = '';
  if (!f) return;
  let p;
  try { p = plan(parseHevy(await f.text()), S.custom); } catch (e) { toast(e.message, null, 7000); return; }
  if (!p.workouts.length) { toast('V souboru není žádný trénink, který by šel přečíst.', null, 6000); return; }
  const again = p.workouts.filter((w) => S.workouts.some((x) => x.id === w.id)).length, rs = routinesFrom(p.workouts, S.routines);
  const { el, closed } = dialog(`<div class="dtop"><div class="row"><h2>Import z Hevy</h2><button class="second" data-act="closeDialog">Zrušit</button></div></div><div class="stack">
<section class="card"><p><strong>${plural(p.workouts.length, 'trénink', 'tréninky', 'tréninků')}</strong>, ${plural(p.sets, 'série', 'série', 'sérií')} a ${plural(p.exercises, 'cvik', 'cviky', 'cviků')}</p><p class="soft">${day(p.workouts.at(-1).start)} až ${day(p.workouts[0].start)}</p>${again ? `<p class="soft">${plural(again, 'trénink', 'tréninky', 'tréninků')} už v aplikaci máš, jen se přepíšou.</p>` : ''}${p.bad ? `<p class="pr">${plural(p.bad, 'řádek', 'řádky', 'řádků')} se nepodařilo přečíst a přeskočí se.</p>` : ''}</section>
${rs.length ? `<section class="card"><h2>Rutiny z posledních osmi týdnů</h2><div class="stack">${rs.map((r, k) => `<label style="display:flex;align-items:center;gap:12px;min-height:44px"><input type="checkbox" data-r="${k}" checked style="width:22px;min-height:22px;accent-color:var(--hot);flex:none"><span><b>${esc(r.name)}</b><span class="small" style="display:block">${plural(r.ex.length, 'cvik', 'cviky', 'cviků')}</span></span></label>`).join('')}</div></section>` : ''}
${p.unknown.length ? `<section class="card"><h2>${plural(p.unknown.length, 'cvik', 'cviky', 'cviků')} neznám</h2><p class="soft">Sval jsem zkusil odhadnout podle názvu. Zkontroluj ho, ať sedí statistiky. Jde změnit i později.</p>${p.unknown.map((c, k) => `<label>${esc(c.name)}<select data-u="${k}">${regionOptions(c.p[0] ?? '', 'Nevím')}</select></label>`).join('')}</section>` : ''}
<button class="primary" data-act="closeDialog" data-a="ok">Importovat ${plural(p.workouts.length, 'trénink', 'tréninky', 'tréninků')}</button></div>`, { full: true, label: 'Import z Hevy' });
  if ((await closed) !== 'ok') return;
  el.querySelectorAll('[data-u]').forEach((s) => { p.unknown[+s.dataset.u].p = s.value ? [s.value] : []; });
  S.custom.push(...p.make);
  S.routines.push(...rs.filter((_, k) => el.querySelector(`[data-r="${k}"]`).checked));
  await save('custom', 'routines');
  await putWorkouts(p.workouts);
  navigator.storage?.persist?.();
  toast(`Hotovo, ${plural(p.workouts.length, 'trénink je', 'tréninky jsou', 'tréninků je')} v aplikaci.`);
  go('#/');
};
