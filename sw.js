/* Kelime Ağacı — çevrimdışı önbellek */
const CACHE = 'kelime-agaci-v6';
const FILES = ['./', './index.html', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png', './icon-64.png', './icon-180.png', './icon-maskable-512.png', ...['music', 'reading', 'quiz', 'picture', 'games', 'daily', 'speaking', 'progress', 'badges'].map(k => './art/m-' + k + '.webp')];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Önce ağ (güncelleme gelsin), olmazsa önbellek
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
