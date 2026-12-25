// Trénink: přehled, rozdělaný trénink, rutiny, historie.
import { S, save, putWorkouts, delWorkout, getEx, last } from './store.js';
import { esc, num, num1, parseNum, plural, sets as nSets, day, clock, duration, uid, ICON, setText } from './util.js';
import { acts, inputs, R, go, ask, toast, pickExercise, targets, chevron } from './ui.js';
import { best } from './stats.js';
import { toRoutine } from './hevy.js';

let editMode = false, audio = null, lock = null;
const blank = (warm) => ({ kg: '', reps: '', rir: '', sec: '', ...(warm ? { warm: true } : {}) });
const str = (v) => (v == null ? '' : num(v).replace(/\s/g, ''));

/* ---------- domů ---------- */
const routineOf = (w) => S.routines.find((x) => x.id === w.rid) ?? S.routines.find((x) => x.name === w.name);
const lastRun = (r) => S.workouts.find((w) => w.rid === r.id || w.name === r.name);
const wline = (w) => `<a href="#/t/${esc(w.id)}"><span><b>${esc(w.name)}</b><span>${day(w.start)}, ${nSets(w.ex.reduce((a, e) => a + e.sets.length, 0))}, ${duration(w.end - w.start)}</span></span>${chevron}</a>`;

export function home() {
  if (S.active) return workout();
  const r = S.routines;
  // Aplikace na ploše iPhonu má vlastní úložiště, data ze Safari v ní nebudou.
  const install = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  return `<header class="top"><h1>Trénink</h1></header>
${install ? '<section class="card"><h2>Nejdřív si dej Páku na plochu</h2><p class="soft">Klepni v Safari na Sdílet, pak na Přidat na plochu a dál ji otevírej odtamtud. Tréninky zapsané tady v Safari by se do ní nepřenesly.</p></section>' : ''}
${S.workouts.length ? '' : `<section class="card"><h2>Přenes si historii z Hevy</h2><p class="soft">V Hevy otevři Profil, Settings, Export &amp; Import Data a dej Export Workouts. Soubor ulož do telefonu a vyber ho tady.</p>${importButton('primary')}<p class="small">Páka z něj udělá i rutiny a předvyplní ti minulé váhy.</p></section>`}
${r.map((x) => { const l = lastRun(x); return `<section class="card"><div class="exhead" style="padding:0"><div><h2>${esc(x.name)}</h2><p class="small">${l ? 'Naposledy ' + day(l.start) : 'Ještě necvičeno'}</p></div><a href="#/r/${esc(x.id)}">Upravit</a></div><p class="soft">${x.ex.map((e) => esc(getEx(e.id).name)).join(', ') || 'Zatím bez cviků'}</p><button class="primary" data-act="startRoutine" data-a="${esc(x.id)}">Začít ${esc(x.name)}</button></section>`; }).join('')}
<div class="row"><button class="second" data-act="startEmpty">Prázdný trénink</button><button class="second" data-act="newRoutine">Nová rutina</button></div>
${S.workouts.length ? `<h2 style="padding:6px 4px 0">Poslední tréninky</h2><div class="list">${S.workouts.slice(0, 5).map(wline).join('')}</div>${S.workouts.length > 5 ? `<a class="back" href="#/historie" style="padding:0 4px">Celá historie, ${plural(S.workouts.length, 'trénink', 'tréninky', 'tréninků')} ${chevron}</a>` : ''}` : ''}`;
}
export const importButton = (cls = 'second') => `<label class="${cls} wide" style="display:grid;place-items:center;cursor:pointer;border-radius:12px;min-height:50px;font-weight:700">Vybrat soubor z Hevy<input class="sr" type="file" accept=".csv,text/csv,text/comma-separated-values,text/plain" data-chg="hevyFile"></label>`;

export function historyList() {
  let m = '';
  return `<header class="top"><div><a class="back" href="#/" data-act="back">${ICON.back}Zpět</a><h1>Historie</h1></div></header>${S.workouts.map((w) => {
    const k = new Date(w.start).toLocaleDateString('cs-CZ', { month: 'long', year: 'numeric' }), h = k !== m ? `${m ? '</div>' : ''}<div class="ghead">${k}</div><div class="list">` : '';
    m = k;
    return h + wline(w);
  }).join('')}${m ? '</div>' : '<p class="empty">Zatím tu nic není.</p>'}`;
}

