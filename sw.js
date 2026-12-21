/* Kelime Ağacı — çevrimdışı önbellek, güncelleme ve hatırlatmalar */
const CACHE = 'kelime-agaci-v12';
const FILES = ['./', './index.html', './manifest.webmanifest', './manifest.json', './fb.js', './icon-192.png', './icon-512.png', './icon-64.png', './icon-180.png', './icon-maskable-512.png', ...['music', 'reading', 'quiz', 'picture', 'games', 'daily', 'speaking', 'progress', 'badges'].map(k => './art/m-' + k + '.webp')];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'ka-meta').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  // Önce ağ (güncelleme gelsin), olmazsa önbellek: internet yokken de açılır
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
// Yüklü Android uygulamasında arka plan hatırlatması (tarayıcı izin verirse)
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'ka-reminder') return;
  e.waitUntil(caches.open('ka-meta').then(c => c.match('./__summary')).then(r => r ? r.json() : null).then(m => {
    if (!m || !m.on || !m.txt || m.studied) return;
    const now = new Date(), [hh, mm] = String(m.time || '20:00').split(':').map(Number);
    if (now.getHours() * 60 + now.getMinutes() < hh * 60 + mm) return;
    return self.registration.showNotification('Kelime Ağacı', { body: m.txt, icon: './icon-192.png', badge: './icon-64.png', tag: 'ka-reminder', data: { go: 'review' } });
  }).catch(() => null));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.postMessage({ go: (e.notification.data || {}).go || 'review' }); return c.focus(); }
    return self.clients.openWindow('./index.html#review');
  }));
});
