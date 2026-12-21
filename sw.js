// dakwayn — service worker: cache-first agar jalan offline
const V = 'dakwayn-v1.5';
const ASSETS = [
  './', 'index.html', 'app.css', 'manifest.webmanifest',
  'app.js', 'engine.js', 'scenes.js', 'scenes2.js', 'composer.js', 'draw.js', 'recorder.js', 'config.js', 'audio.js', 'tts.js',
  'outfit-latin-400-normal.woff2', 'outfit-latin-600-normal.woff2',
  'cinzel-latin-600-normal.woff2', 'amiri-arabic-400-normal.woff2',
  'icon-192.png', 'icon-512.png',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.json')) return;
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
