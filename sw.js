// Offline copy of the app. VERSION and FILES are written by test/stamp.mjs.
const VERSION = 'e5688fba6f';
const FILES = ["./","manifest.webmanifest","css/app.css","js/anim.js","js/app.js","js/atlas.js","js/atlasmap.js","js/body.js","js/bodymap.js","js/builder.js","js/charts.js","js/draw.js","js/exercises.js","js/hevy.js","js/levers.js","js/media.js","js/muscles.js","js/stats.js","js/store.js","js/ui.js","js/util.js","js/v-build.js","js/v-learn.js","js/v-progress.js","js/v-stats.js","js/v-train.js","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","anim/thumbs.webp","anim/body-arm-back-id.webp","anim/body-arm-back.webp","anim/body-arm-front-id.webp","anim/body-arm-front.webp","anim/body-back-id.webp","anim/body-back.webp","anim/body-calf-id.webp","anim/body-calf.webp","anim/body-chest-id.webp","anim/body-chest.webp","anim/body-core-id.webp","anim/body-core.webp","anim/body-glutes-id.webp","anim/body-glutes.webp","anim/body-id.webp","anim/body-shin-id.webp","anim/body-shin.webp","anim/body-thigh-front-id.webp","anim/body-thigh-front.webp","anim/body.webp"];
const FONTS = 'paka-fonts', ANIM = 'paka-anim'; // animations have their own cache, a new version of the app does not throw them away

self.addEventListener('install', (e) => e.waitUntil(caches.open('paka-' + VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('paka-') && k !== FONTS && k !== ANIM && k !== 'paka-' + VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin && /\/anim\/(?!thumbs|body)/.test(u.pathname)) {
    e.respondWith(caches.open(ANIM).then(async (c) => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok) await c.put(e.request, r.clone());
      return r;
    }));
  } else if (u.origin === location.origin) {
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
