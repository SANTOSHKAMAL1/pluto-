// Pluto service worker: installable app + works on a flaky connection.
// Built files and pictures: cache-first. Pages: network-first, cached copy when offline.
// /api/* (login, AI, voices, progress) is never cached.
const VERSION = 'pluto-v14';
const SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/pluto.jpg',
  '/mascots/goat.png', '/mascots/fox.png', '/mascots/sheep.png', '/mascots/cow.svg', '/mascots/witch.svg', '/mascots/owl.svg', '/mascots/dragon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('/', copy)); return res; })
      .catch(() => caches.match('/')));
    return;
  }
  if (/^\/(assets|mascots|icons|avatars)\/|\.(png|jpg|svg|woff2?)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});
