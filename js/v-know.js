// Know-how in Learning: pages on planes, cables, range of motion and muscles over two joints.
import { SRC, PEAKS, TURN, LAB, HEIGHT, NEAR, TOPICS, place, pull, hardest, match } from './knowhow.js';
import { A0, A1 } from './levers.js';
import { bars } from './charts.js';
import { getEx } from './store.js';
import { norm } from './exercises.js';
import { thumb } from './anim.js';
import './turn.js';
import { esc, num1 } from './util.js';
import { acts, inputs, R, head, pills, chevron, starts } from './ui.js';

const rad = Math.PI / 180, f = (v) => v.toFixed(1), at = (p) => p.map(f).join(' '), $ = (id) => document.getElementById(id);

/* ---------- pieces ---------- */
const card = (title, body) => `<section class="card"><h2>${title}</h2>${body}</section>`;
const text = (...ps) => ps.map((p) => `<p class="soft">${p}</p>`).join('');
const facts = (rows) => `<dl class="facts fit">${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
const steps = (l) => `<ol>${l.map((s) => `<li>${s}</li>`).join('')}</ol>`;
const verdict = (title, body) => `<section class="card verdict"><h2>Verdict: ${title}</h2><p>${body}</p></section>`;
const trust = (rows, src) => card('How much to trust this', `${facts(rows)}<div class="links">${src.map((s) => `<a href="${SRC[s][1]}" target="_blank" rel="noopener">${SRC[s][0]}</a>`).join('')}</div>${src.length ? '<p class="small">The studies were found through PubMed.</p>' : ''}`);
const tiles = (ids) => `<div class="opts">${ids.map((id) => `<a class="opt" href="#/exercise/${id}">${thumb(getEx(id))}<span>${esc(getEx(id).name)}</span></a>`).join('')}</div>`;
const chips = (ids) => `<div class="chips">${ids.map((id) => `<a href="#/exercise/${id}">${esc(getEx(id).name)}</a>`).join('')}</div>`;

/* ---------- planes ---------- */
const PLANES = [
  ['sagittal', 'Sagittal plane', 'Splits you into left and right. Moving in it means forward, back, up and down.', [['Flexion', 'Arm or thigh forward and up, elbow or knee bending'], ['Extension', 'The way back: pullovers, narrow rows, squats, deadlifts']], ['front-raise', 'close-pulldown', 'squat']],
  ['frontal', 'Frontal plane', 'Splits you into front and back. Moving in it means out to the side and back in.', [['Abduction', 'Away from the body: lateral raise, cable hip abduction'], ['Adduction', 'Back to the body: wide pulldown, frontal flaps']], ['db-lateral', 'keenan-frontal', 'cable-abduction']],
  ['transverse', 'Transverse plane', 'Splits you into top and bottom, at any height. Moving in it means around the body. Also called horizontal.', [['Horizontal adduction', 'Arm across the chest: flies, bench press'], ['Horizontal abduction', 'Arm back at shoulder height: rear delt fly, wide row'], ['Rotation', 'Turning the torso, the upper arm or the thigh']], ['cable-fly', 'cable-rear-delt', 'woodchop']],
];
const trio = () => `<div class="trio">${PLANES.map(([id, n]) => `<button data-act="jump" data-a="p-${id}"><turn-figure plane="${id}" small></turn-figure><span>${n.split(' ')[0]}</span></button>`).join('')}</div>`;

/* ---------- where muscles have their best leverage ---------- */
const PX = (a) => 124 + a * 1.35;
function peaks({ name, ends, rows }) {
  const h = rows.length * 28 + 30, lo = name === 'Elbow' ? A0 : 0;
  return `<div><h3>${name}</h3><svg role="img" aria-label="${name}: ${rows.map(([n, a, mm]) => `${n} best at ${a} degrees, ${num1(mm)} millimetres`).join('. ')}" viewBox="0 0 326 ${h}" class="chart"><path d="${[0, 30, 60, 90, 120].map((a) => `M${PX(a)} 8V${h - 22}`).join('')}" class="grid"/>
