// BioShip service worker: precaches the game so it runs offline once installed.
const CACHE = 'bioship-__VERSION__';
const CORE = ['./', 'index.html', 'net.js', 'firebase-config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('bioship-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !isFont) return;

  if (req.mode === 'navigate' || url.pathname.endsWith('.json') || url.pathname.endsWith('.js')) {
    // Network first (bypassing the HTTP cache) so a new build lands on the first open; cache only for offline.
    const key = req.mode === 'navigate' ? 'index.html' : req;
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then((res) => {
        if (!res.ok) return res;
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(key, copy));
        return res;
      }).catch(() => caches.match(key, { ignoreSearch: true }))
    );
    return;
  }
  // Cache first for icons and fonts.
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});