/* ---------- start ---------- */
function begin(a) { S.active = { id: 'w-' + uid(), name: 'Trénink', start: Date.now(), ex: [], ...a }; editMode = false; save('active'); navigator.storage?.persist?.(); go('#/'); }
const free = async () => {
  if (!S.active) return true;
  toast('Nejdřív dokonči rozdělaný trénink.', ['Otevřít', () => go('#/')]);
  return false;
};
const fill = (e) => ({ id: e.id, sets: [...Array(e.warm || 0).fill(1), ...Array(e.sets || 1).fill(0)].map(blank) });
acts.startEmpty = async () => { if (await free()) begin({ name: new Date().toLocaleDateString('cs-CZ', { weekday: 'long' }).replace(/^./, (c) => c.toUpperCase()) }); };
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
  toast(getEx(id).name + ' je v tréninku.');
}

/* ---------- rozdělaný trénink ---------- */
const prevOf = (e) => last(e.id, S.active.id)?.sets ?? [];
function ghost(e, i, prev) {
  const s = e.sets[i], k = e.sets.slice(0, i).filter((x) => !!x.warm === !!s.warm).length, p = prev.filter((x) => !!x.warm === !!s.warm)[k];
  if (p) return { p, kg: str(p.kg), reps: str(p.reps), sec: str(p.sec) };
  const up = e.sets.slice(0, i).reverse().find((x) => !!x.warm === !!s.warm && x.done);
  return up ? { kg: up.kg, reps: up.reps, sec: up.sec } : { kg: '', reps: '', sec: '' };
}
const counts = () => { const all = S.active.ex.flatMap((e) => e.sets); return [all.filter((s) => s.done).length, all.length]; };
const doneText = () => { const [d, n] = counts(); return n ? `${d} z ${plural(n, 'série', 'sérií', 'sérií')} hotovo` : 'Přidej první cvik'; };