${rows.map(([n, a, mm], i) => `<path d="M${PX(lo)} ${22 + i * 28}H${PX(120)}" stroke="var(--steel)" stroke-width="2"/><circle cx="${PX(a)}" cy="${22 + i * 28}" r="${f(3 + mm / 10)}" fill="var(--hot)"/><g class="ax"><text x="0" y="${26 + i * 28}" style="fill:var(--text)">${n}</text><text x="326" y="${26 + i * 28}" text-anchor="end">${a}°</text></g>`).join('')}
<g class="ax"><text x="${PX(0)}" y="${h - 4}" text-anchor="middle">${ends[0]}</text><text x="${PX(90)}" y="${h - 4}" text-anchor="middle">${ends[1]}</text></g></svg></div>`;
}

/* ---------- cable lab ---------- */
let ex = 'lateral', goal = 0, pushed = false;
const now = Object.fromEntries(Object.entries(LAB).map(([k, p]) => [k, { h: p.h, d: p.d }]));
const M = 94, FLOOR = 228;
const the = (g) => (g === 'teres major' ? g : 'the ' + g);
function scene(p, { h, d }) {
  const jx = p.side < 0 ? 206 : 120, J = [jx, FLOOR - p.y * M], to = ([x, y]) => [jx + x * M, J[1] - y * M];
  const { at: t } = hardest(p, h, d), { hand, pulley, a } = place(p, h, d, t), [g, best] = p.goals[goal], P = to(pulley), H = to(hand);
  const line = (ps, c, w, more = '') => `<path d="M${ps.map((q) => at(to(q))).join('L')}" stroke="var(--${c})" stroke-width="${w}" stroke-linejoin="round" ${more}/>`;
  const ray = (deg, k = 1) => { const q = (p.lean + deg) * rad; return [p.len * k * Math.sin(q), -p.len * k * Math.cos(q)]; };
  const hip = p.view === 'bench' ? [0.37, -0.37] : [0, 0.93 - p.y], sho = [0, 1.46 - p.y];
  const body = p.view === 'bench' ? `${line([[0.47, -0.52], [-0.12, 0.07]], 'steel', 9)}${line([[0.3, -0.52], [0.72, -0.52]], 'steel', 9)}${line([[0.42, -0.52], [0.42, -p.y]], 'steel', 7)}${line([hip, [0.78, -0.37], [0.8, -p.y + 0.04]], 'bone', 9)}${line([[0, 0], hip], 'wire', 24)}`
    : p.view === 'front' ? `${[-0.1, 0.1].map((x) => line([[x - p.off, hip[1]], [x * 1.3 - p.off, 0.04 - p.y]], 'bone', 9)).join('')}${line([[-2 * p.off, 0], [-2 * p.off - 0.05, -0.62]], 'bone', 9)}<path d="M${[[-1.8 * p.off, -0.04], [-0.2 * p.off, -0.04], [-0.5 * p.off, -0.5], [-1.5 * p.off, -0.5]].map((q) => at(to(q))).join('L')}Z" fill="var(--wire)" stroke="var(--wire)" stroke-width="14" stroke-linejoin="round"/>`
      : `${line([hip, [0, 0.04 - p.y]], 'bone', 10)}${line([sho, hip], 'wire', 26)}`;
  const skull = to(p.view === 'bench' ? [-0.18, 0.2] : [-p.off, 1.7 - p.y]), up = p.len < 0.5 ? line([sho, [0, 0]], 'bone', 10) : '';
  const k = 1 + 9 / (p.len * M), wedge = [best - NEAR, best + NEAR].map((v) => at(to(ray(v, k)))), r = p.len * M * k;
  // A little square between the arm and the cable when they are at a right angle.
  const u = [(P[0] - H[0]), (P[1] - H[1])], n = Math.hypot(...u) || 1, c = [u[0] / n * 10, u[1] / n * 10], b = [-Math.sin(a) * 10, Math.cos(a) * -10], square = pull(p, h, d, t) > 0.995 && n > 22 ? `<path d="M${at([H[0] + c[0], H[1] + c[1]])}l${at(b)}l${at([-c[0], -c[1]])}" stroke="var(--text)" stroke-width="1.5"/>` : '';
  return `<svg role="img" aria-label="${p.name} with the pulley ${h} centimetres high and ${d} centimetres away. The cable is hardest with the arm at ${t} degrees, best leverage of ${the(g)} at ${best} degrees." viewBox="0 0 326 236" class="draw"><path d="M6 ${FLOOR + 4}H320" stroke="var(--steel)" stroke-width="3"/>
