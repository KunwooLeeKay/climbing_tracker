var CACHE = "climbing-log-v10";
var ASSETS = [
  "./climbing-tracker.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./img/core/legtuck.jpg",
  "./img/core/copen.jpg",
  "./img/core/backarch.jpg",
  "./img/core/proneI.jpg",
  "./img/core/supineI.jpg",
  "./img/core/hkt.jpg",
  "./img/core/lsit.jpg",
  "./img/core/levtuck.jpg"
];

self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(cache){ return cache.addAll(ASSETS); }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function(e){
  if(e.request.method!=="GET") return;
  /* only cache the app's own files: GitHub API calls (sync, photos) must always hit the network */
  if(new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request).then(function(cached){
      var network = fetch(e.request).then(function(res){
        if(res && res.status===200){
          var copy = res.clone();
          caches.open(CACHE).then(function(cache){ cache.put(e.request, copy); });
        }
        return res;
      }).catch(function(){ return cached; });
      return cached || network;
    })
  );
});
