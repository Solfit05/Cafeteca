type Aviso = (aplicar: () => void) => void;

/**
 * Registra el service worker (la pieza que guarda la app para abrirla sin internet)
 * y avisa cuando hay una versión nueva. Devuelve una función para dejar de avisar.
 */
export function alHaberVersionNueva(avisar: Aviso): () => void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return () => {};

  let activo = true;
  let registro: ServiceWorkerRegistration | undefined;

  const ofrecer = (nuevo: ServiceWorker) => {
    if (!activo) return;
    avisar(() => {
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
      nuevo.postMessage('activar');
    });
  };

  // Una app instalada puede pasar días abierta: se busca versión nueva al volver a ella
  const alVolver = () => {
    if (document.visibilityState === 'visible') registro?.update().catch(() => {});
  };

  navigator.serviceWorker
    .register('./sw.js')
    .then((r) => {
      registro = r;
      if (r.waiting && navigator.serviceWorker.controller) ofrecer(r.waiting);
      r.addEventListener('updatefound', () => {
        const nuevo = r.installing;
        nuevo?.addEventListener('statechange', () => {
          // Sin controlador es la primera instalación, no una actualización
          if (nuevo.state === 'installed' && navigator.serviceWorker.controller) ofrecer(nuevo);
        });
      });
    })
    .catch(() => {}); // sin él la app funciona igual, pero solo con conexión

  document.addEventListener('visibilitychange', alVolver);
  return () => {
    activo = false;
    document.removeEventListener('visibilitychange', alVolver);
  };
}
