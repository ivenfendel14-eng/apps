// Offline: Startseite und schon geladene Dateien kommen aus dem Cache.
// So gehen Favoriten, Beispiel und Koch-Modus auch ohne Internet.
const CACHE = "restlos-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const seite = await fetch("/", { cache: "no-store" });
      const html = await seite.clone().text();
      await cache.put("/", seite);
      // Beim ersten Besuch sind Skripte und Styles schon geladen, bevor dieser Worker läuft. Darum hier nachholen.
      const dateien = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) ?? [])];
      await Promise.allSettled(dateien.map((d) => cache.add(d)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const antwort = await fetch(request);
          if (antwort.ok && url.pathname === "/") (await caches.open(CACHE)).put("/", antwort.clone());
          return antwort;
        } catch {
          return (await caches.match("/")) ?? Response.error();
        }
      })(),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.endsWith(".png")) {
    event.respondWith(
      (async () => {
        const treffer = await caches.match(request);
        if (treffer) return treffer;
        const antwort = await fetch(request);
        if (antwort.ok) (await caches.open(CACHE)).put(request, antwort.clone());
        return antwort;
      })(),
    );
  }
});
