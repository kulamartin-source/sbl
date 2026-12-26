import { ELBOW, A0, A1, arm, share, resistance, SHOULDER, HIP } from './levers.js';
import { esc, num, num1 } from './util.js';

const X = (a) => 30 + (a - A0) * 288 / (A1 - A0);
const line = (f) => { let s = ''; for (let a = A0; a <= A1; a += 2.5) s += (a === A0 ? 'M' : 'L') + X(a).toFixed(1) + ' ' + f(a).toFixed(1); return s; };
const AX = `<g class="ax"><text x="30" y="164">20°</text><text x="${X(70)}" y="164" text-anchor="middle">70°</text><text x="318" y="164" text-anchor="end">120°</text></g>`;

export function leverChart(grip, muscle, angle) {
  const y = (k) => (a) => 144 - arm(k, a) * 17.5, bic = muscle === 'bic';
  const pt = bic ? grip : 'brd', cx = X(angle).toFixed(1);
  return `<svg role="img" aria-label="Leverage of the three elbow flexors by angle. Brachioradialis keeps growing up to 120 degrees, the biceps peaks around 70 to 90 degrees." viewBox="0 0 326 172" class="chart">
<path d="M30 144H318M30 109H318M30 74H318M30 39H318" class="grid"/>
<g class="ax"><text x="22" y="148" text-anchor="end">0</text><text x="22" y="113" text-anchor="end">2</text><text x="22" y="78" text-anchor="end">4</text><text x="22" y="43" text-anchor="end">6</text><text x="0" y="14">cm</text></g>${AX}
<line x1="${cx}" y1="20" x2="${cx}" y2="144" class="cross"/>
<path d="${line(y('brd'))}" class="${bic ? 'l2' : 'l1'}" stroke-dasharray="${bic ? '12 5' : 'none'}"/>
<path d="${line(y('bra'))}" class="${bic ? 'l2' : 'l1'}" stroke-dasharray="2 5"/>
<path d="${line(y(grip))}" class="${bic ? 'l1' : 'l2'}" ${bic ? '' : 'stroke-dasharray="12 5"'}/>
<circle cx="${cx}" cy="${y(pt)(angle).toFixed(1)}" r="5" class="dot"/>
<g class="lab"><text x="318" y="34" text-anchor="end">Brachioradialis</text><text x="318" y="76" text-anchor="end">Brachialis</text><text x="${X(33)}" y="${(y(grip)(33) - 12).toFixed(1)}" text-anchor="middle">Biceps</text></g></svg>`;
}

export function resChart(tilt, angle) {
  const y = (a) => 104 - resistance(tilt, a) * 90, cx = X(angle).toFixed(1), l = line(y);
  return `<svg role="img" aria-label="Resistance of the exercise by elbow angle in percent of its maximum, hardest at ${tilt} degrees" viewBox="0 0 326 132" class="chart">
<path d="M30 104H318M30 59H318M30 14H318" class="grid"/>
<g class="ax"><text x="26" y="108" text-anchor="end">0</text><text x="26" y="63" text-anchor="end">50</text><text x="26" y="18" text-anchor="end">100</text><text x="30" y="124">20° almost straight</text><text x="318" y="124" text-anchor="end">120°</text></g>
<path d="${l}L318 104L30 104Z" fill="var(--res)" fill-opacity="0.16"/><path d="${l}" stroke="var(--res)" stroke-width="2.5"/>
<line x1="${cx}" y1="8" x2="${cx}" y2="104" class="cross"/><circle cx="${cx}" cy="${y(angle).toFixed(1)}" r="5" class="dot" style="fill:var(--res)"/></svg>`;
}

