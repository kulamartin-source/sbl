// Offline copy of the app. VERSION and FILES are written by test/stamp.mjs.
const VERSION = 'cf23ae0762';
const FILES = ["./","manifest.webmanifest","css/app.css","js/app.js","js/charts.js","js/draw.js","js/exercises.js","js/hevy.js","js/levers.js","js/muscles.js","js/stats.js","js/store.js","js/ui.js","js/util.js","js/v-learn.js","js/v-progress.js","js/v-train.js","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg"];
const FONTS = 'paka-fonts';

self.addEventListener('install', (e) => e.waitUntil(caches.open('paka-' + VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('paka-') && k !== FONTS && k !== 'paka-' + VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    e.respondWith(caches.open('paka-' + VERSION).then((c) => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then((r) => r ?? fetch(e.request)));
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(FONTS).then(async (c) => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok) c.put(e.request, r.clone());
      return r;
    }));
  }
});
