import { useCallback, useEffect, useState } from 'react';

/**
 * Cronómetro basado en la hora de inicio: no se retrasa aunque el iPhone se bloquee.
 * Mientras cuenta, pide que la pantalla no se apague.
 */
export function useCronometro() {
  const [inicio, setInicio] = useState<number | null>(null); // null = parado
  const [acumulado, setAcumulado] = useState(0); // milisegundos de los tramos anteriores a cada pausa
  const [ahora, setAhora] = useState(0);
  const enMarcha = inicio !== null;

  useEffect(() => {
    if (!enMarcha) return;
    let activo = true;
    let bloqueo: WakeLockSentinel | undefined;

    const mantenerPantalla = async () => {
      try {
        const nuevo = await navigator.wakeLock?.request('screen');
        if (activo) bloqueo = nuevo;
        else await nuevo?.release();
      } catch {
        // No disponible o batería baja: el tiempo sigue siendo correcto
      }
    };
    // El sistema retira el permiso al salir de la app: se pide otra vez al volver
    const alVolver = () => {
      if (document.visibilityState !== 'visible') return;
      setAhora(Date.now());
      mantenerPantalla();
    };

    const intervalo = setInterval(() => setAhora(Date.now()), 250);
    document.addEventListener('visibilitychange', alVolver);
    mantenerPantalla();
    return () => {
      activo = false;
      clearInterval(intervalo);
      document.removeEventListener('visibilitychange', alVolver);
      bloqueo?.release().catch(() => {});
    };
  }, [enMarcha]);

  const alternar = () => {
    const t = Date.now();
    if (inicio === null) {
      setAhora(t);
      setInicio(t);
    } else {
      setAcumulado(acumulado + Math.max(0, t - inicio));
      setInicio(null);
    }
  };

  const reiniciar = useCallback(() => {
    setInicio(null);
    setAcumulado(0);
  }, []);

  const milisegundos = acumulado + (inicio === null ? 0 : Math.max(0, ahora - inicio));
  return { segundos: Math.floor(milisegundos / 1000), enMarcha, alternar, reiniciar };
}
