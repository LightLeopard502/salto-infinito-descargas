// Para jugar sin conexión: siempre se intenta lo último de la red, y si no hay, vale lo guardado.
const V = 'salto-33';
const FILES = ['./','./css/style.css','./fonts/barlow.woff2','./fonts/bungee.woff2','./icon-180.png','./icon-512.png','./img/salto.png','./js/alien.js','./js/audio.js','./js/avisos.js','./js/build.js','./js/config.js','./js/daily.js','./js/duel.js','./js/galaxias.js','./js/gate.js','./js/inventos.js','./js/logros.js','./js/looks.js','./js/machine.js','./js/main.js','./js/models.js','./js/moons.js','./js/mundos.js','./js/music.js','./js/objetos.js','./js/obstaculos.js','./js/pistas.js','./js/seasons.js','./js/servidor.js','./js/sim.js','./js/skins.js','./js/skins2.js','./js/skins3.js','./js/storage.js','./js/world.js','./manifest.webmanifest','./music/espacio.mp3','./music/galaxias.mp3','./music/menu.mp3','./music/patio.mp3','./music/tienda.mp3','./vendor/three.core.js','./vendor/three.module.js']; // los pone web/build.sh
// Al instalarse guarda el juego entero: sin esto, la primera visita y cada versión nueva no abrían sin conexión. Si falla una canción, sigue.
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((k) => Promise.all(FILES.map(async (f) => {
  try { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(f); await k.put(new URL(f, location.href).href, r); } catch (x) { if (!f.endsWith('.mp3')) throw x; }
}))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('salto-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = u.origin + u.pathname; // sin lo que venga detrás de «?», como los retos
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then((k) => k.put(key, c))); } return r; }).catch(async () => (await caches.match(key)) ?? Response.error()));
});
