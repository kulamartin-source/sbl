// Runs sw.js against a pretend cache and network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const BASE = 'https://x.test/sbl/';
function world(online = true) {
  const store = new Map(), on = {}, log = [];
  const key = (r) => new URL(typeof r === 'string' ? r : r.url, BASE).href, bare = (u) => u.split('?')[0];
  const net = async (r) => { log.push(key(r)); if (!online) throw new TypeError('offline'); return { ok: !/gone/.test(key(r)), body: key(r), clone() { return this; } }; };
  const open = async (n) => {
    if (!store.has(n)) store.set(n, new Map());
    const m = store.get(n);
    return { addAll: async (l) => { for (const r of l) m.set(key(r), await net(r)); }, put: async (r, v) => { m.set(key(r), v); }, match: async (r, o) => (o?.ignoreSearch ? [...m].find(([k]) => bare(k) === bare(key(r)))?.[1] : m.get(key(r))) };
  };
  class Req { constructor(u) { this.url = new URL(u, BASE).href; this.method = 'GET'; this.mode = 'cors'; } }
  const ctx = { URL, Request: Req, location: new URL(BASE), fetch: net, caches: { open, keys: async () => [...store.keys()], delete: async (k) => store.delete(k) }, self: { addEventListener: (t, f) => { on[t] = f; }, clients: { claim() {} }, skipWaiting() {} } };
  vm.runInNewContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), ctx);
  const fire = async (t, e = {}) => { let p; on[t]({ ...e, waitUntil: (x) => { p = x; }, respondWith: (x) => { p = x; } }); return p; };
  const get = (u, mode = 'cors') => fire('fetch', { request: Object.assign(new Req(u), { mode }) });
  return { store, log, fire, get, offline: () => { online = false; } };
}

test('the app and saved animations work without a signal', async () => {
  const w = world();
  await w.fire('install');
  await w.get('anim/face-pull.webp?v=1');
  w.log.length = 0; w.offline();
  assert.match((await w.get('?x=1', 'navigate')).body, /sbl\/$/);
  assert.match((await w.get('js/app.js')).body, /app\.js/);
  assert.match((await w.get('anim/thumbs.webp?v=abc')).body, /thumbs/, 'the atlas belongs to the app');
  assert.match((await w.get('anim/body-id.webp')).body, /body-id/);
  assert.match((await w.get('anim/face-pull.webp?v=1')).body, /face-pull/);
  assert.equal(w.log.length, 0, 'nothing went to the network');
  await assert.rejects(w.get('anim/squat.webp?v=1'), 'an animation nobody saved is missing');
});

test('a new version keeps animations and drops the old app', async () => {
  const w = world();
  w.store.set('paka-old', new Map()); w.store.set('paka-fonts', new Map()); w.store.set('someone-else', new Map());
  await w.get('anim/face-pull.webp?v=1');
  await w.get('anim/gone.webp?v=1');
  assert.equal(w.store.get('paka-anim').size, 1, 'failed downloads are not saved');
  await w.fire('install'); await w.fire('activate');
  assert.deepEqual([...w.store.keys()].filter((k) => !/^paka-[0-9a-f]{10}$/.test(k)).sort(), ['paka-anim', 'someone-else'], 'the web font of the old design goes too');
  assert.equal(w.store.size, 3);
});
