// Shared interface pieces: actions, dialogs, search and the exercise picker.
import { esc, num, uid, plural, ICON } from './util.js';
import { S, save, getEx, allEx } from './store.js';
import { EXERCISES, norm } from './exercises.js';
import { MUSCLES, REGIONS, muscleOf } from './muscles.js';
import { thumb } from './anim.js';

// picks: what happens when a finger slides over a chart, by its data-on name.
export const acts = {}, inputs = {}, changes = {}, picks = {};
export const R = { render() {}, forward: false };
export const go = (hash) => { R.forward = true; if (location.hash === hash) R.render(); else location.hash = hash; };

export function chartPointer(e) {
  const svg = e.target.closest?.('svg[data-on]');
  if (!svg) return;
  const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 326, xs = svg.dataset.xs.split(',').map(Number);
  let k = 0;
  xs.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(xs[k] - x)) k = i; });
  const y = scrollY;
  picks[svg.dataset.on]?.(k);
  scrollTo(0, y);
}
export const pills = (act, items, cur) => `<div class="pills" role="group">${items.map(([k, n]) => `<button data-act="${act}" data-a="${k}" aria-pressed="${k === cur}">${n}</button>`).join('')}</div>`;

// Top of a page. With back there is a button that stays on the screen, the title joins it once it scrolls away, or links to the parts of the page.
export const head = (title, { back, act = 'data-act="back"', name = title, sub = '', side = '', links = '' } = {}) => `${back ? `<div class="pin"><a class="back" href="${back}" ${act} aria-label="Back">${ICON.back}</a>${links || `<span class="bt" aria-hidden="true">${name}</span>`}</div>` : ''}<header class="top"><div>${title.startsWith('<') ? title : `<h1>${title}</h1>`}${sub}</div>${side}</header>`;
export const gear = `<a class="gear" href="#/settings" aria-label="Settings">${ICON.settings}</a>`;
// Links to the parts of a long page. They stay on top and show where you are.
export const jump = (items) => `<div class="jump" role="navigation" aria-label="On this page">${items.map(([id, n]) => `<button data-act="jump" data-a="${id}">${n}</button>`).join('')}</div>`;
acts.jump = (b) => { const s = document.getElementById(b.dataset.a); s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); s.focus({ preventScroll: true }); };
let eye;
export function spy() {
  eye?.disconnect();
  const bar = document.querySelector('.jump');
  if (!bar) return;
  eye = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    bar.querySelectorAll('button').forEach((b) => { const on = b.dataset.a === e.target.id; if (on) { b.setAttribute('aria-current', 'true'); bar.scrollTo({ left: b.offsetLeft - 60 }); } else b.removeAttribute('aria-current'); });
  }), { rootMargin: '-25% 0px -70% 0px' });
  document.querySelectorAll('[data-spy]').forEach((s) => eye.observe(s));
}
// Reps in reserve are stored, people used to RPE see 10 minus that.
const rate = (r) => num(S.effort === 'rpe' ? Math.max(0, 10 - r) : r);
export const effort = (s) => {
  const l = [[s.rl, ' left'], [s.rr, ' right']].filter(([r]) => r != null), both = l.length || s.rir == null ? l : [[s.rir, '']];
  return both.length ? S.effort.toUpperCase() + ' ' + both.map(([r, side]) => rate(r) + side).join(', ') : '';
};
// Planned effort of a set: [lowest, highest] reps in reserve.
export const EFFORTS = [[0, 0], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3]];
const flat = (a, b, to) => (a === b ? num(a) : num(Math.min(a, b)) + to + num(Math.max(a, b)));
export const fxText = ([a, b]) => (b === 0 ? 'failure' : S.effort === 'rpe' ? 'RPE ' + flat(10 - a, 10 - b, ' to ') : 'RIR ' + flat(a, b, ' to '));
export const fxHint = ([a, b]) => (S.effort === 'rpe' ? flat(10 - a, 10 - b, '-') : flat(a, b, '-'));
export function fxPlan(l) {
  const same = l.every((s) => fxText(s) === fxText(l[0])), n = plural(l.length, 'set');
  return same ? `${n} ${l[0][1] === 0 ? 'to failure' : 'at ' + fxText(l[0])}` : `${n}, ${l.map(fxText).join(', ').replace(/, ([^,]*)$/, ', then $1')}`;
}
export const fxSelect = (cur, attrs, label) => `<select ${attrs} aria-label="${label}">${EFFORTS.map((e, i) => `<option value="${i}"${e[0] === cur[0] && e[1] === cur[1] ? ' selected' : ''}>${fxText(e).replace(/^f/, 'F')}</option>`).join('')}</select>`;
export const setName = (s, no) => (s.warm ? 'Warm-up' : s.t === 'd' ? 'Drop set' : s.t === 'f' ? `Set ${no}, failure` : 'Set ' + no);

