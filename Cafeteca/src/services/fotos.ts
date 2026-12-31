/** Fotos de muestra incluidas en la app (carpeta public/muestras) */
export const FOTOS_DE_MUESTRA = {
  etiopia: 'muestras/etiopia.jpg',
  colombia: 'muestras/colombia.jpg',
  kenia: 'muestras/kenia.jpg',
};

// Los datos y copias anteriores guardan estas direcciones, que ya no existen
const DIRECCIONES_ANTIGUAS: Record<string, string> = {
  '/src/assets/images/coffee_bag_ethiopia_1792337004316.jpg': FOTOS_DE_MUESTRA.etiopia,
  '/src/assets/images/coffee_bag_colombia_1792337023489.jpg': FOTOS_DE_MUESTRA.colombia,
  '/src/assets/images/coffee_bag_kenya_1792337022971.jpg': FOTOS_DE_MUESTRA.kenia,
};

/** Dirección que hay que dibujar para la foto guardada en un café */
export const direccionDeFoto = (imageUrl: string): string => DIRECCIONES_ANTIGUAS[imageUrl] ?? imageUrl;
