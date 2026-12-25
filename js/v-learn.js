// Learning: svaly, vlákna, páky, verdikty a stránka cviku.
import { S, save, getEx } from './store.js';
import { EXERCISES, norm } from './exercises.js';
import { MUSCLES, REGIONS, SOURCES, muscleOf, elbowVerdict } from './muscles.js';
import { CURLS, index, share, resistance } from './levers.js';
import { leverChart, resChart, armDrawing, tricepsChart, armBars, groupName, bars } from './charts.js';
import { DRAW } from './draw.js';
import { esc, num, num1, day, ICON, setText } from './util.js';
import { acts, inputs, changes, R, search, targets, regionOptions, chevron, ask, go, toast } from './ui.js';
import { addToWorkout } from './v-train.js';
import { history } from './stats.js';

const pct = (v) => Math.round(v * 100) + ' %';
const exLink = (x) => `<a href="#/cvik/${esc(x.id)}"><span><b>${esc(x.name)}</b><span>${esc(targets(x))}</span></span>${chevron}</a>`;
const muscleLink = (m) => `<a href="#/sval/${m.id}"><span><b>${m.name}</b><span>${m.sub}</span></span>${chevron}</a>`;

/* ---------- přehled ---------- */
let q = '';
function results() {
  if (!q.trim()) return `<div class="list">${MUSCLES.map(muscleLink).join('')}</div><h2 style="padding:8px 4px 0">Všechny cviky</h2><div class="list">${[...EXERCISES, ...S.custom.map((c) => getEx(c.id))].sort((a, b) => a.name.localeCompare(b.name, 'cs')).map(exLink).join('')}</div>`;
  const words = norm(q).split(' ').filter(Boolean);
  const ms = MUSCLES.filter((m) => { const t = norm([m.name, m.sub, ...m.regions.map((r) => REGIONS[r]), ...m.actions.flat()].join(' ')); return words.every((w) => t.includes(w)); }), xs = search(q);
  if (!ms.length && !xs.length) return '<div class="list"><p class="empty">Nic jsem nenašel. Zkus sval, vlákna nebo anglický název cviku.</p></div>';
  return `${ms.length ? `<div class="list">${ms.map(muscleLink).join('')}</div>` : ''}${xs.length ? `<div class="list">${xs.map(exLink).join('')}</div>` : ''}`;
}
export const learn = () => `<header class="top"><h1>Learning</h1></header><label><span class="sr">Hledat sval, vlákna nebo cvik</span><input type="search" data-inp="learnQ" value="${esc(q)}" placeholder="Sval, vlákna nebo cvik" autocomplete="off" enterkeyhint="search"></label><div id="res" style="display:flex;flex-direction:column;gap:14px">${results()}</div>`;
inputs.learnQ = (i) => { q = i.value; document.getElementById('res').innerHTML = results(); };