function exCard(e, ei) {
  const x = getEx(e.id), prev = prevOf(e), time = x.kind === 'time', note = S.notes[e.id];
  let no = 0;
  const f = (i, k, label, ph) => `<input class="${e.sets[i].done ? 'done' : ''}" inputmode="${k === 'kg' || k === 'rir' ? 'decimal' : 'numeric'}" autocomplete="off" data-inp="set" data-a="${ei}" data-b="${i}" data-k="${k}" value="${esc(e.sets[i][k])}" placeholder="${esc(ph)}" aria-label="${label}, ${i + 1}. řádek">`;
  return `<section class="card ex"><div class="exhead"><div><h2>${esc(x.name)}</h2><p class="small">${esc(targets(x))}</p></div><a href="#/cvik/${esc(e.id)}">Setup</a></div>
${note ? `<p class="mynote">${esc(note)}</p>` : ''}
${editMode ? `<div class="tools"><button data-act="exUp" data-a="${ei}" aria-label="Posunout nahoru"${ei ? '' : ' disabled'}>${ICON.up}</button><button data-act="exDown" data-a="${ei}" aria-label="Posunout dolů"${ei < S.active.ex.length - 1 ? '' : ' disabled'}>${ICON.down}</button><button data-act="exSwap" data-a="${ei}">Vyměnit</button><button class="danger" data-act="exDel" data-a="${ei}">Odebrat cvik</button></div>` : ''}
<div class="log"><span class="h"><span class="sr">Série</span></span><span class="h l">Minule</span><span class="h">kg</span><span class="h">${time ? 's' : 'Opak.'}</span><span class="h">RIR</span><span class="h"><span class="sr">Hotovo</span></span>
${e.sets.map((s, i) => { const g = ghost(e, i, prev); if (!s.warm) no++; return `<button class="no${s.warm ? ' warm' : ''}" data-act="warm" data-a="${ei}" data-b="${i}" aria-label="${s.warm ? 'Zahřívací série, přepnout na pracovní' : no + '. pracovní série, přepnout na zahřívací'}">${s.warm ? 'Z' : no}</button><span class="prev">${g.p ? setText(g.p) : '–'}</span>${f(i, 'kg', 'Váha v kg', g.kg)}${time ? f(i, 'sec', 'Čas v sekundách', g.sec) : f(i, 'reps', 'Opakování', g.reps)}${f(i, 'rir', 'Opakování v rezervě', '')}<button class="tick" data-act="tick" data-a="${ei}" data-b="${i}" aria-pressed="${!!s.done}" aria-label="Série hotová">${ICON.check}</button>`; }).join('')}</div>
<div class="row"><button class="quiet" data-act="setAdd" data-a="${ei}">Přidat sérii</button><button class="quiet" data-act="setDel" data-a="${ei}"${e.sets.length > 1 ? '' : ' disabled'}>Ubrat sérii</button></div></section>`;
}
function workout() {
  const a = S.active;
  return `<header class="top sticky"><div style="flex:1"><label><span class="sr">Název tréninku</span><input class="wname" data-inp="wname" value="${esc(a.name)}" autocomplete="off"></label><p class="sub" id="doneText">${doneText()}</p></div><button class="primary" data-act="finish">${a.edit ? 'Uložit' : 'Dokončit'}</button></header>
${a.ex.map(exCard).join('')}
<button class="${a.ex.length ? 'second' : 'primary'}" data-act="exAdd">Přidat cvik</button>
${a.ex.length ? `<button class="second" data-act="editMode" aria-pressed="${editMode}">${editMode ? 'Hotovo s úpravami' : 'Změnit pořadí nebo cviky'}</button><p class="small" style="padding:0 4px">Klepnutím na číslo série ji přepneš na zahřívací (Z). Prázdná pole se při odškrtnutí doplní z minula.</p>` : ''}
<button class="danger" data-act="discard">${a.edit ? 'Zahodit změny' : 'Zahodit trénink'}</button>`;
}
const upd = () => { save('active'); R.render(); };
inputs.wname = (i) => { S.active.name = i.value; save('active'); };
inputs.set = (i) => { S.active.ex[+i.dataset.a].sets[+i.dataset.b][i.dataset.k] = i.value; i.classList.remove('bad'); save('active'); };
acts.warm = (b) => { const s = S.active.ex[+b.dataset.a].sets[+b.dataset.b]; s.warm = !s.warm; upd(); };
acts.setAdd = (b) => { S.active.ex[+b.dataset.a].sets.push(blank()); upd(); };
acts.setDel = async (b) => { const l = S.active.ex[+b.dataset.a].sets; if (l.at(-1).done && !(await ask('Ubrat hotovou sérii?', 'Poslední série už je odškrtnutá.', 'Ubrat sérii', true))) return; l.pop(); upd(); };
const move = (i, d) => { const l = S.active.ex; [l[i], l[i + d]] = [l[i + d], l[i]]; upd(); };
acts.exUp = (b) => move(+b.dataset.a, -1);
acts.exDown = (b) => move(+b.dataset.a, 1);
acts.exDel = async (b) => { const i = +b.dataset.a, e = S.active.ex[i]; if (e.sets.some((s) => s.done) && !(await ask('Odebrat cvik?', 'Přijdeš o jeho odškrtnuté série.', 'Odebrat cvik', true))) return; S.active.ex.splice(i, 1); upd(); };
acts.exSwap = async (b) => { const id = await pickExercise('Vyměnit cvik'); if (!id) return; const e = S.active.ex[+b.dataset.a]; e.id = id; delete e.note; upd(); };
acts.exAdd = async () => { const id = await pickExercise(); if (!id) return; const l = last(id); S.active.ex.push(fill({ id, sets: l ? l.sets.filter((s) => !s.warm).length || 3 : 3 })); upd(); window.scrollTo({ top: document.body.scrollHeight }); };
acts.editMode = () => { editMode = !editMode; R.render(); };
acts.discard = async () => {
  const a = S.active, n = counts()[0];
  if ((a.edit || n) && !(await ask(a.edit ? 'Zahodit změny?' : 'Zahodit trénink?', a.edit ? 'Trénink zůstane tak, jak byl.' : `Přijdeš o ${plural(n, 'odškrtnutou sérii', 'odškrtnuté série', 'odškrtnutých sérií')}.`, 'Zahodit', true))) return;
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
    if ((k === key && !parseNum(s[k])) || (s[k] !== '' && parseNum(s[k]) === null)) { Object.assign(s, was); bad(b, k); toast(k === key ? (key === 'sec' ? 'Doplň čas v sekundách.' : 'Doplň počet opakování.') : 'Tady musí být číslo.'); return; }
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
  if (!d) { toast('Nejdřív odškrtni aspoň jednu sérii.'); return; }
  if (d < n && !(await ask(a.edit ? 'Uložit trénink?' : 'Dokončit trénink?', `${plural(n - d, 'neodškrtnutá série', 'neodškrtnuté série', 'neodškrtnutých sérií')} se neuloží.`, a.edit ? 'Uložit' : 'Dokončit'))) return;
  const now = Date.now(), end = a.edit ? a.end : now - (a.tick ?? now) > 3600000 ? a.tick : now;
  const w = { id: a.id, name: a.name.trim() || 'Trénink', start: a.start, end, ...(a.rid ? { rid: a.rid } : {}), ...(a.src ? { src: a.src } : {}), ex: a.ex.map((e) => ({ id: e.id, ...(e.note ? { note: e.note } : {}), sets: e.sets.filter((s) => s.done).map(pack) })).filter((e) => e.sets.length) };
  await putWorkouts([w]);
  S.active = null; stopRest(); await save('active');
  go('#/t/' + w.id);
};

