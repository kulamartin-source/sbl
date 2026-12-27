// The figure in 3D with a plane of motion through it. <turn-figure plane="sagittal"> turns under a finger, or by the arrow keys, and can show a movement in the plane.
// anim/body-3d.bin is written by figure/turn.py: the right half of the body, the left one is its mirror image. One hidden WebGL canvas draws every figure on the page.
import { ICON } from './util.js';

const rad = Math.PI / 180, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// The body faces -y, z is up, its right side is -x. n: across the plane, at: where it cuts, a and b: its size while standing and while moving. face: yaw and pitch that look straight at it.
export const PLANES = {
  sagittal: { colour: '#FF5FA2', word: 'pink', n: [1, 0, 0], at: [0, 0], box: [[0, -0.5, 0.2], [0, 0.42, 1.66]], wide: [[0, -0.86, 0.2], [0, 0.42, 1.66]], start: [-38, 9], face: [90, 0], from: 'the side' },
  frontal: { colour: '#4C9BFF', word: 'blue', n: [0, 1, 0], at: [0.02, 0.02], box: [[-0.56, 0, 0.2], [0.56, 0, 1.66]], wide: [[-0.86, 0, 0.2], [0.86, 0, 1.66]], start: [-38, 9], face: [0, 0], from: 'the front' },
  transverse: { colour: '#5FD068', word: 'green', n: [0, 0, 1], at: [0.95, 1.4], box: [[-0.56, -0.46, 0], [0.56, 0.44, 0]], wide: [[-0.86, -0.8, 0], [0.86, 0.44, 0]], start: [-38, 17], face: [0, 88], from: 'above' },
};

/* ---------- drawing ---------- */
const VS = `#version 300 es
layout(location=0) in vec4 p; layout(location=1) in vec4 n; layout(location=2) in uvec4 j; layout(location=3) in vec4 w; // p.w: soft shadow, n.w: grey
uniform vec3 lo, size; uniform vec4 Q[40]; uniform mat4 view; uniform mat3 turn; uniform float side; out vec3 N, W; out float A, G;
void main() {
  vec4 r = vec4(0), d = vec4(0), r0 = Q[int(j.x) * 2];
  for (int i = 0; i < 4; i++) { int k = int(j[i]) * 2; float s = dot(Q[k], r0) < 0. ? -w[i] : w[i]; r += Q[k] * s; d += Q[k + 1] * s; }
  float l = length(r); r /= l; d /= l; vec3 x = lo + p.xyz * size, u = r.yzw;
  x += 2. * cross(u, cross(u, x) + r.x * x) + 2. * (r.x * d.yzw - d.x * u + cross(u, d.yzw)); vec3 m = n.xyz + 2. * cross(u, cross(u, n.xyz) + r.x * n.xyz);
  x.x *= side; m.x *= side; W = x; N = turn * m; A = p.w; G = n.w; gl_Position = view * vec4(x, 1);
}`;
const FS = `#version 300 es
precision highp float; in vec3 N, W; in float A, G; uniform vec3 across, ink; uniform float at; out vec4 o;
void main() {
  vec3 n = normalize(N); if (n.z < 0.) n.z *= -.3; n = normalize(n); float c = pow(G, 2.2), a = A;
  float key = max(dot(n, normalize(vec3(-.55, .5, .9))), 0.), fill = max(dot(n, normalize(vec3(.9, .45, .3))), 0.), rim = max(dot(n, normalize(vec3(.3, -.2, -.6))), 0.), back = pow(1. - max(n.z, 0.), 3.);
  float s = pow(max(dot(n, normalize(vec3(-.3, .28, 1.)))  , 0.), 24.) * .07;
  vec3 col = c * (vec3(.40, .41, .43) * a + (.80 * key * vec3(1., .99, .97) + .24 * fill) * mix(.45, 1., a) + .35 * back * a) + s * a;
  float d = abs(dot(W, across) - at), e = fwidth(dot(W, across)); col = mix(col, ink, (1. - smoothstep(.0028 + e * .4, .0028 + e * 1.4, d)) * .95);
  o = vec4(pow(col, vec3(1. / 2.2)), 1);
}`;
const PV = `#version 300 es
uniform mat4 view; uniform vec3 c0, c1; uniform float flat_; out vec2 q; out vec2 s; void main() { vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1); q = k; vec3 d = c1 - c0; vec3 x = flat_ > .5 ? c0 + vec3(k * d.xy, 0) : d.x == 0. ? c0 + vec3(0, k * d.yz) : c0 + vec3(k.x * d.x, 0, k.y * d.z); s = flat_ > .5 ? d.xy : d.x == 0. ? d.yz : d.xz; gl_Position = view * vec4(x, 1); }`;
const PF = `#version 300 es
precision highp float; in vec2 q, s; uniform vec3 ink; out vec4 o; void main() { vec2 d = min(q, 1. - q) * s, e = fwidth(q) * s; float l = 1. - smoothstep(1., 2.2, min(d.x / e.x, d.y / e.y)); float a = mix(.36, .95, l); o = vec4(pow(ink, vec3(1. / 2.2)) * a, a); }`;