/* ---------- interaktivní graf lokte ---------- */
const E = {};
const curlOf = (c) => CURLS.find((x) => x.id === E[c.muscle].id);
// U brachialis a brachioradialis se počítá podíl obou dohromady.
const part = (mu, a, grip) => (mu === 'bic' ? share('bic', a, grip) : 1 - share('bic', a, grip));
const avg = (mu, c) => (mu === 'bic' ? index('bic', c.tilt, c.grip) : 1 - index('bic', c.tilt, c.grip));
function elbow(c) {
  E[c.muscle] ??= { id: c.curls[0], angle: CURLS.find((x) => x.id === c.curls[0]).tilt };
  const cur = curlOf(c), a = E[c.muscle].angle, bic = c.muscle === 'bic';
  return `<section class="card"><h2>${bic ? 'Který cvik mu sedí nejvíc' : 'Který cvik jim sedí nejvíc'}</h2><p class="small">Procento říká, jak velký díl páky ${bic ? 'má biceps' : 'mají tyhle dva svaly dohromady'} tam, kde je cvik těžký.</p>
<div class="stack">${c.curls.map((id) => CURLS.find((x) => x.id === id)).map((x) => `<button class="pick" data-act="curl" data-a="${x.id}" data-b="${c.muscle}" aria-pressed="${x.id === cur.id}"><span><b>${x.name}</b><span>Nejtěžší při ${x.tilt}°</span></span><em>${num1(avg(c.muscle, x) * 100)} %</em></button>`).join('')}</div>
<div class="lab2"><div id="eArm">${armDrawing(cur, a)}</div><div class="stack" style="gap:10px" id="eNum">${nums(c, cur, a)}</div></div>
<label style="font-weight:600;font-size:14px">Ohni loket<input type="range" min="20" max="120" value="${a}" data-inp="angle" data-a="${c.muscle}"></label></section>
<section class="card"><h2>Páka svalů v lokti</h2><div id="eLev">${leverChart(cur.grip, c.muscle, a)}</div><h2>Odpor cviku: ${cur.name}</h2><div id="eRes">${resChart(cur.tilt, a)}</div><p class="small">Páky jsou naměřené od 20 do 120°, Murray 1995, odečtené z grafu. Odpor je spočítaný pro jednoručku.</p></section>
${verdict([`${cur.name}, ${elbowVerdict(c.muscle, cur)[0]}`, elbowVerdict(c.muscle, cur)[1]])}`;
}
const nums = (c, cur, a) => `<div><strong>${a}°</strong>ohnutí lokte</div><div><strong style="color:var(--res)">${pct(resistance(cur.tilt, a))}</strong>z max. odporu</div><div><strong style="color:var(--hot)">${pct(part(c.muscle, a, cur.grip))}</strong>${c.muscle === 'bic' ? 'páky má biceps' : 'páky mají oba svaly'}</div>`;
acts.curl = (b) => { E[b.dataset.b] = { id: b.dataset.a, angle: CURLS.find((x) => x.id === b.dataset.a).tilt }; R.render(); };
inputs.angle = (i) => {
  const mu = i.dataset.a, a = +i.value, c = { muscle: mu }, $ = (id) => document.getElementById(id);
  E[mu].angle = a;
  const cur = curlOf(c);
  $('eArm').innerHTML = armDrawing(cur, a); $('eNum').innerHTML = nums(c, cur, a); $('eLev').innerHTML = leverChart(cur.grip, mu, a); $('eRes').innerHTML = resChart(cur.tilt, a);
};