/* ---------- detail tréninku ---------- */
export function detail(id) {
  const w = S.workouts.find((x) => x.id === id);
  if (!w) return `<header class="top"><h1>Trénink nenalezen</h1></header><a class="back" href="#/">${ICON.back}Na trénink</a>`;
  const before = S.workouts.filter((x) => x.start < w.start), r = routineOf(w);
  const n = w.ex.reduce((a, e) => a + e.sets.filter((s) => !s.warm).length, 0);
  return `<header class="top"><div><a class="back" href="#/" data-act="back">${ICON.back}Zpět</a><h1>${esc(w.name)}</h1><p class="sub">${day(w.start)}, ${duration(w.end - w.start)}, ${plural(n, 'pracovní série', 'pracovní série', 'pracovních sérií')}</p></div></header>
${w.ex.map((e) => {
    const x = getEx(e.id), b = best(e.sets), old = best(before.flatMap((q) => q.ex.filter((y) => y.id === e.id).flatMap((y) => y.sets)));
    let no = 0;
    return `<section class="card"><div class="exhead" style="padding:0"><h2>${esc(x.name)}</h2><a href="#/cvik/${esc(e.id)}">Cvik</a></div>${b && old && b.v > old.v + 0.05 ? `<p class="pr">Nejlepší odhad maxima zatím: ${num1(b.v)} kg, předtím ${num1(old.v)} kg</p>` : ''}${e.note ? `<p class="soft">${esc(e.note)}</p>` : ''}<table class="hist">${e.sets.map((s) => `<tr><td>${s.warm ? 'Zahřívací' : ++no + '. série'}</td><td>${s.rir != null ? 'RIR ' + num(s.rir) : ''}</td><td>${setText(s)}</td></tr>`).join('')}</table></section>`;
  }).join('')}
<button class="primary" data-act="repeat" data-a="${esc(w.id)}">Zopakovat trénink</button>
<div class="row"><button class="second" data-act="saveRoutine" data-a="${esc(w.id)}">${r ? 'Přepsat rutinu ' + esc(r.name) : 'Uložit jako rutinu'}</button><button class="second" data-act="editWorkout" data-a="${esc(w.id)}">Opravit zápis</button></div>
<button class="danger" data-act="delWorkout" data-a="${esc(w.id)}">Smazat trénink</button>`;
}
acts.saveRoutine = async (b) => {
  const w = S.workouts.find((x) => x.id === b.dataset.a), i = S.routines.indexOf(routineOf(w));
  if (i >= 0) {
    if (!(await ask('Přepsat rutinu?', `${S.routines[i].name} dostane cviky a počty sérií z tohohle tréninku.`, 'Přepsat rutinu'))) return;
    S.routines[i] = { ...toRoutine(w, S.routines[i].id), name: S.routines[i].name };
  } else S.routines.push(toRoutine(w, 'r-' + uid()));
  await save('routines'); toast(i >= 0 ? 'Rutina je přepsaná.' : 'Rutina je uložená.'); R.render();
};
acts.delWorkout = async (b) => { if (await ask('Smazat trénink?', 'Zmizí z historie i z grafů a nejde to vrátit.', 'Smazat trénink', true)) { await delWorkout(b.dataset.a); go('#/'); } };

