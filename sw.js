/* دوحة — service worker: التطبيق يشتغل أوفلاين بعد أول فتحة */
var VERSION = 'dawha-v1.3.0-pol2';
var SHELL = [
  './', 'index.html', 'styles.css', 'policy.js', 'policy.css', 'app.js', 'home-tools.js', 'games.js', 'stories.js', 'quran.js', 'mawqii-data.js', 'mawqii-import.js', 'mawqii-presets.js', 'data-bridge.js', 'boot.js',
  'manifest.webmanifest', 'data/data.js', 'data/skills.json', 'data/activities.json', 'data/store.json', 'data/quran.json', 'data/quran-qpc.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.hostname === 'everyayah.com') {
    e.respondWith(caches.open('dawha-audio').then(function (c) {
      return c.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) { if (res.ok) c.put(req, res.clone()); return res; });
      });
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(VERSION).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () { return caches.match('index.html'); });
  }));
});
