// Offline gyorsítótár. A verzió a fájlok tartalmából számolt hash; új verzió esetén a régi cache törlődik.
const CACHE = 'oko-336c09400a';
const FILES = ['./', './css/app.css', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './index.html', './js/app.js', './js/calc.js', './js/data/bank.js', './js/data/contexts.js', './js/data/hypotheses.js', './js/data/lessons.js', './js/data/mk_calc.js', './js/data/outputs.js', './js/data/statements.js', './js/drills.js', './js/examcalc.js', './js/mdlite.js', './js/store.js', './js/ui.js', './manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return res;
  }).catch(() => caches.match('./'))));
});
