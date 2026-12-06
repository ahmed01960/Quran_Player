/* sw.js — كاش أوفلاين لملفات التطبيق (الصوتيات نفسها في IndexedDB مش هنا). مولّد من build_pwa.py */
const VERSION = 'quran-player-abdb1a7076';
const ASSETS = ["./", "index.html", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {  /* الصفحة: الشبكة أولًا (تحديثات تظهر تلقائيًا)، وأوفلاين من الكاش */
    e.respondWith(fetch(r).then((n) => { const cp = n.clone(); caches.open(VERSION).then((c) => c.put('index.html', cp)); return n; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((n) => { if (n.ok) { const cp = n.clone(); caches.open(VERSION).then((c) => c.put(r, cp)); } return n; })));
});
