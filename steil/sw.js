// Steil werkt zonder internet: alles staat in een eigen cache met de versie in de naam.
// Alleen caches die met steil- beginnen zijn van ons; op dit adres staan ook andere apps.
const CACHE = 'steil-7b9ffe05';
const BESTANDEN = ["./", "index.html", "gabarito.woff2", "manifest.webmanifest", "icoon-180.png", "icoon-192.png", "icoon-512.png"];
self.addEventListener('install', e => {
  // cache: 'reload' slaat de browsercache over, zodat je nooit een oude en een nieuwe versie door elkaar krijgt
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BESTANDEN.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('steil-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
