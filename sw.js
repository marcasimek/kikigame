// Uloží celou hru do telefonu, aby běžela bez internetu. Při každé změně hry zvýšit číslo verze.
const CACHE = 'kika-227df02602';
const FILES = ["./","index.html","data.bin","css/style.css","js/music.js","js/lock.js","js/art.js","js/games.js","js/app.js","manifest.webmanifest","fonts/swash-1.woff2","fonts/swash-2.woff2","icons/180.png","icons/192.png","icons/512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('kika-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
