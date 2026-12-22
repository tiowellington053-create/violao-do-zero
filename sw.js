// busca sempre a versão nova; sem internet, usa a que ficou guardada
const COFRE = 'violao-v1';
const ARQUIVOS = ['./', 'estilo.css', 'motor.js', 'app.js', 'outfit.woff2', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(COFRE).then(c => c.addAll(ARQUIVOS))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(COFRE);
    try {
      const r = await fetch(e.request, { signal: AbortSignal.timeout(5000), cache: 'no-cache' });
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch { return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? c.match('./') : Response.error()); }
  })());
});
