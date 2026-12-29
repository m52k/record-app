const CACHE = 'record-app-v4';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  './icon-v2-192.png', './icon-v2-512.png', './icon-v2-maskable-192.png', './icon-v2-maskable-512.png', './apple-touch-icon-v2.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  // 1つ見つからないファイルがあっても、全体が失敗しないようにする
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => null)))));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
