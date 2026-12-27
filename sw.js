/* Abisal · guarda la app en el iPhone para que abra al instante.
   Tus datos NO pasan por aquí: solo la interfaz (página, iconos).
   La versión cambia con cada entrega: así el iPhone nota que hay algo nuevo y se actualiza solo. */
const CACHE = 'abisal-41f78472cb';
const BASE = ['./', 'index.html', 'manifest.json', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil((async () => {
  const k = await caches.keys(), vieja = k.includes('abisal-v1') || k.includes('abisal-v2');
  await Promise.all(k.filter(n => n.startsWith('abisal-') && n !== CACHE).map(n => caches.delete(n)));
  await self.clients.claim();
  /* las versiones viejas no saben recargarse: se recargan desde aquí, una sola vez */
  if (vieja) (await self.clients.matchAll({ type: 'window' })).forEach(c => c.navigate(c.url).catch(() => {}));
})()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; /* Apps Script y datos: siempre directo */
  /* abre con la copia guardada y en segundo plano revisa si hay algo más nuevo */
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardado = await c.match(e.request, { ignoreSearch: true });
    const red = fetch(u.href, { cache: 'no-cache' }).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => guardado || Response.error());
    if (guardado) { e.waitUntil(red.catch(() => {})); return guardado; }
    return red;
  }));
});
