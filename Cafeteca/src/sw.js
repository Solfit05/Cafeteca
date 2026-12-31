// Guarda la app en el dispositivo para que se abra sin internet.
// VERSION y ARCHIVOS los rellena vite.config.ts al compilar.
const VERSION = '__VERSION__';
const ARCHIVOS = ['__ARCHIVOS__'];
const PREFIJO = 'cafelog-';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(PREFIJO + VERSION).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(claves.filter((k) => k.startsWith(PREFIJO) && k !== PREFIJO + VERSION).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'activar') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches
      .open(PREFIJO + VERSION)
      .then((c) => c.match(request.mode === 'navigate' ? 'index.html' : request))
      .then((guardado) => guardado ?? fetch(request)),
  );
});
