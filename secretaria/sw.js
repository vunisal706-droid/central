const CACHE = 'secretaria-v2-b2612302110-b2612301105';
const SHELL = ['./index.html', './manifest.webmanifest', './icons/brujula-192.png', './icons/brujula-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('secretaria-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Con conexión, siempre la versión de internet; sin conexión, la última guardada.
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/descargas/')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(x => { if (x.ok) { const c = x.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put('./index.html', c))); } return x; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(x => x || fetch(r)));
});