/* ---------- rutina ---------- */
export function routine(id) {
  const r = S.routines.find((x) => x.id === id);
  if (!r) return `<header class="top"><h1>Rutina nenalezena</h1></header><a class="back" href="#/">${ICON.back}Na trénink</a>`;
  return `<header class="top"><div style="flex:1"><a class="back" href="#/" data-act="back">${ICON.back}Zpět</a><label><span class="sr">Název rutiny</span><input class="wname" data-inp="rname" data-r="${esc(id)}" value="${esc(r.name)}" autocomplete="off"></label><p class="sub">Změny se ukládají samy.</p></div></header>
${r.ex.map((e, i) => `<section class="card"><div class="exhead" style="padding:0"><div><h2>${esc(getEx(e.id).name)}</h2><p class="small">${esc(targets(getEx(e.id)))}</p></div><a href="#/cvik/${esc(e.id)}">Setup</a></div><div class="tools" style="padding:0"><button data-act="rSets" data-r="${esc(id)}" data-a="${i}" data-b="-1" aria-label="Ubrat sérii"${e.sets > 1 ? '' : ' disabled'}>−</button><span style="align-self:center;min-width:64px;text-align:center;font-weight:650">${nSets(e.sets)}</span><button data-act="rSets" data-r="${esc(id)}" data-a="${i}" data-b="1" aria-label="Přidat sérii">+</button><button data-act="rMove" data-r="${esc(id)}" data-a="${i}" aria-label="Posunout nahoru"${i ? '' : ' disabled'}>${ICON.up}</button><button class="danger" data-act="rDel" data-r="${esc(id)}" data-a="${i}">Odebrat</button></div></section>`).join('')}
<button class="second" data-act="rAdd" data-r="${esc(id)}">Přidat cvik</button>
${r.ex.length ? `<button class="primary" data-act="startRoutine" data-a="${esc(id)}">Začít ${esc(r.name)}</button>` : ''}
<button class="danger" data-act="rDelete" data-r="${esc(id)}">Smazat rutinu</button>`;
}
const rOf = (b) => S.routines.find((x) => x.id === b.dataset.r);
const rUpd = () => { save('routines'); R.render(); };
acts.newRoutine = () => { const r = { id: 'r-' + uid(), name: 'Nová rutina', ex: [] }; S.routines.push(r); save('routines'); go('#/r/' + r.id); };
inputs.rname = (i) => { rOf(i).name = i.value; save('routines'); };
acts.rSets = (b) => { rOf(b).ex[+b.dataset.a].sets += +b.dataset.b; rUpd(); };
acts.rMove = (b) => { const l = rOf(b).ex, i = +b.dataset.a; [l[i - 1], l[i]] = [l[i], l[i - 1]]; rUpd(); };
acts.rDel = (b) => { rOf(b).ex.splice(+b.dataset.a, 1); rUpd(); };
acts.rAdd = async (b) => { const id = await pickExercise(); if (id) { rOf(b).ex.push({ id, sets: 3, warm: 0 }); rUpd(); } };
acts.rDelete = async (b) => { if (await ask('Smazat rutinu?', 'Odcvičené tréninky zůstanou v historii.', 'Smazat rutinu', true)) { S.routines = S.routines.filter((x) => x.id !== b.dataset.r); save('routines'); go('#/'); } };

/* ---------- pauza ---------- */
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
  if (a?.restEnd && left <= 0) { if (left > -3) { beep(); toast('Pauza skončila.'); } stopRest(); save('active'); }
  const mode = left > 0 ? 'run' : a && !a.edit && a.ex.length && onTrain ? 'idle' : '';
  const key = mode + (mode === 'idle' ? S.rest : '');
  if (key !== shown) {
    shown = key;
    el.hidden = !mode;
    document.documentElement.style.setProperty('--rest', mode ? '56px' : '0px');
    el.innerHTML = mode === 'run' ? `<span>Pauza</span><div class="row"><button data-act="restAdd" data-a="-15" aria-label="Ubrat 15 sekund">−15</button><strong role="timer"></strong><button data-act="restAdd" data-a="15" aria-label="Přidat 15 sekund">+15</button><button data-act="restSkip">Přeskočit</button></div>`
      : mode === 'idle' ? `<span>Pauza po sérii</span><div class="row"><button data-act="restSet" data-a="-15" aria-label="Zkrátit pauzu o 15 sekund">−15</button><strong>${clock(S.rest)}</strong><button data-act="restSet" data-a="15" aria-label="Prodloužit pauzu o 15 sekund">+15</button></div>` : '';
  }
  if (mode === 'run') el.querySelector('strong').textContent = clock(left);
}
acts.restAdd = (b) => { S.active.restEnd += b.dataset.a * 1000; save('active'); R.rest(); };
acts.restSkip = () => { stopRest(); save('active'); R.rest(); };
acts.restSet = (b) => { S.rest = Math.min(600, Math.max(15, S.rest + +b.dataset.a)); save('rest'); R.rest(); };
