/* sw.js — كاش أوفلاين لملفات التطبيق (الصوتيات نفسها في IndexedDB مش هنا). مولّد من build_pwa.py — ماتعدّلوش بإيدك.
 * بيمسح بس الكاشات اللي بتبدأ بـ quran-player- ومش الحالية. كاش النموذج (transformers-cache) وأي كاش تاني ما بيتلمسش. */
const VERSION = 'quran-player-95348ef292';
const LIB = 'quran-player-lib';
const ASSETS = ["./", "index.html", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
const ISOLATE = true; /* ترويسات العزل (COOP/COEP) عشان الخيوط المتعددة في onnxruntime: SharedArrayBuffer محتاجها */
const iso = (res) => { if (!ISOLATE || !res || res.type === 'opaque' || res.type === 'opaqueredirect' || !res.status) return res; const h = new Headers(res.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'credentialless'); return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h }); };
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(
    ks.filter((k) => k.indexOf('quran-player-') === 0 && k !== VERSION && k !== LIB).map((k) => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.hostname === 'cdn.jsdelivr.net') { /* مكتبة التفريغ وملفات wasm بتاعتها: الكاش أولًا (الرابط مثبّت على نسخة) */
    e.respondWith(caches.open(LIB).then((c) => c.match(r).then((hit) => hit || fetch(r).then((n) => { if (n.ok) c.put(r, n.clone()); return n; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') { /* الصفحة: الشبكة أولًا (التحديثات تظهر)، وأوفلاين من الكاش */
    e.respondWith(fetch(r, { cache: 'no-store' }).then((n) => { if (n.ok) { const cp = n.clone(); caches.open(VERSION).then((c) => c.put('index.html', cp)); } return iso(n); })
      .catch(() => caches.match('index.html').then(iso)));
    return;
  }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((n) => { if (n.ok) { const cp = n.clone(); caches.open(VERSION).then((c) => c.put(r, cp)); } return n; })));
});
