// Společné kusy rozhraní: akce, dialogy, hledání a výběr cviku.
import { esc, uid, ICON } from './util.js';
import { S, save, getEx, allEx } from './store.js';
import { EXERCISES, norm } from './exercises.js';
import { MUSCLES, REGIONS, muscleOf } from './muscles.js';

export const acts = {}, inputs = {}, changes = {};
export const R = { render() {}, forward: false };
export const go = (hash) => { R.forward = true; if (location.hash === hash) R.render(); else location.hash = hash; };

let toastTimer;
export function toast(text, action, ms = 3500) {
  const t = document.getElementById('toast');
  t.innerHTML = `<span>${esc(text)}</span>${action ? `<button data-act="toastAct">${esc(action[0])}</button>` : ''}`;
  acts.toastAct = () => { t.hidden = true; action?.[1](); };
  t.hidden = false;
  clearTimeout(toastTimer);
  if (ms) toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}

export function dialog(html, { full = false, label = '' } = {}) {
  const d = document.createElement('dialog');
  if (full) d.className = 'full';
  d.setAttribute('closedby', 'any');
  if (label) d.setAttribute('aria-label', label);
  d.innerHTML = html;
  document.body.append(d);
  // Safari zatím closedby neumí, klepnutí mimo okno se řeší ručně.
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    d.addEventListener('click', (e) => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right) return;
      d.close();
    });
  }
  // Událost close čeká na vykreslení snímku, proto se vlastní zavření vyřizuje hned.
  const closed = new Promise((ok) => {
    const end = () => { ok(d.returnValue); d.remove(); }, close = d.close.bind(d);
    d.addEventListener('close', end, { once: true });
    d.close = (v) => { if (d.open) { close(v); end(); } };
  });
  d.showModal();
  return { el: d, closed };
}
acts.closeDialog = (b) => b.closest('dialog').close(b.dataset.a ?? '');

export async function ask(title, text, yes, danger) {
  const { closed } = dialog(`<div class="stack"><h2>${esc(title)}</h2><p class="soft">${esc(text)}</p><div class="row"><button class="second" data-act="closeDialog">Zpět</button><button class="${danger ? 'second danger' : 'primary'}" data-act="closeDialog" data-a="yes">${esc(yes)}</button></div></div>`, { label: title });
  return (await closed) === 'yes';
}

export const targets = (x) => {
  const by = new Map();
  x.p.forEach((r) => { const m = muscleOf[r]; if (!m) return; if (!by.has(m)) by.set(m, []); by.get(m).push(r); });
  return [...by].map(([m, rs]) => (rs.length === m.regions.length ? m.name : m.regions.length > 1 ? `${m.name}: ${rs.map((r) => REGIONS[r].toLowerCase()).join(', ')}` : m.name)).join('. ') || 'Sval není nastavený';
};