let ready = null;
async function start() {
  const r = await fetch(new URL('anim/body-3d.bin', document.baseURI));
  if (!r.ok) throw new Error('missing');
  const buf = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const [nv, nt, nb, nm, nk] = new Uint32Array(buf, 0, 5), box = new Float32Array(buf, 20, 6), poses = new Float32Array(buf, 44, nm * nk * nb * 8);
  const c = document.createElement('canvas'), gl = c.getContext('webgl2', { antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) throw new Error('no WebGL');
  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); }
    gl.linkProgram(p);
    return { p, u: new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(p, k)) }) };
  };
  const body = program(VS, FS), sheet = program(PV, PF), vao = gl.createVertexArray(), none = gl.createVertexArray();
  gl.bindVertexArray(vao);
  let at = 44 + poses.byteLength;
  const put = (loc, type, bytes, whole) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(buf, at, nv * bytes), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc);
    if (whole) gl.vertexAttribIPointer(loc, 4, type, bytes, 0); else gl.vertexAttribPointer(loc, 4, type, true, bytes, 0);
    at += nv * bytes;
  };
  put(0, gl.UNSIGNED_SHORT, 8); put(1, gl.BYTE, 4); put(2, gl.UNSIGNED_BYTE, 4, true); put(3, gl.UNSIGNED_BYTE, 4);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(buf, at, nt * 6), gl.STATIC_DRAW);
  c.addEventListener('webglcontextlost', () => { ready = null; });
  return { gl, c, body, sheet, vao, none, nt, nb, nk, box, poses };
}
export const load = () => (ready ??= start().catch((e) => { ready = null; throw e; }));