<path d="M${f(P[0])} ${FLOOR}V${f(FLOOR - 2.2 * M)}" stroke="var(--steel)" stroke-width="8"/>${body}<circle cx="${f(skull[0])}" cy="${f(skull[1])}" r="14" fill="var(--card)" stroke="var(--mute)" stroke-width="3"/>
<path d="M${at(J)}L${wedge[0]}A${f(r)} ${f(r)} 0 0 0 ${wedge[1]}Z" fill="var(--hot)" fill-opacity=".32"/>${up}${line([[0, 0], ray(p.range[0])], 'bone', 8, 'opacity=".25"')}${line([[0, 0], ray(p.range[1])], 'bone', 8, 'opacity=".25"')}
<path d="M${at(H)}L${at(P)}" stroke="var(--res)" stroke-width="2.5"/>${line([[0, 0], hand], 'bone', 10)}${square}<circle cx="${f(J[0])}" cy="${f(J[1])}" r="7" fill="var(--text)"/><circle cx="${f(H[0])}" cy="${f(H[1])}" r="7" fill="var(--res)"/><circle cx="${f(P[0])}" cy="${f(P[1])}" r="9" fill="var(--card)" stroke="var(--res)" stroke-width="3.5"/></svg>`;
}
function curve(p, { h, d }) {
  const [t0, t1] = p.range, X = (t) => 34 + (t - t0) * 284 / (t1 - t0), Y = (v) => 112 - v * 92, [g, best] = p.goals[goal], top = hardest(p, h, d);
  let l = '';
  for (let t = t0; t <= t1; t += 2) l += (t === t0 ? 'M' : 'L') + f(X(t)) + ' ' + f(Y(pull(p, h, d, t)));
  const lab = Math.min(Math.max(X(best), 34 + (g.length + 5) * 3.3), 318 - (g.length + 5) * 3.3), elbow = p.len < 0.5;
  return `<svg role="img" aria-label="Resistance from ${t0} to ${t1} degrees, largest at ${top.at} degrees" viewBox="0 0 326 134" class="chart">