/* ---------- sval ---------- */
const verdict = ([t, p]) => `<section class="card verdict"><h2>Verdikt: ${esc(t)}</h2><p>${esc(p)}</p></section>`;
const chart = (c) => {
  if (c.type === 'elbow') return elbow(c);
  if (c.type === 'triceps') return `<section class="card"><h2>Páka tricepsu v lokti</h2>${tricepsChart()}<p class="small">Vodorovně ohnutí lokte. Největší páka je skoro v natažení, Murray 1995, odečteno z grafu.</p></section>`;
  if (c.type === 'growth') return `<section class="card"><h2>${esc(c.title)}</h2>${c.rows ? bars(c.rows, Math.max(...c.rows.map((r) => r[1])), c.unit) : ''}${c.text ? `<p class="soft">${esc(c.text)}</p>` : ''}</section>`;
  const key = c.type === 'hip' ? 'hip' : c.group;
  return `<section class="card"><h2>Největší páka: ${groupName(key).toLowerCase()}</h2>${armBars(key, c.focus)}<p class="small">${c.type === 'hip' ? 'S ohýbáním kyčle páka gluteu maximu klesá. Hamstringům roste do 35° a adductoru magnu do 75°, pak klesá. Németh 1985.' : 'Průměr z více studií, Hik a Ackland 2019.'}</p>${c.note ? `<p class="soft">${esc(c.note)}</p>` : ''}</section>`;
};
const MANY = new Set(['ramena', 'lats', 'zada', 'flexory', 'hamstringy', 'hyzde', 'adduktory', 'vzprimovace']);
export function muscle(id) {
  const m = MUSCLES.find((x) => x.id === id);
  if (!m) return learn();
  const best = new Set(m.fibres.flatMap((f) => f[2])), more = [...EXERCISES, ...S.custom.map((c) => getEx(c.id))].filter((x) => !best.has(x.id) && x.p.some((r) => m.regions.includes(r)));
  return `<header class="top"><div><a class="back" href="#/learning" data-act="back">${ICON.back}Zpět</a><h1>${m.name}</h1></div></header>
<section class="card"><h2>${MANY.has(id) ? 'Co dělají' : 'Co dělá'}</h2>${m.lead ? `<p class="soft">${esc(m.lead)}</p>` : ''}<dl class="facts">${m.actions.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></section>
<section class="card"><h2>${MANY.has(id) ? 'Čím je izolovat' : 'Čím ho izolovat'}</h2>${m.fibres.map(([r, act, xs]) => `<div class="fib"><h3>${REGIONS[r]}</h3><p class="small">${esc(act)}</p><div class="chips">${xs.map((x) => `<a href="#/cvik/${x}">${esc(getEx(x).name)}</a>`).join('')}</div></div>`).join('')}<p class="small">Světle je první volba.</p></section>
${m.charts.map(chart).join('')}
${m.verdict ? verdict(m.verdict()) : ''}
${m.extra ? `<section class="card"><h2>${esc(m.extra[0])}</h2><p class="soft">${esc(m.extra[1])}</p></section>` : ''}
<section class="card"><h2>Jak moc tomu věřit</h2><dl class="facts">${m.trust.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>${m.src.length ? `<div class="links">${m.src.map((s) => `<a href="${SOURCES[s][1]}" target="_blank" rel="noopener">${SOURCES[s][0]}</a>`).join('')}</div><p class="small">Studie jsou vyhledané přes PubMed.</p>` : ''}</section>
${more.length ? `<h2 style="padding:6px 4px 0">Další cviky</h2><div class="list">${more.map(exLink).join('')}</div>` : ''}`;
}

