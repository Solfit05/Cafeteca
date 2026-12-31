/** Descarga un texto como archivo */
export function descargar(texto: string, nombre: string, tipo = 'text/plain') {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  a.click();
  // Safari necesita que la dirección siga viva mientras empieza la descarga
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * Entrega una copia: en el móvil abre el menú Compartir; si no se puede, la descarga.
 * Hay que llamarla directamente al pulsar un botón o iOS no abre el menú.
 */
export async function entregarCopia(
  texto: string,
  nombre: string,
): Promise<'compartida' | 'cancelada' | 'descargada'> {
  const datos = { files: [new File([texto], nombre, { type: 'application/json' })] };
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.(datos)) {
    try {
      await navigator.share(datos);
      return 'compartida';
    } catch (error) {
      if ((error as DOMException).name === 'AbortError') return 'cancelada';
    }
  }
  descargar(texto, nombre, 'application/json');
  return 'descargada';
}
