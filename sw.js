// Always try the network first; the saved copy is only used when offline.
const CACHE = "wtw-v2";
const FILES = ["./", "index.html", "styles.css", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "privacy.html",
  "data.js", "catalogue-extra.js", "buzz.js", "world.js", "posters.js", "engine.js", "sound.js", "youtube.js", "profile.js", "anime.js", "daily.js", "app.js"];

self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  // Requests to other sites, which may carry API keys, are never stored.
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch:true })));
});
