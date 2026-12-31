// Para jugar sin conexión: siempre se intenta lo último de la red, y si no hay, vale lo guardado.
const V = 'salto-25';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('salto-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = u.origin + u.pathname; // sin lo que venga detrás de «?», como los retos
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then((k) => k.put(key, c))); } return r; }).catch(async () => (await caches.match(key)) ?? Response.error()));
});