let toastTimer;
export function toast(text, action, ms = 3500) {
  const t = document.getElementById('toast');
  t.innerHTML = `<span>${esc(text)}</span>${action ? `<button data-act="toastAct">${esc(action[0])}</button>` : ''}`;
  acts.toastAct = () => { t.hidden = true; action?.[1](); };
  t.hidden = false;
  clearTimeout(toastTimer);
  if (ms) toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}

// Pulling a sheet down closes it, like in the system. A long sheet has to be at its top, a full one is pulled by its header.
function swipe(d, full) {
  let from = null, dy = 0;
  const pulled = () => d.style.transform !== '';
  d.addEventListener('touchstart', (e) => {
    const t = e.target;
    from = e.touches.length > 1 || d.scrollTop > 0 || t.closest('input,select,textarea') || (full && !t.closest('.dtop')) ? null : e.touches[0].clientY;
    dy = 0;
  }, { passive: true });
  d.addEventListener('touchmove', (e) => {
    if (from === null) return;
    dy = e.touches[0].clientY - from;
    if (dy < -6 && !pulled()) { from = null; return; }
    if (dy > 6) { e.preventDefault(); d.style.transform = `translateY(${dy - 6}px)`; }
  }, { passive: false });
  const end = () => {
    if (from === null) return;
    from = null;
    if (dy > 110) { d.close(); return; }
    if (pulled()) { d.animate({ transform: [d.style.transform, 'none'] }, { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }); d.style.transform = ''; }
  };
  d.addEventListener('touchend', end);
  d.addEventListener('touchcancel', () => { dy = 0; end(); });
}
export function dialog(html, { full = false, label = '' } = {}) {
  const d = document.createElement('dialog');
  if (full) d.className = 'full';
  d.setAttribute('closedby', 'any');
  if (label) d.setAttribute('aria-label', label);
  d.innerHTML = html;
  document.body.append(d);
  // Safari before 27.3 does not know closedby, there a tap outside the window is handled by hand.
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    d.addEventListener('click', (e) => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right) return;
      d.close();
    });
  }
  // The close event waits for a rendered frame, so our own closing is handled right away and the sheet slides out after that.
  const closed = new Promise((ok) => {
    const close = d.close.bind(d);
    let left = false;
    d.addEventListener('close', () => { ok(d.returnValue); d.remove(); }, { once: true });
    d.close = (v) => {
      if (left || !d.open) return;
      left = true;
      ok(v ?? d.returnValue);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { close(); return; }
      d.inert = true;
      d.animate({ transform: 'translateY(calc(100% + 8px))' }, { duration: 220, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).finished.then(() => close(), () => close());
    };
  });
  swipe(d, full);
  d.showModal();
  return { el: d, closed };
}
acts.closeDialog = (b) => b.closest('dialog').close(b.dataset.a ?? '');

export async function ask(title, text, yes, danger) {
  const { closed } = dialog(`<div class="stack"><h2>${esc(title)}</h2><p class="soft">${esc(text)}</p><div class="row"><button class="second" data-act="closeDialog">Cancel</button><button class="${danger ? 'second danger' : 'primary'}" data-act="closeDialog" data-a="yes">${esc(yes)}</button></div></div>`, { label: title });
  return (await closed) === 'yes';
}