export function armDrawing(curl, angle) {
  const rad = Math.PI / 180, t = curl.tilt * rad, f = (curl.tilt - angle) * rad, r = (v) => v.toFixed(1);
  const E = [curl.sx + 80 * Math.cos(t), curl.sy + 80 * Math.sin(t)], H = [E[0] + 80 * Math.cos(f), E[1] + 80 * Math.sin(f)], n = [Math.sin(t), -Math.cos(t)];
  const p = (k, o) => [curl.sx + k * Math.cos(t) + o * n[0], curl.sy + k * Math.sin(t) + o * n[1]].map(r).join(' ');
  return `<svg role="img" aria-label="Arm during the exercise, elbow bent ${angle} degrees, the lever of the dumbbell in blue" viewBox="0 0 230 205" fill="none" stroke-linecap="round">
<path d="M${curl.sx} ${curl.sy}L${r(E[0])} ${r(E[1])}" stroke="var(--bone)" stroke-width="11"/><path d="M${r(E[0])} ${r(E[1])}L${r(H[0])} ${r(H[1])}" stroke="var(--bone)" stroke-width="8"/>
<path d="M${p(10, 11)}Q${p(44, 19)} ${r(E[0] + 17 * Math.cos(f))} ${r(E[1] + 17 * Math.sin(f))}" stroke="var(--hot)" stroke-width="13" stroke-linejoin="round"/>
<path d="M${r(E[0])} ${r(E[1])}H${r(H[0])}" stroke="var(--res)" stroke-width="3" stroke-dasharray="2 6"/><path d="M${r(H[0])} ${r(E[1])}V${r(H[1])}" stroke="var(--res)" stroke-width="1.5"/>
<circle cx="${curl.sx}" cy="${curl.sy}" r="10" fill="var(--text)"/><circle cx="${r(E[0])}" cy="${r(E[1])}" r="8" fill="var(--text)"/><circle cx="${r(H[0])}" cy="${r(H[1])}" r="13" fill="var(--card)" stroke="var(--text)" stroke-width="3"/></svg>`;
}

export function tricepsChart() {
  const y = (a) => 144 - arm('tri', a) * 40;
  return `<svg role="img" aria-label="Triceps leverage by elbow angle: 2.7 cm at 30 degrees, 1.7 cm at 110 degrees" viewBox="0 0 326 172" class="chart">
<path d="M30 144H318M30 104H318M30 64H318M30 24H318" class="grid"/>
<g class="ax"><text x="22" y="148" text-anchor="end">0</text><text x="22" y="108" text-anchor="end">1</text><text x="22" y="68" text-anchor="end">2</text><text x="22" y="28" text-anchor="end">3</text><text x="0" y="12">cm</text></g>${AX}
<path d="${line(y)}" class="l1"/>${[30, 110].map((a) => `<circle cx="${X(a).toFixed(1)}" cy="${y(a).toFixed(1)}" r="5" class="dot"/><text x="${X(a).toFixed(1)}" y="${(y(a) - 12).toFixed(1)}" text-anchor="middle" class="val">${num1(arm('tri', a))} cm</text>`).join('')}</svg>`;
}

export const bars = (rows, max, unit) => `<div class="bars">${rows.map(([n, v, hot]) => `<div>${esc(n)}</div><div class="bar"><i class="${hot ? 'hot' : ''}" style="width:calc((100% - 62px) * ${(v / max).toFixed(3)})"></i><span>${num(v)} ${unit}</span></div>`).join('')}</div>`;
export const armBars = (key, focus) => { const g = key === 'hip' ? HIP : SHOULDER[key]; return bars(g.rows.map(([n, v]) => [n, v, n === focus]), key === 'hip' ? 80 : 55, 'mm'); };
export const groupName = (key) => (key === 'hip' ? HIP : SHOULDER[key]).name;

// Which part of the movement an exercise covers. rom as in exercises.js, peaks: [name, angle, main muscle or not], from the lowest angle.
const D = (a) => 8 + a * 310 / 180;
export function romChart({ from, to, hard }, peaks) {
  const lo = Math.min(from, to), hi = Math.max(from, to), y = 18 * peaks.length + 10, f = (v) => v.toFixed(1), end = y + 12 + (hard ? 14 : 0);
  return `<svg role="img" aria-label="The arm moves from ${from} to ${to} degrees.${hard ? ` The resistance is largest between ${hard[0]} and ${hard[1]} degrees.` : ''} Largest leverage: ${peaks.map(([n, a]) => `${esc(n)} at ${a}`).join(', ')} degrees." viewBox="0 0 326 ${end + 38}" class="chart rom">
<rect x="${D(0)}" y="${y}" width="310" height="12" rx="6" fill="var(--mute)"/><rect x="${f(D(lo))}" y="${y}" width="${f(D(hi) - D(lo))}" height="12" rx="6" fill="var(--hot)"/>${hard ? `<rect x="${f(D(hard[0]))}" y="${y + 18}" width="${f(D(hard[1]) - D(hard[0]))}" height="6" rx="3" fill="var(--res)"/>` : ''}
${peaks.map(([n, a, main], i) => `<path d="M${f(D(a))} ${18 * i + 4}V${y + 12}" stroke="var(--text)" stroke-width="${main ? 2 : 1}"/><text x="${f(D(a) + 6)}" y="${18 * i + 15}" class="${main ? 'val' : 'dim'}">${esc(n)} ${a}°</text>`).join('')}
<g class="ax"><text x="8" y="${end + 18}">0°</text><text x="8" y="${end + 33}">at your side</text><text x="${f(D(90))}" y="${end + 18}" text-anchor="middle">90°</text><text x="${f(D(90))}" y="${end + 33}" text-anchor="middle">shoulder height</text><text x="318" y="${end + 18}" text-anchor="end">180°</text><text x="318" y="${end + 33}" text-anchor="end">overhead</text></g></svg>`;
}