/* ---------- cvik ---------- */
export function exercise(id) {
  const x = getEx(id);
  if (x.missing) return `<header class="top"><h1>Cvik nenalezen</h1></header><a class="back" href="#/learning">${ICON.back}Learning</a>`;
  const rel = x.own && x.base ? getEx(x.base) : null, h = history(S.workouts, id).reverse().slice(0, 5);
  const ms = [...new Set(x.p.map((r) => muscleOf[r]).filter(Boolean))], tk = 'https://www.tiktok.com/search?q=' + encodeURIComponent((x.name + ' exercise').replace(/[()]/g, ''));
  return `<header class="top"><div><a class="back" href="#/learning" data-act="back">${ICON.back}Zpět</a><h1>${esc(x.name)}</h1><p class="sub">${esc(targets(x))}</p></div></header>
${x.pair ? `<div class="seg" role="group" aria-label="Verze cviku">${[x, getEx(x.pair[0])].sort((a, b) => (a.label > b.label ? 1 : -1)).map((v) => `<a href="#/cvik/${v.id}" data-act="swap"${v.id === id ? ' aria-current="page"' : ''}>${v.label}</a>`).join('')}</div>` : ''}
<section class="card">${x.draw ? DRAW[x.draw] : ''}${x.act ? `<h2>${esc(x.act)}</h2>` : ''}${x.why ? `<p class="soft">${esc(x.why)}</p>` : '<p class="soft">Vlastní cvik. Setup si můžeš zapsat dolů do poznámky.</p>'}${x.hard ? `<p class="small">Odpor: ${esc(x.hard)}.</p>` : ''}${x.eq ? `<p class="small">Vybavení: ${esc(x.eq)}</p>` : ''}${x.basis ? `<p class="small">Podklad: ${esc(x.basis)}</p>` : ''}${ms.length ? `<div class="chips">${ms.map((m) => `<a href="#/sval/${m.id}" style="background:var(--field);color:var(--text)">Páky a verdikt: ${m.name}</a>`).join('')}</div>` : ''}</section>
${x.steps.length ? `<section class="card"><h2>Setup krok za krokem</h2>${rel ? `<p class="small">Převzatý z příbuzného cviku <a href="#/cvik/${rel.id}">${esc(rel.name)}</a>, detaily se můžou lišit.</p>` : ''}<ol>${x.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><p class="err"><strong>Častá chyba:</strong> ${esc(x.err)}</p>${x.note ? `<p class="small">${esc(x.note)}</p>` : ''}</section>` : ''}
<section class="card"><label for="note"><h2>Moje nastavení</h2></label><input id="note" data-inp="note" data-a="${esc(id)}" value="${esc(S.notes[id] ?? '')}" maxlength="200" placeholder="Třeba kladka 14, manžeta 2. dírka" autocomplete="off"><p class="small">Ukáže se ti u cviku při každém tréninku.</p></section>
<button class="primary" data-act="addEx" data-a="${esc(id)}">${S.active ? 'Přidat do rozdělaného tréninku' : 'Začít trénink s tímhle cvikem'}</button>
${h.length ? `<section class="card"><h2>Naposledy</h2><table class="hist">${h.map((r) => `<tr><td>${day(r.t)}</td><td>${r.sets.filter((s) => !s.warm).map(setText).join(', ')}</td></tr>`).join('')}</table></section>` : ''}
<section class="card"><h2>Videa${x.src ? ' a zdroje' : ''}</h2><div class="links">${(x.src ?? []).map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}<a href="${esc(tk)}" target="_blank" rel="noopener">Hledat ${esc(x.name)} na TikToku</a></div></section>
${x.own ? `<section class="card"><h2>Upravit vlastní cvik</h2><label>Název<input data-inp="cName" data-a="${esc(id)}" value="${esc(x.name)}" maxlength="80" autocomplete="off"></label><label>Hlavní sval<select data-chg="cReg" data-a="${esc(id)}">${regionOptions(S.custom.find((c) => c.id === id).p?.[0] ?? '', rel ? 'Stejně jako ' + rel.name : 'Není nastavený')}</select></label>${S.workouts.some((w) => w.ex.some((e) => e.id === id)) ? '' : `<button class="danger" data-act="cDel" data-a="${esc(id)}">Smazat cvik</button>`}</section>` : ''}`;
}
inputs.note = (i) => { const v = i.value.trim(); if (v) S.notes[i.dataset.a] = v; else delete S.notes[i.dataset.a]; save('notes'); };
acts.addEx = (b) => addToWorkout(b.dataset.a);
acts.swap = (b, e) => { e.preventDefault(); location.replace(b.getAttribute('href')); };
const own = (el) => S.custom.find((c) => c.id === el.dataset.a);
inputs.cName = (i) => { if (i.value.trim()) { own(i).name = i.value.trim(); save('custom'); } };
changes.cReg = (s) => { const c = own(s); if (s.value) c.p = [s.value]; else delete c.p; save('custom'); R.render(); toast('Sval je uložený.'); };
acts.cDel = async (b) => {
  const id = b.dataset.a;
  if (S.active?.ex.some((e) => e.id === id) || S.routines.some((r) => r.ex.some((e) => e.id === id))) { toast('Cvik je v rutině nebo v tréninku. Nejdřív ho odtamtud odeber.'); return; }
  if (await ask('Smazat cvik?', 'V žádném tréninku není, takže o historii nepřijdeš.', 'Smazat cvik', true)) { S.custom = S.custom.filter((c) => c.id !== id); save('custom'); go('#/learning'); }
};
export { num };