<rect x="${f(X(best - NEAR))}" y="20" width="${f(X(best + NEAR) - X(best - NEAR))}" height="92" fill="var(--hot)" fill-opacity=".22"/><path d="M34 112H318M34 66H318M34 20H318" class="grid"/><path d="M${f(X(best))} 20V112" stroke="var(--hot)" stroke-width="2" stroke-dasharray="4 4"/>
<g class="ax"><text x="28" y="116" text-anchor="end">0</text><text x="28" y="70" text-anchor="end">50</text><text x="28" y="24" text-anchor="end">100</text><text x="34" y="130">${t0}° ${elbow ? 'straight' : 'arm down'}</text><text x="318" y="130" text-anchor="end">${t1}°</text>${elbow ? `<text x="${f(X(90))}" y="130" text-anchor="middle">90°</text>` : `<text x="${f(X(90))}" y="130" text-anchor="middle">90°</text>`}<text x="${f(lab)}" y="12" text-anchor="middle" style="fill:var(--hot);font-weight:600">${g} ${best}°</text></g>
<path d="${l}L${f(X(t1))} 112L34 112Z" fill="var(--res)" fill-opacity=".16"/><path d="${l}" stroke="var(--res)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${f(X(top.at))}" cy="${f(Y(top.v))}" r="5" class="dot" style="fill:var(--res)"/></svg>`;
}
function result(p, { h, d }) {
  const [g, best] = p.goals[goal], t = hardest(p, h, d), there = Math.round(pull(p, h, d, best) / t.v * 100), gap = Math.abs(t.at - best), are = /s$/.test(g) && g !== 'biceps' ? 'have' : 'has';
  return `<dl class="nums"><div><dd style="color:var(--res)">${t.at}°</dd><dt>hardest here</dt></div><div><dd style="color:var(--hot)">${best}°</dd><dt>best for ${the(g)}</dt></div><div><dd>${there} %</dd><dt>of the peak at ${best}°</dt></div></dl><p class="soft">${gap <= 5 ? `They meet. The rep is hardest where ${the(g)} ${are} the best leverage.` : gap <= NEAR ? `Close enough. The hardest point is ${gap}° from the best leverage of ${the(g)}.` : pushed && p.no ? p.no : `The rep is hardest ${gap}° ${t.at < best ? 'below' : 'above'} the point where ${the(g)} ${are} the best leverage.`}</p>${p.tip ? `<p class="small">${p.tip}</p>` : ''}`;
}
const say = (p, s) => ({ h: `${s.h} centimetres, hardest at ${hardest(p, s.h, s.d).at} degrees`, d: `${s.d} centimetres, hardest at ${hardest(p, s.h, s.d).at} degrees` });
function lab() {
  const p = LAB[ex], s = now[ex], v = say(p, s);
  return `<section class="card" id="lab"><h2>Move the pulley</h2>${pills('labEx', Object.entries(LAB).map(([k, x]) => [k, x.name]), ex)}${p.goals.length > 1 ? pills('labGoal', p.goals.map(([n], i) => [i, `For ${the(n)}`]), goal) : ''}
<div id="labPic">${scene(p, s)}</div><p class="mapkey"><i style="background:var(--res)"></i>Cable and resistance<i style="background:var(--hot)"></i>Best leverage</p><div id="labCur">${curve(p, s)}</div>
<div class="stack"><label>Pulley height <span class="soft" id="labH">${s.h} cm</span><input type="range" min="${HEIGHT[0]}" max="${HEIGHT[1]}" step="5" value="${s.h}" data-inp="labH" aria-valuetext="${v.h}"></label><label>Distance from the pulley <span class="soft" id="labD">${s.d} cm</span><input type="range" min="${p.dist[0]}" max="${p.dist[1]}" step="5" value="${s.d}" data-inp="labD" aria-valuetext="${v.d}"></label></div>
<button class="soft-hot" data-act="labSet">Set it for ${the(p.goals[goal][0])}</button><div class="stack" id="labSay">${result(p, s)}</div>${links(p)}</section>`;
}
// Exercises from a newer library may be missing here.
const links = (p) => { const l = p.ex.map(getEx).filter((x) => !x.missing); return l.length ? `<div class="chips">${l.map((x) => `<a href="#/exercise/${x.id}">How to: ${esc(x.name)}</a>`).join('')}</div>` : ''; };
const redo = () => { $('lab').outerHTML = lab(); };
function live() {
  const p = LAB[ex], s = now[ex], v = say(p, s);
  $('labPic').innerHTML = scene(p, s); $('labCur').innerHTML = curve(p, s); $('labSay').innerHTML = result(p, s); $('labH').textContent = s.h + ' cm'; $('labD').textContent = s.d + ' cm';
  document.querySelectorAll('#lab input').forEach((i) => { const k = i.dataset.inp === 'labH' ? 'h' : 'd'; i.value = s[k]; i.setAttribute('aria-valuetext', v[k]); });
}
acts.labEx = (b) => { ex = b.dataset.a; goal = 0; pushed = false; redo(); document.querySelector(`#lab [data-a="${ex}"]`).focus({ preventScroll: true }); };
acts.labGoal = (b) => { goal = +b.dataset.a; pushed = false; redo(); document.querySelector(`#lab [data-act="labGoal"][data-a="${goal}"]`).focus({ preventScroll: true }); };
acts.labSet = () => { const p = LAB[ex], s = now[ex], m = match(p, p.goals[goal][1], s.h, s.d); s.h = m.h; s.d = m.d; pushed = true; live(); };
inputs.labH = (i) => { now[ex].h = +i.value; pushed = false; live(); };
inputs.labD = (i) => { now[ex].d = +i.value; pushed = false; live(); };