const hay = new Map();
const text = (x) => {
  if (!hay.has(x.id) || x.own) {
    const regs = x.p.map((r) => REGIONS[r] + ' ' + (muscleOf[r]?.name ?? '')).join(' ');
    hay.set(x.id, { n: norm(x.name), a: norm((x.alias ?? []).join(' ')), r: norm(regs + ' ' + (x.act ?? '') + ' ' + (x.eq ?? '')) });
  }
  return hay.get(x.id);
};
export function search(q) {
  const words = norm(q).split(' ').filter(Boolean);
  if (!words.length) return [];
  return allEx().map((x) => {
    const t = text(x);
    let sc = 0;
    for (const w of words) { const v = t.n.startsWith(w) ? 5 : t.n.includes(w) ? 4 : t.a.includes(w) ? 2 : t.r.includes(w) ? 1 : 0; if (!v) return null; sc += v; }
    return { x, sc };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc || a.x.name.localeCompare(b.x.name, 'cs')).map((r) => r.x);
}

export const regionOptions = (sel, first) => `${first ? `<option value="">${esc(first)}</option>` : ''}${MUSCLES.map((m) => (m.regions.length === 1 ? `<option value="${m.regions[0]}"${sel === m.regions[0] ? ' selected' : ''}>${m.name}</option>` : m.regions.map((r) => `<option value="${r}"${sel === r ? ' selected' : ''}>${m.name}: ${REGIONS[r].toLowerCase()}</option>`).join(''))).join('')}`;

const item = (x) => `<button data-act="pickEx" data-a="${esc(x.id)}"><span><b>${esc(x.name)}</b><span>${esc(targets(x))}</span></span></button>`;
function pickerBody(q) {
  if (q.trim()) {
    const r = search(q);
    return `${r.length ? `<div class="list">${r.slice(0, 40).map(item).join('')}</div>` : `<p class="empty">Nic takového v knihovně není. Můžeš si cvik vytvořit.</p>`}<button class="second wide" data-act="newEx" style="margin-top:12px">Vytvořit cvik „${esc(q.trim())}“</button>`;
  }
  const seen = new Set(), rec = [];
  for (const w of S.workouts.slice(0, 20)) for (const e of w.ex) if (!seen.has(e.id) && rec.length < 12) { seen.add(e.id); const x = getEx(e.id); if (!x.missing) rec.push(x); }
  const own = S.custom.map((c) => getEx(c.id)).filter((x) => !seen.has(x.id));
  const groups = MUSCLES.map((m) => [m.name, [...EXERCISES.filter((x) => muscleOf[x.p[0]] === m), ...own.filter((x) => muscleOf[x.p[0]] === m)]]).filter((g) => g[1].length);
  const none = own.filter((x) => !muscleOf[x.p[0]]);
  if (none.length) groups.push(['Bez svalu', none]);
  return `${rec.length ? `<div class="ghead">Naposledy použité</div><div class="list">${rec.map(item).join('')}</div>` : ''}${groups.map(([n, l]) => `<div class="ghead">${n}</div><div class="list">${l.map(item).join('')}</div>`).join('')}`;
}
export async function pickExercise(title = 'Přidat cvik') {
  const { el, closed } = dialog(`<div class="dtop"><div class="row"><h2>${esc(title)}</h2><button class="second" data-act="closeDialog">Zavřít</button></div><label><span class="sr">Hledat cvik</span><input type="search" data-inp="pickQ" placeholder="Cvik, sval nebo vlákna" autocomplete="off" enterkeyhint="search"></label></div><div class="res">${pickerBody('')}</div>`, { full: true, label: title });
  inputs.pickQ = (i) => { el.querySelector('.res').innerHTML = pickerBody(i.value); el.scrollTop = 0; };
  acts.pickEx = (b) => el.close(b.dataset.a);
  acts.newEx = async () => { const id = await createExercise(el.querySelector('input').value.trim()); if (id) el.close(id); };
  return (await closed) || null;
}

export async function createExercise(name = '') {
  const { el, closed } = dialog(`<form method="dialog" class="stack"><h2>Nový cvik</h2><label>Název<input name="n" required maxlength="80" value="${esc(name)}"></label><label>Hlavní sval<select name="r" required>${regionOptions('', 'Vyber')}</select></label><label>Co se zapisuje<select name="k"><option value="">Váha a opakování</option><option value="time">Čas</option></select></label><div class="row"><button type="button" class="second" data-act="closeDialog">Zpět</button><button class="primary" value="ok">Vytvořit cvik</button></div></form>`, { label: 'Nový cvik' });
  const f = el.querySelector('form');
  if ((await closed) !== 'ok') return null;
  const c = { id: 'c-' + uid(), name: f.n.value.trim(), p: [f.r.value], ...(f.k.value ? { kind: 'time' } : {}) };
  S.custom.push(c);
  save('custom');
  return c.id;
}
export const chevron = ICON.next;
