/* Sixteen Days North — offline cache.
   Bump CACHE when you change any file; old caches are dropped on activate. */
const CACHE = "sdn-v1";
const ASSETS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "fonts.css",
  "fonts/archivo-latin.woff2",
  "fonts/archivo-latin-ext.woff2",
  "fonts/instrument-sans-latin.woff2",
  "fonts/instrument-sans-latin-ext.woff2",
  "fonts/jetbrains-mono-latin.woff2",
  "fonts/jetbrains-mono-latin-ext.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Cache-first: the itinerary never changes mid-trip, and no signal must still work.
   A background revalidate picks up a new deploy the next time there IS signal. */
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const net = fetch(req).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});

self.addEventListener("message", e => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});