/* ---------- pages ---------- */
const PAGES = {
  planes: () => `${card('Three ways to cut a body', `${trio()}<p class="soft">A plane is a flat sheet through the body. When an arm or a leg moves along that sheet, the exercise is in that plane.</p><p class="soft">It matters because a muscle can pull hard in one direction and hardly at all in another. Change the direction and you change what the exercise trains, even with the same machine.</p>`)}
${PLANES.map(([id, n, d, rows, xs], i) => `<section class="card" id="p-${id}" tabindex="-1"><h2>${n}</h2><p class="soft">${d}</p><turn-figure plane="${id}"></turn-figure>${i ? '' : '<p class="small">Drag the figure to turn it. Start sideways, then you can tilt it too.</p>'}${facts(rows)}${tiles(xs)}</section>`).join('')}
${card('Same muscle, other direction', `<p class="small">Largest leverage at the shoulder in each direction.</p>${TURN.map(([n, r]) => `<div class="stack"><h3>${n}</h3>${bars(r.map(([a, v], i) => [a, v, !i]), 62, 'mm')}</div>`).join('')}<p class="soft">The side delt is built for the frontal plane and the upper chest for the sagittal one. The lumbar lats need the arm to come down along your side. Teres major does not mind.</p>`)}
${card('Reading an exercise', facts([['Pulldown', 'Wide grip, elbows at your sides: frontal. Narrow grip, elbows in front: sagittal.'], ['Row', 'Elbows close: sagittal, more lats. Elbows out: transverse, more rear delt and upper back.'], ['Shoulder press', 'Elbows out: frontal, more side delt. Elbows in front: sagittal, front delt and upper chest.'], ['Press for chest', 'Elbows out: transverse, whole chest. Elbows tucked: closer to sagittal, upper chest and front delt.']]))}
${card('Between the planes', text('Your shoulder blade does not lie flat on your back. It points about 30 to 40° forward, and raising the arm in line with it is called the scapular plane. That is why cues for lateral raises and presses say elbows slightly in front of you. It is still mostly the frontal plane, and most shoulders find it more comfortable.'))}
${verdict('choose the direction first', 'Ask where the elbow or knee travels, not which machine you sit on. Direction decides which muscle has the leverage. Grip, handle and brand only change it when they change the path.')}
${trust([['Planes', 'Established anatomy'], ['Leverage', 'Measured on eight cadaver arms, one study'], ['Reading an exercise', 'Derived from leverage and anatomy, real reps mix planes']], ['ackland'])}<p class="small credit">3D figure made for SBL from the <a href="https://www.z-anatomy.com" target="_blank" rel="noopener">Z-Anatomy</a> model (BodyParts3D), licence <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</p>`,

  cables: () => `${card('What makes a rep heavy', `${text('The weight stays the same for the whole rep, its lever does not. A joint feels the weight times the distance between the joint and the line the weight pulls along. Draw that over the rep and you get its resistance curve.')}${facts([['Free weight', 'Pulls straight down. Hardest where the moving arm or leg is horizontal, nothing where it is vertical.'], ['Cable', 'Pulls towards the pulley. Hardest where the cable is at a right angle to the arm or leg, nothing where it runs along it.'], ['Machine', 'Its levers and cam decide, so two brands can feel completely different.']])}`)}
${lab()}
${card('Set it up in the gym', steps(['Decide where the rep should be hardest and put your arm there. The angles are on the page <a href="#/know/range">Range of motion</a>.', 'Look at the cable. At that point it should leave your hand at a right angle to your arm.', 'If it does not, move the pulley. When the pulley is at its limit, take a step closer or further away.', 'Do one slow rep. Where the cable runs along your arm the tension is gone, so end the rep before that.', 'Write the pulley number into My settings of the exercise.']))}
${card('Free weights cannot be moved', `<p class="soft">Their hardest point is given by gravity. You change it with the bench or by picking another exercise.</p><div><h3>Hardest near the stretch</h3>${chips(['db-fly', 'preacher-curl', 'toosa-curl', 'db-pullover'])}</div><div><h3>Hardest in the middle</h3>${chips(['db-curl', 'incline-curl', 'hammer-curl'])}</div><div><h3>Hardest at the end</h3>${chips(['db-lateral', 'db-rear-fly', 'hip-thrust'])}</div>`)}
${verdict('a right angle where the muscle is strong', 'It puts the load where the target muscle has the most to give, and you waste less of the rep. Do not expect a miracle from it. When studies moved the hardest point, with cable or dumbbell lateral raises and with cable or barbell preacher curls, the muscles grew the same.')}
${trust([['Geometry', 'Calculated for one stiff arm and average proportions at 178 cm. Your numbers will be a few degrees off.'], ['Best leverage', 'Measured on cadavers, only the angle of the peak. The shaded 15° around it is our choice.'], ['More growth', 'Not shown. Two studies compared different curves and found no difference.']], ['ackland', 'murray', 'larsenDelt', 'nunesCurl'])}`,

  range: () => `${card('One rep, several muscles', text('As a joint turns, every muscle around it gains or loses leverage. So the bottom and the top of one exercise can belong to different muscles, and cutting the range on purpose changes what you train.'))}
${card('Where each muscle is at its best', `<p class="small">The dot is the angle with the largest leverage, a bigger dot means more of it. At the shoulder 0° is an arm hanging down and 90° a horizontal one.</p>${Object.values(PEAKS).map(peaks).join('')}<p class="small">The shoulder was measured up to 120°, the elbow from 20 to 120°. A dot at 120° means the leverage was still growing there.</p>`)}
${card('What to do with it', facts([['Front raise', 'Up to about 80° the upper chest helps a lot. From there up the front delt is the one still gaining.'], ['Shoulder press', 'The full range with elbows out trains the front and the side delt. Only the part above shoulder height leaves more to the front delt.'], ['Lateral raise', 'The side delt peaks at shoulder height. Going higher adds front delt and upper traps.'], ['Pullover', 'Hands overhead suit the lower chest, from shoulder height down it is the lats. Teres major works in both.'], ['Curl', 'Around the middle the biceps has the most leverage, near full bend brachioradialis has more.']]))}
${card('Half reps or full reps', facts([['Arms', '30 trained people, 8 weeks. Half reps in the stretched part and full reps grew the same.'], ['Quads', '16 trained men, 8 weeks. The same result.'], ['The wrong half', 'In a review of 11 studies, half reps only in the shortened part mostly grew less than full ones.'], ['Longer muscle', 'A meta-analysis of 12 studies found almost no difference between training at longer and at shorter lengths.']]))}
${verdict('keep the stretched half', 'Full reps are the safe choice when you want everything a movement trains. Cut the range when you want one muscle out of it. And when you are too tired for full reps, drop the shortened half, not the stretched one.')}
${trust([['Angles', 'Measured on eight cadaver arms at the shoulder and on one at the elbow'], ['Front delt overhead', 'Disputed. This study saw it gain leverage in a front raise, two others saw it lose some.'], ['Splitting one exercise', 'Derived from leverage, nobody has measured growth'], ['Half and full reps', 'Measured growth, several studies']], ['ackland', 'hik', 'murray', 'wolf', 'plotkinRom', 'kassiano', 'varovic'])}`,

  joints: () => `${card('Two joints, one muscle', `${text('Some muscles cross two joints. When you move the second joint, the muscle starts the set longer or shorter, although the exercise looks the same.')}${facts([['Rectus femoris', 'Hip and knee. Lean back and it gets longer.'], ['Hamstrings', 'Hip and knee. Bend the hip and they get longer.'], ['Triceps long head', 'Shoulder and elbow. Raise the arm and it gets longer.'], ['Biceps', 'Shoulder and elbow. Bring the arm behind you and it gets longer.'], ['Gastrocnemius', 'Knee and ankle. Straighten the knee and it gets longer.']])}`)}
${card('Growth in 12 weeks', `<p class="small">Compare only inside a pair, every pair is a different study.</p>${[['Hamstrings, leg curl', [['Hip bent, seated', 14], ['Hip straight, lying', 9]]], ['Triceps long head, extension', [['Arm overhead', 28.5], ['Arm at the side', 19.6]]], ['Gastrocnemius lateral, calf raise', [['Knee straight', 12.4], ['Knee bent', 1.7]]], ['Biceps, dumbbell curl', [['Arm behind, incline', 22.1], ['Arm in front, preacher', 18.9]]]].map(([n, r]) => `<div class="stack"><h3>${n}</h3>${bars(r.map(([a, v], i) => [a, v, !i]), 30, '%')}</div>`).join('')}`)}
${card('Biceps is the exception', text('Two studies matched the resistance of both curls, so only the shoulder differed, and the biceps grew the same. In the dumbbell study above, the two curls are also heavy at different points, so the small difference may not come from the stretch. In the same study brachialis and brachioradialis grew more from the preacher curl.'))}
${card('The other way round', text('A muscle that is short at both ends can barely pull. You can use that to keep it out: with bent knees the gastrocnemius leaves a calf raise to the soleus, and in a glute bridge the hamstrings help less when your heels are close.'))}
${card('Exercises that use it', tiles(['seated-leg-curl', 'overhead-ext', 'leg-extension', 'standing-calf', 'incline-curl', 'rdl']))}
${verdict('set the other joint first', 'Sit for leg curls, lean back on leg extensions, keep the knees straight on calf raises and the arms overhead for the long head of the triceps. It costs nothing and is one of the few setup details with measured growth behind it. For the biceps choose the curl you like.')}
${trust([['Hamstrings, triceps, calves', 'Measured growth, one study each, 14 to 21 people, both sides of the body trained differently'], ['Rectus femoris', 'Measured growth, one study'], ['Biceps', 'Three studies, two without a difference'], ['Keeping a muscle out', 'Soleus is measured, the glute bridge is derived from anatomy']], ['maeoHam', 'maeoTri', 'kinoshita', 'larsenQuad', 'kobayashi', 'attarieh', 'larsenCurl'])}`,
};

