// Speichert nur die App selbst, niemals Briefe oder Auswertungen.
const CACHE = "brieflotse-v1";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(["/", "/fonts/LiberationSans-Regular.ttf", "/fonts/LiberationSans-Bold.ttf"]))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;

  const merken = (res) => {
    if (res.ok) {
      const kopie = res.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, kopie)));
    }
    return res;
  };

  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then(merken).catch(() => caches.match("/")));
  } else if (/^\/(_next\/static|fonts|icons)\//.test(url.pathname)) {
    e.respondWith(caches.match(e.request).then((t) => t || fetch(e.request).then(merken)));
  }
});
