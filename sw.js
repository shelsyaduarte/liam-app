/* Service worker: la app completa queda en caché y funciona sin conexión.
   Al publicar una versión nueva, sube el número de CACHE. */
var CACHE = 'liam-v2';
var ARCHIVOS = [
  './', 'index.html', 'app.css', 'manifest.webmanifest',
  'js/iconos.js', 'js/calc.js', 'js/vistas.js', 'js/app.js',
  'data/elementos.js', 'data/codigo.js', 'data/medios.js',
  'data/protocolos.js', 'data/tesis.js', 'data/divulgacion.js',
  'assets/liam-logo.png', 'assets/icono-192.png', 'assets/icono-512.png',
  'assets/icono-180.png', 'assets/icono-maskable-512.png',
  'fonts/ibm-plex-sans-latin-400-normal.woff2',
  'fonts/ibm-plex-sans-latin-ext-400-normal.woff2',
  'fonts/ibm-plex-sans-latin-500-normal.woff2',
  'fonts/ibm-plex-sans-latin-ext-500-normal.woff2',
  'fonts/ibm-plex-sans-latin-600-normal.woff2',
  'fonts/ibm-plex-sans-latin-ext-600-normal.woff2',
  'fonts/ibm-plex-sans-condensed-latin-600-normal.woff2',
  'fonts/ibm-plex-sans-condensed-latin-ext-600-normal.woff2',
  'fonts/ibm-plex-sans-condensed-latin-700-normal.woff2',
  'fonts/ibm-plex-sans-condensed-latin-ext-700-normal.woff2',
  'fonts/ibm-plex-mono-latin-400-normal.woff2',
  'fonts/ibm-plex-mono-latin-ext-400-normal.woff2',
  'fonts/ibm-plex-mono-latin-600-normal.woff2',
  'fonts/ibm-plex-mono-latin-ext-600-normal.woff2'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(ARCHIVOS.map(function (f) {
      return c.add(new Request(f, { cache: 'reload' })).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var url = new URL(r.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(r, { ignoreSearch: true }).then(function (hit) {
      if (hit) {
        fetch(r).then(function (res) {
          if (res && res.ok) caches.open(CACHE).then(function (c) { c.put(r, res.clone()); });
        }).catch(function () {});
        return hit;
      }
      return fetch(r).then(function (res) {
        if (res && res.ok) { var cl = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cl); }); }
        return res;
      }).catch(function () {
        return r.mode === 'navigate' ? caches.match('index.html') : Response.error();
      });
    })
  );
});
