// Cache only the offline fallback. Prices, bookings, admin and payments stay online.
const CACHE = 'ninelives-offline-v1';
const FALLBACK = '/offline.html';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([FALLBACK, '/icons/icon-192.png'])));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('ninelives-offline-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match(FALLBACK)));
  } else if (url.pathname === '/icons/icon-192.png') {
    event.respondWith(fetch(event.request).catch(() => caches.match('/icons/icon-192.png')));
  }
});
