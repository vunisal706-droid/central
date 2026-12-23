const CACHE='simulacros-v5-b2612232135';
const ASSETS=['./','./index.html','./manifest.json','./logo.png','./estilo.css','./datos.js','./plano.js','./app.js','./equipo.js','./tres.js','./three-min.js','./fuentes/barlow-500.woff2','./fuentes/barlow-600.woff2','./fuentes/barlow-700.woff2','./fuentes/barlow-sc-700.woff2','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png',
 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(u=>c.add(u).catch(()=>{}))))).then(()=>self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('simulacros-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(resp=>{const cp=resp.clone();if(resp.ok)caches.open(CACHE).then(c=>c.put(e.request,cp));return resp}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))))});
