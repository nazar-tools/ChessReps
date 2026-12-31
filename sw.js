// Offline cache for Lines. Bump the version on every release so installed copies update.
// Other apps are served from the same origin (nazar-tools.github.io), so this worker only
// reads and deletes its own caches.
const PREFIX = 'chessreps-';
const CACHE = PREFIX + 'v8';
const OLD_NAME = /^lines-v\d+$/; // used before the prefix
const owned = (name) => name.startsWith(PREFIX) || OLD_NAME.test(name);
const PIECES = ['wp', 'wn', 'wb', 'wr', 'wq', 'wk', 'bp', 'bn', 'bb', 'br', 'bq', 'bk'].map((p) => `./src/pieces/${p}.svg`);
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png',
  './src/app.css', './src/chess.js', './src/course.js', './src/progress.js', './src/courses/vienna-gambit.js', './src/courses/caro-kann.js', './src/app.js'].concat(PIECES);

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => owned(k) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Cache first, then network; new files from this app's folder are added to the cache as they load.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then((cache) => cache.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
    if (res.ok && e.request.url.startsWith(self.registration.scope)) cache.put(e.request, res.clone());
    return res;
  }).catch(() => cache.match('./index.html')))));
});