/* ---------- list and search ---------- */
const G = (d) => `<i class="th none"><svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg></i>`;
const GLYPH = {
  planes: G('<path d="M16 3v26M5 9l22 14M27 9L5 23" opacity=".45"/><path d="M16 5l10 6v10l-10 6-10-6V11z"/>'),
  cables: G('<path d="M6 3v26" opacity=".45"/><circle cx="6" cy="8" r="3.4"/><path d="M9 10l12 9M27 9l-6 10"/><circle cx="27" cy="8" r="1.6" fill="currentColor"/>'),
  range: G('<path d="M7 27V7M7 27h20" opacity=".45"/><path d="M7 9a18 18 0 0 1 18 18"/><path d="M7 27L20 14"/>'),
  joints: G('<path d="M7 5l9 11-7 11"/><circle cx="16" cy="16" r="3"/><path d="M12 5c9 3 13 13 3 22" opacity=".45"/>'),
};
export const topicLink = (t) => `<a href="#/know/${t.id}">${GLYPH[t.id]}<span><b>${t.name}</b><span>${t.sub}</span></span>${chevron}</a>`;
export const topicList = () => `<div class="list">${TOPICS.map(topicLink).join('')}</div>`;
export const findTopics = (words) => TOPICS.filter((t) => { const s = norm(`${t.name} ${t.sub} ${t.tags}`); return words.every((w) => starts(s, w)); });
export function know(id) {
  const t = TOPICS.find((x) => x.id === id);
  if (!t) return `${head('Know-how', { back: '#/learning' })}${topicList()}`;
  const rest = TOPICS.filter((x) => x !== t);
  return `${head(t.name, { back: '#/learning', sub: `<p class="sub">${t.sub}</p>` })}${PAGES[id]()}<h2 class="sec">More know-how</h2><div class="list">${rest.map(topicLink).join('')}</div>`;
}