export const targets = (x) => {
  const by = new Map();
  x.p.forEach((r) => { const m = muscleOf[r]; if (!m) return; if (!by.has(m)) by.set(m, []); by.get(m).push(r); });
  return [...by].map(([m, rs]) => (rs.length === m.regions.length ? m.name : `${m.name}: ${rs.map((r) => REGIONS[r].toLowerCase()).join(', ')}`)).join('. ') || 'No muscle set';
};
// Sets per fibre as bars. avg: {region: number} draws a mark for comparison.
export function setBars(v, avg = {}) {
  const max = Math.max(10, ...Object.values(v), ...Object.values(avg)), w = (n) => `calc((100% - 44px) * ${(n / max).toFixed(3)})`;
  return `<div class="bars">${MUSCLES.map((m) => [m, m.regions.filter((r) => v[r])]).filter((g) => g[1].length).map(([m, rs]) => `${m.regions.length > 1 ? `<h3>${m.name}</h3>` : ''}${rs.map((r) => `<a href="#/muscle/${m.id}">${REGIONS[r]}</a><div class="bar"><i class="hot" style="width:${w(v[r])}"></i>${avg[r] ? `<b class="avg" style="left:${w(avg[r])}"></b>` : ''}<span>${num(v[r])}</span></div>`).join('')}`).join('')}</div>`;
}
// The grip gets its own line, so a wide and a narrow row cannot be mixed up.
export const info = (x) => `<a class="ib" href="#/exercise/${esc(x.id)}" aria-label="How to: ${esc(x.name)}">${ICON.info}</a>`;
// The picture next to that button opens the same page. Screen readers and the keyboard get only the button.
export const pic = (x) => `<a class="pic" href="#/exercise/${esc(x.id)}" tabindex="-1" aria-hidden="true">${thumb(x)}</a>`;
export const gripLine = (x) => (x.grip ? `<span class="grip">Grip: ${esc(x.grip.replace(/^./, (c) => c.toLowerCase()))}</span>` : '');

