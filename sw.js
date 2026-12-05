// Service Worker para Editor3DD
// Cachea el app shell para funcionamiento offline.

const CACHE_NAME = "editor3dd-v43";
const APP_SHELL = [
  "./Editor3DD.html",
  "./pwa/manifest.json",
  "./recursos/svg/favicon.svg",
  "./recursos/svg/logo.svg"
];

// Instalacion: cachear el app shell
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL);
    })
  );
  self.skipWaiting();
});

// Activacion: limpiar caches antiguos
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (key) { return key !== CACHE_NAME; })
            .map(function (key) { return caches.delete(key); })
      );
    })
  );
  self.clients.claim();
});

// Fetch: cache-first para app shell, network-first para lo demas
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (response) {
        // Cachear respuestas validas del mismo origen
        if (response && response.status === 200 && response.type === "basic") {
          var clone = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, clone);
          });
        }
        return response;
      }).catch(function () {
        // Offline fallback: devolver la pagina principal
        if (event.request.destination === "document") {
          return caches.match("./Editor3DD.html");
        }
      });
    })
  );
});
