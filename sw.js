// Nur die App-Dateien cachen; MQTT (WebSocket) läuft am Service Worker vorbei.
const CACHE = 'brut-v12';
const SHELL = ['./', 'index.html', 'manifest.json', 'mqtt.min.js', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('brut-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
// Netz zuerst (Updates kommen sofort an), Cache nur als Rückfall.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r.url, {cache: 'no-cache'}).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r)));
});