// Round axis steps for a range.
function scale(lo0, hi0, zero, n = 3) {
  const raw = Math.max(hi0 - (zero ? 0 : lo0), zero ? 1e-6 : hi0 * 0.05, zero ? 1e-6 : 1) / n, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s >= raw * 0.999);
  const lo = zero ? 0 : Math.max(0, Math.floor(lo0 / step) * step), hi = Math.max(Math.ceil(hi0 / step - 1e-6) * step, lo + step), ticks = [];
  for (let v = lo; v <= hi + step / 1e6; v += step) ticks.push(v);
  return { lo, hi, ticks };
}
const short = (v) => (v >= 10000 ? num1(v / 1000) + 'k' : num1(v));

// Totals per week or month. rows: [{v}], sel = highlighted bar, ends: labels under the first and last bar.
export function columns(rows, sel, ends, name, label) {
  const { hi, ticks } = scale(0, Math.max(...rows.map((r) => r.v), 1e-6), true), w = 278 / rows.length, b = Math.min(18, Math.max(2, w - Math.min(3, w * 0.3)));
  const px = (i) => 40 + w * (i + 0.5), py = (v) => 134 - v / hi * 114;
  const bar = (r, i) => { const x = px(i) - b / 2, h = 134 - py(r.v), q = Math.min(4, b / 2, h); return r.v ? `<path d="M${x.toFixed(1)} 134V${(134 - h + q).toFixed(1)}q0 -${q} ${q} -${q}h${(b - 2 * q).toFixed(1)}q${q} 0 ${q} ${q}V134Z" fill="${i === sel ? 'var(--hot)' : 'var(--mute)'}"/>` : ''; };
  return `<svg role="img" aria-label="${esc(label)}" viewBox="0 0 326 160" class="chart" data-on="${name}" data-xs="${rows.map((_, i) => px(i).toFixed(1)).join(',')}">
<path d="${ticks.map((v) => `M40 ${py(v).toFixed(1)}H318`).join('')}" class="grid"/><g class="ax">${ticks.map((v) => `<text x="34" y="${(py(v) + 4).toFixed(1)}" text-anchor="end">${short(v)}</text>`).join('')}<text x="40" y="154">${ends[0]}</text><text x="318" y="154" text-anchor="end">${ends[1]}</text></g>${rows.map(bar).join('')}</svg>`;
}

// A value over time. pts: [{t, v}], sel = index of the highlighted point.
export function trend(pts, sel, name = 'trend') {
  const lo0 = Math.min(...pts.map((p) => p.v)), hi0 = Math.max(...pts.map((p) => p.v));
  const { lo, hi, ticks } = scale(lo0, hi0, false);
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t;
  const px = (t) => (t1 === t0 ? 179 : 44 + (t - t0) / (t1 - t0) * 268), py = (v) => 134 - (v - lo) / (hi - lo) * 108;
  const d = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' });
  const s = pts[sel], sx = px(s.t), sy = py(s.v);
  return `<svg role="img" aria-label="From ${d(t0)} to ${d(t1)}: ${num1(pts[0].v)} to ${num1(pts[pts.length - 1].v)}" viewBox="0 0 326 160" class="chart" data-on="${name}" data-xs="${pts.map((p) => px(p.t).toFixed(1)).join(',')}">
<path d="${ticks.map((v) => `M40 ${py(v).toFixed(1)}H318`).join('')}" class="grid"/><g class="ax">${ticks.map((v) => `<text x="34" y="${(py(v) + 4).toFixed(1)}" text-anchor="end">${short(v)}</text>`).join('')}<text x="40" y="154">${d(t0)}</text>${t1 !== t0 ? `<text x="318" y="154" text-anchor="end">${d(t1)}</text>` : ''}</g>
<path d="M${pts.map((p) => px(p.t).toFixed(1) + ' ' + py(p.v).toFixed(1)).join('L')}" stroke="var(--text)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
<line x1="${sx.toFixed(1)}" y1="20" x2="${sx.toFixed(1)}" y2="134" class="cross"/><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="5" class="dot" style="fill:var(--text)"/></svg>`;
}
export { ELBOW, share, resistance };