const mix = (a, b, t) => a + (b - a) * t, lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
const ORDER = Object.keys(PLANES), DIST = 6.2, MID = 0.885;
// The pose at a place on the way: 0 to 1 is the plane's own movement. In the transverse plane the arms first go up to the sides, 0 to 1, and then sweep, 1 to 2.
function pose({ poses, nb, nk }, plane, s) {
  const [m, u] = plane !== 'transverse' ? [ORDER.indexOf(plane), s] : s <= 1 ? [1, s] : [2, s - 1], x = Math.min(Math.max(u, 0), 1) * (nk - 1), k = Math.min(Math.floor(x), nk - 2), t = x - k, n = nb * 8, a = (m * nk + k) * n, out = new Float32Array(n);
  for (let b = 0; b < n; b += 8) { let d = 0; for (let i = 0; i < 4; i++) d += poses[a + b + i] * poses[a + n + b + i]; const f = d < 0 ? -t : t; for (let i = 0; i < 8; i++) out[b + i] = poses[a + b + i] * (1 - t) + poses[a + n + b + i] * f; }
  return out;
}
// yaw 0 looks at the face, 90 at the figure's left side, pitch above zero looks from above.
function draw(g, to, plane, { yaw, pitch, s = 0, small }) {
  const { gl, c, body, sheet } = g, P = PLANES[plane], w = to.width, h = to.height, cy = Math.cos(yaw * rad), sy = Math.sin(yaw * rad), cp = Math.cos(pitch * rad), sp = Math.sin(pitch * rad);
  // Metres from the bottom to the top of the picture, more in a narrow one, so the arms fit in.
  const go = Math.min(s * 1.6, 1), m = go * go * (3 - 2 * go), tall = small ? 1.9 : Math.max(1.92, 1.88 * h / w) * (1 + 0.3 * m * P.n[2]), half = small && P.n[2] ? 0.72 : 1;
  if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  // Rows of the turn: right, up and towards the eye.
  const R = [cy, sy, 0], D = [sy * cp, -cy * cp, sp], U = [-sy * sp, cy * sp, cp], turn = new Float32Array([R[0], U[0], D[0], R[1], U[1], D[1], R[2], U[2], D[2]]);
  const k = 2 * DIST / tall, near = 3, far = 10, zz = (far + near) / (near - far), zw = 2 * far * near / (near - far), row = (r, a) => [r[0] * a, r[1] * a, r[2] * a, -MID * r[2] * a], X = row(R, k * h / w), Y = row(U, k), Z = row(D, 1);
  Z[3] -= DIST;
  const V = new Float32Array(16);
  for (let i = 0; i < 4; i++) { V[i * 4] = X[i]; V[i * 4 + 1] = Y[i]; V[i * 4 + 2] = Z[i] * zz + (i === 3 ? zw : 0); V[i * 4 + 3] = -Z[i]; }
  const at = mix(...P.at, m), ink = linear(P.colour), lift = P.n.map((v) => v * at);
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.useProgram(body.p); gl.bindVertexArray(g.vao);
  gl.uniform3fv(body.u.lo, g.box.subarray(0, 3)); gl.uniform3fv(body.u.size, g.box.subarray(3)); gl.uniform4fv(body.u.Q, pose(g, plane, s)); gl.uniformMatrix4fv(body.u.view, false, V); gl.uniformMatrix3fv(body.u.turn, false, turn); gl.uniform3fv(body.u.across, P.n); gl.uniform1f(body.u.at, at); gl.uniform3fv(body.u.ink, ink);
  for (const side of [1, -1]) { gl.uniform1f(body.u.side, side); gl.drawElements(gl.TRIANGLES, g.nt * 3, gl.UNSIGNED_SHORT, 0); }
  gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(sheet.p); gl.bindVertexArray(g.none);
  gl.uniformMatrix4fv(sheet.u.view, false, V); gl.uniform3fv(sheet.u.ink, ink); gl.uniform1f(sheet.u.flat_, P.n[2]); gl.uniform3fv(sheet.u.c0, lerp(P.box[0], P.wide[0], m).map((v, i) => v * half + lift[i])); gl.uniform3fv(sheet.u.c1, lerp(P.box[1], P.wide[1], m).map((v, i) => v * half + lift[i])); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const o = to.getContext('2d'); o.clearRect(0, 0, w, h); o.drawImage(c, 0, c.height - h, w, h, 0, 0, w, h);
}

