/* Giữ trang trên máy để mở nhanh và dùng khi mất mạng. Số phiên bản đổi thì máy tự lấy bản mới. */
const KHO = 'xem-ngay-cao-cap-1.5.0-2', TEP = ["./","kieu.css?v=1.5.0","app.js?v=1.5.0","huong-dan.js?v=1.5.0","tho.js?v=1.5.0","loi/danh-sach.js?v=1.5.0","loi/dai-quai.js?v=1.5.0","loi/ky-mon.js?v=1.5.0","loi/than-sat.js?v=1.5.0","loi/cau-noi.js?v=1.5.0","chu/bvp-latin-400.woff2","chu/bvp-latin-600.woff2","chu/bvp-latin-800.woff2","chu/bvp-latin-ext-400.woff2","chu/bvp-latin-ext-600.woff2","chu/bvp-latin-ext-800.woff2","chu/bvp-vietnamese-400.woff2","chu/bvp-vietnamese-600.woff2","chu/bvp-vietnamese-800.woff2","manifest.webmanifest","icon/favicon-32.png","icon/icon-192.png","icon/apple-touch-icon.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(KHO).then(c => c.addAll(TEP.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('xem-ngay-cao-cap-') && x !== KHO).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !r.url.startsWith(self.registration.scope)) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(x => { if (x.ok) { const c = x.clone(); caches.open(KHO).then(k => k.put('./', c)); } return x; }).catch(() => caches.match('./'))); return; }
  e.respondWith(caches.match(r).then(h => h || fetch(r).then(x => { if (x.ok) { const c = x.clone(); caches.open(KHO).then(k => k.put(r, c)); } return x; })));
});
