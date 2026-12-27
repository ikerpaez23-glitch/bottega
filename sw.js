// Guarda la app entera al instalar. Después: red primero (así llegan las mejoras) y copia sin conexión.
const CACHE = "bottega-13";
const FILES = ["./", "index.html", "style.css", "app.js", "ui.js", "lesson.js", "tutor.js", "live.js", "more.js", "league.js", "art.js", "logic.js", "config.js", "data.js", "manifest.webmanifest", "icon.png"];

self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(keys =>
  Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    try {
      const res = await fetch(e.request, { cache: "no-cache" }); // que las mejoras lleguen al momento
      if (res.status === 200) cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(e.request);
      if (hit) return hit;
      throw err;
    }
  }));
});