/* ---------- element ---------- */
const SIDES = ['the front', 'the front left', 'the left side', 'the back left', 'the back', 'the back right', 'the right side', 'the front right'];
const ease = (t) => t * t * (3 - 2 * t);
customElements.define('turn-figure', class extends HTMLElement {
  async connectedCallback() {
    const plane = this.getAttribute('plane'), P = PLANES[plane], small = this.hasAttribute('small');
    this.v = { yaw: P.start[0], pitch: P.start[1], s: 0, small };
    this.innerHTML = `<canvas${small ? ' aria-hidden="true"' : ` tabindex="0" role="slider" aria-label="Figure with the ${plane} plane in ${P.word}. Turn it" aria-valuemin="0" aria-valuemax="359"`}></canvas>${small ? '' : `<div class="turn-ui"><button data-do="move" aria-pressed="false">${ICON.play}<span>Movement</span></button><button data-do="face" aria-pressed="false">Look from ${P.from}</button></div>`}`;
    this.canvas = this.querySelector('canvas');
    try { this.g = await load(); } catch { this.classList.add('off'); this.innerHTML = small ? '' : '<p class="soft">The 3D figure cannot be shown here.</p>'; return; }
    if (!this.isConnected) return;
    this.size = new ResizeObserver(() => this.fit()); this.size.observe(this.canvas); this.fit();
    if (!small) this.wire(P);
  }
  disconnectedCallback() { this.size?.disconnect(); this.eye?.disconnect(); cancelAnimationFrame(this.frame); this.frame = 0; }
  fit() {
    const b = this.canvas, d = Math.min(devicePixelRatio || 1, 3), w = Math.round(b.clientWidth * d), h = Math.round(b.clientHeight * d);
    if (w && h && (b.width !== w || b.height !== h)) { b.width = w; b.height = h; }
    this.paint();
  }
  async paint() {
    if (!this.canvas.width) return;
    if (this.g !== await load().catch(() => null)) { this.g = await load().catch(() => null); if (!this.g) return; }
    draw(this.g, this.canvas, this.getAttribute('plane'), this.v);
    if (this.canvas.tabIndex >= 0) { const a = Math.round((this.v.yaw % 360 + 360) % 360) % 360; this.canvas.setAttribute('aria-valuenow', a); this.canvas.setAttribute('aria-valuetext', this.v.pitch > 60 ? 'Seen from above' : `Seen from ${SIDES[Math.round(a / 45) % 8]}`); }
  }
  // Steps are functions of the time since the last frame that return true while they have work to do.
  run() {
    if (this.frame || !this.isConnected) return;
    let last = performance.now();
    const step = (t) => {
      const dt = Math.min(t - last, 50); last = t;
      const a = this.glide?.(dt), b = this.move?.(dt);
      if (!a) this.glide = null;
      if (!b) this.move = null;
      this.paint();
      this.frame = a || b ? requestAnimationFrame(step) : 0;
    };
    this.frame = requestAnimationFrame(step);
  }
  look(yaw, pitch) {
    const { v } = this, from = [v.yaw, v.pitch], turn = ((yaw - v.yaw) % 360 + 540) % 360 - 180;
    if (calm()) { v.yaw = yaw; v.pitch = pitch; this.paint(); return; }
    let t = 0;
    this.glide = (dt) => { t = Math.min(t + dt / 550, 1); v.yaw = from[0] + turn * ease(t); v.pitch = mix(from[1], pitch, ease(t)); return t < 1; };
    this.run();
  }
  face(on) { const b = this.querySelector('[data-do=face]'); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Turn back' : `Look from ${PLANES[this.getAttribute('plane')].from}`; }
  play(on) {
    const b = this.querySelector('[data-do=move]'), { v } = this, low = this.getAttribute('plane') === 'transverse' ? 1 : 0;
    b.setAttribute('aria-pressed', on); b.innerHTML = `${on ? ICON.pause : ICON.play}<span>${on ? 'Stop' : 'Movement'}</span>`;
    let from = v.s, to = on ? (from < low ? low : low + 1) : 0, t = 0, wait = 0, dir;
    const length = () => Math.max(Math.abs(to - from), 0.3) * 1500;
    this.move = (dt) => {
      if (wait > 0) { wait -= dt; return true; }
      t = Math.min(t + dt / length(), 1); v.s = mix(from, to, ease(t));
      if (t < 1) return true;
      if (!on) return false;
      from = to; to = from >= low + 1 ? low : low + 1; t = 0; wait = 250;
      return true;
    };
    this.run();
  }
  wire(P) {
    const c = this.canvas, { v } = this, limit = (p) => Math.min(Math.max(p, -12), 88);
    let id = null, x, y, speed = 0, when, held;
    c.addEventListener('pointerdown', (e) => { if (e.button || id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; speed = 0; when = e.timeStamp; held = e.pointerType !== 'mouse'; this.glide = null; c.setPointerCapture(id); });
    c.addEventListener('pointermove', (e) => {
      // A finger that goes up or down scrolls the page, so wait until it moves sideways.
      if (e.pointerId !== id || (held &&= Math.abs(e.clientX - x) < 5)) return;
      const dx = e.clientX - x, dy = e.clientY - y, dt = Math.max(e.timeStamp - when, 1);
      x = e.clientX; y = e.clientY; when = e.timeStamp;
      v.yaw -= dx * 0.55; v.pitch = limit(v.pitch + dy * 0.35); speed = mix(speed, -dx * 0.55 / dt, 0.5);
      if (dx || dy) this.face(false);
      if (!this.frame) this.paint();
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      if (held || e.type === 'pointercancel' || e.timeStamp - when > 60 || Math.abs(speed) < 0.05 || calm()) return;
      this.glide = (dt) => { v.yaw += speed * dt; speed *= 0.994 ** dt; return Math.abs(speed) > 0.01; };
      this.run();
    };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
    c.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
      if (!k) return;
      e.preventDefault(); this.glide = null; this.face(false); v.yaw += k[0]; v.pitch = limit(v.pitch + k[1]); this.paint();
    });
    this.querySelector('[data-do=move]').addEventListener('click', (e) => this.play(e.currentTarget.getAttribute('aria-pressed') !== 'true'));
    this.querySelector('[data-do=face]').addEventListener('click', (e) => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; this.face(on); this.look(...(on ? P.face : P.start)); });
    this.eye = new IntersectionObserver(([e]) => { if (!e.isIntersecting && this.move) this.play(false); }); this.eye.observe(this);
  }
});
