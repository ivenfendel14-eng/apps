// Speichert die App auf dem Gerät. Neue Fassungen werden im Hintergrund geladen und gelten beim nächsten Start.
const C = 'rambazamba-v1';
const F = ['./', 'stil.css', 'woerter.js', 'fragen.js', 'basis.js', 'spiele.js', 'app.js', 'installieren.js', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskiert.png',
  'lib/react.production.min.js', 'lib/react-dom.production.min.js', 'lib/htm.umd.js', 'lib/lucide.min.js',
  'lib/passion-one-latin-400-normal.woff2', 'lib/passion-one-latin-700-normal.woff2', 'lib/rubik-latin-400-normal.woff2', 'lib/rubik-latin-500-normal.woff2', 'lib/rubik-latin-700-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('rambazamba-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
// Beim Start alles auffrischen, falls eine andere App auf derselben Adresse den Speicher geleert hat
self.addEventListener('message', e => { if (e.data === 'auffrischen') e.waitUntil(caches.open(C).then(c => c.addAll(F.map(f => new Request(f, { cache: 'no-cache' })))).catch(() => {})); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const seite = e.request.mode === 'navigate';
  e.respondWith(caches.open(C).then(c => c.match(seite ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