// Everyday names of muscles, by the start of the fibre id.
const NICK = [['pec', 'pecs'], ['pec-clav', 'upper chest'], ['pec-stern', 'middle chest'], ['pec-cost', 'lower chest'], ['delt', 'delts'], ['delt-ant', 'front delts'], ['delt-mid', 'side delts', 'lateral delts'], ['delt-post', 'rear delts'], ['lat-', 'lats', 'back'], ['teres', 'back'], ['trap-up', 'traps'], ['trap-mid', 'traps', 'back', 'mid back'], ['trap-low', 'traps', 'back'], ['rhomb', 'back', 'mid back'], ['bic', 'arms'], ['tri', 'arms'], ['brachi', 'arms', 'forearms'], ['rec-fem', 'legs'], ['vasti', 'legs'], ['ham', 'legs'], ['glute', 'legs'], ['glute-med', 'side glutes', 'abductors'], ['add', 'legs'], ['gastro', 'legs', 'calves'], ['soleus', 'legs', 'calves'], ['tib', 'shins'], ['abs', 'core', 'abs'], ['obliq', 'core'], ['erector', 'lower back', 'core']];
const SHORT = { db: 'dumbbell', bb: 'barbell', dumbell: 'dumbbell', pullup: 'pull up', pullups: 'pull up', chinup: 'chin up', pushup: 'push up', pushups: 'push up', situp: 'crunch' };
const hay = new Map();
const text = (x) => {
  if (!hay.has(x.id) || x.own) {
    const terms = [...new Set(x.p.flatMap((r) => [REGIONS[r], muscleOf[r]?.name ?? '', ...NICK.filter(([k]) => r.startsWith(k)).flatMap((k) => k.slice(1))]).map(norm))];
    // Ids carry the usual shortcuts: rdl, ohp, sl rdl.
    hay.set(x.id, { terms, n: norm(x.name), a: norm([...(x.alias ?? []), x.own ? x.base ?? '' : x.id].join(' ').replace(/-/g, ' ')), r: norm([...terms, x.act ?? '', x.eq ?? '', x.grip ?? ''].join(' ')) });
  }
  return hay.get(x.id);
};
// Whole words first: "row" means a row, not "narrow" or "grow".
export const starts = (t, w) => (' ' + t).includes(' ' + w);
export function search(q) {
  const words = norm(q).split(' ').filter(Boolean).flatMap((w) => (SHORT[w] ?? w).split(' ')), all = words.join(' ').replace(/s$/, '');
  if (!words.length) return [];
  return allEx().map((x) => {
    const t = text(x);
    let sc = t.terms.some((m) => m.replace(/s$/, '') === all) ? 12 : 0; // someone looks for a muscle
    for (const w of words) { const v = t.n.startsWith(w) ? 9 : starts(t.n, w) ? 8 : starts(t.a, w) ? 6 : w.length > 2 && t.n.includes(w) ? 3 : w.length > 2 && t.a.includes(w) ? 2 : starts(t.r, w) ? 1 : 0; if (!v) return null; sc += v; }
    return { x, sc };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc || a.x.name.localeCompare(b.x.name, 'en')).map((r) => r.x);
}

export const regionOptions = (sel, first) => `${first ? `<option value="">${esc(first)}</option>` : ''}${MUSCLES.map((m) => (m.regions.length === 1 ? `<option value="${m.regions[0]}"${sel === m.regions[0] ? ' selected' : ''}>${m.name}</option>` : m.regions.map((r) => `<option value="${r}"${sel === r ? ' selected' : ''}>${m.name}: ${REGIONS[r].toLowerCase()}</option>`).join(''))).join('')}`;
export const baseOptions = (sel) => `<option value="">None</option>${MUSCLES.map((m) => `<optgroup label="${m.name}">${EXERCISES.filter((x) => muscleOf[x.p[0]] === m).map((x) => `<option value="${x.id}"${sel === x.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}`;

export const exText = (x) => `<span><b>${esc(x.name)}</b><span>${esc(targets(x))}</span>${gripLine(x)}</span>`;
const item = (x) => `<button data-act="pickEx" data-a="${esc(x.id)}">${thumb(x)}${exText(x)}</button>`;
// What the exercise is done with. An exercise can fit more than one kind.
export const KIT = [['barbell', 'Barbell', /barbell|ez bar|trap bar|landmine|t bar|tib bar/i], ['dumbbell', 'Dumbbells', /dumbbell/i], ['cable', 'Cable', /cable/i], ['machine', 'Machine', /machine|leg press|captain|45° bench|ghd/i], ['smith', 'Smith machine', /smith/i], ['body', 'Body weight', /body weight|pull up bar|parallel bars|mat\b|ab wheel|^bench$|low bar/i]];
const kitOf = (x) => KIT.filter(([k, , re]) => (k === 'machine' ? re.test((x.eq ?? '').replace(/smith machine/gi, '')) : re.test(x.eq ?? ''))).map(([k]) => k);
let fMus = '', fKit = '';
const fits = (x) => (!fMus || (x.p ?? []).some((r) => muscleOf[r]?.id === fMus)) && (!fKit || kitOf(x).includes(fKit));
const filters = () => `<div class="two"><label><span class="sr">Muscle</span><select data-chg="pickMus"><option value="">All muscles</option>${MUSCLES.map((m) => `<option value="${m.id}"${fMus === m.id ? ' selected' : ''}>${m.name}</option>`).join('')}</select></label><label><span class="sr">Equipment</span><select data-chg="pickKit"><option value="">All equipment</option>${KIT.map(([k, n]) => `<option value="${k}"${fKit === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
function pickerBody(q, first = null) {
  if (q.trim()) {
    const r = search(q).filter(fits);
    return `${r.length ? `<div class="list">${r.slice(0, 40).map(item).join('')}</div>` : `<p class="empty">${fMus || fKit ? 'Nothing fits this search with the filters above.' : 'The library has nothing like that. You can create your own exercise.'}</p>`}<button class="second wide" data-act="newEx" style="margin-top:12px">Create “${esc(q.trim())}”</button>`;
  }
  const seen = new Set(), rec = [], here = (x) => first === null || !x.id.startsWith('h-');
  for (const w of S.workouts.slice(0, 20)) for (const e of w.ex) if (!seen.has(e.id) && rec.length < 12) { seen.add(e.id); const x = getEx(e.id); if (!x.missing && fits(x) && here(x)) rec.push(x); }
  const own = S.custom.map((c) => getEx(c.id)).filter((x) => !seen.has(x.id) && fits(x) && here(x));
  const groups = MUSCLES.map((m) => [m.name, [...EXERCISES.filter((x) => muscleOf[x.p[0]] === m && fits(x)), ...own.filter((x) => muscleOf[x.p[0]] === m)]]).filter((g) => g[1].length);
  const lead = groups.findIndex(([n]) => n === muscleOf[first]?.name);
  if (lead > 0) groups.unshift(...groups.splice(lead, 1));
  const none = own.filter((x) => !muscleOf[x.p[0]]);
  if (none.length) groups.push(['No muscle set', none]);
  if (!rec.length && !groups.length) return '<p class="empty">Nothing fits both filters.</p>';
  return `${rec.length ? `<div class="ghead">Recently used</div><div class="list">${rec.map(item).join('')}</div>` : ''}${groups.map(([n, l]) => `<div class="ghead">${n}</div><div class="list">${l.map(item).join('')}</div>`).join('')}`;
}
// For a name from Hevy. top: what to show above the library until something is typed or filtered. first: the fibre whose muscle leads.
// The exercises the import made for unknown names are then found only by typing, they are what is being replaced.
export async function pickExercise(title = 'Add exercise', { top = '', first = null } = {}) {
  fMus = fKit = '';
  const { el, closed } = dialog(`<div class="dtop"><div class="row"><h2>${esc(title)}</h2><button class="second" data-act="closeDialog">Close</button></div><label><span class="sr">Search exercises</span><input type="search" data-inp="pickQ" placeholder="Exercise, muscle or grip" autocomplete="off" enterkeyhint="search"></label>${filters()}</div><div class="res">${top}${pickerBody('', first)}</div>`, { full: true, label: title });
  const again = () => { const q = el.querySelector('input').value; el.querySelector('.res').innerHTML = (q.trim() || fMus || fKit ? '' : top) + pickerBody(q, first); el.scrollTop = 0; };
  inputs.pickQ = again;
  changes.pickMus = (s) => { fMus = s.value; again(); };
  changes.pickKit = (s) => { fKit = s.value; again(); };
  acts.pickEx = (b) => el.close(b.dataset.a);
  acts.newEx = async () => { const id = await createExercise(el.querySelector('input').value.trim()); if (id) el.close(id); };
  return (await closed) || null;
}

export async function createExercise(name = '') {
  const { el, closed } = dialog(`<form method="dialog" class="stack"><h2>New exercise</h2><label>Name<input name="n" required maxlength="80" value="${esc(name)}"></label><label>Main muscle<select name="r" required>${regionOptions('', 'Choose')}</select></label><label>What you log<select name="k"><option value="">Weight and reps</option><option value="time">Time</option></select></label><div class="row"><button type="button" class="second" data-act="closeDialog">Cancel</button><button class="primary" value="ok">Create exercise</button></div></form>`, { label: 'New exercise' });
  const f = el.querySelector('form');
  if ((await closed) !== 'ok') return null;
  const c = { id: 'c-' + uid(), name: f.n.value.trim(), p: [f.r.value], ...(f.k.value ? { kind: 'time' } : {}) };
  S.custom.push(c);
  save('custom');
  return c.id;
}
export const chevron = ICON.next;
