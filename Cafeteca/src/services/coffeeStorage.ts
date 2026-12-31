import type { CoffeeItem, BrewLog, BrewMethod } from '../types/coffee.ts';
import { almacenIndexedDB } from './almacen.ts';
import type { Almacen, Datos } from './almacen.ts';
import { ErrorDeDatos, revisarDatos } from './validacion.ts';
import { INITIAL_COFFEES, INITIAL_BREWS } from './muestras.ts';

// Almacén de las versiones anteriores. Se lee una vez para trasladar los datos y no se borra.
const CLAVE_ANTIGUA_CAFES = 'cafelog_coffees_v1';
const CLAVE_ANTIGUA_PREPARACIONES = 'cafelog_brews_v1';

/** Los datos guardados existen pero no se pueden usar. Lleva el original para poder rescatarlo. */
export class DatosDanados extends ErrorDeDatos {
  original: string;
  constructor(original: string) {
    super('Tus datos guardados están dañados y no se pueden mostrar. No se ha borrado nada.');
    this.original = original;
  }
}

/** Explica un error de guardado o lectura con palabras corrientes */
export function mensajeDeError(error: unknown): string {
  if (error instanceof ErrorDeDatos) return error.message;
  if ((error as { name?: string } | null)?.name === 'QuotaExceededError') {
    return 'No queda espacio en el dispositivo. No se ha guardado el cambio.';
  }
  return 'No se ha podido acceder a los datos del dispositivo. Cierra la app, vuelve a abrirla e inténtalo de nuevo.';
}

const reciente = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);

function ordenar({ coffees, brews }: Datos): Datos {
  return {
    coffees: [...coffees].sort((a, b) => reciente(a.createdAt, b.createdAt)),
    brews: [...brews].sort((a, b) => reciente(a.date, b.date)),
  };
}

export function crearCoffeeStorage(
  almacen: Almacen,
  antiguo: () => Pick<Storage, 'getItem'> | null,
) {
  function leerAntiguo(): Datos | null {
    const cafes = antiguo()?.getItem(CLAVE_ANTIGUA_CAFES) ?? null;
    const preparaciones = antiguo()?.getItem(CLAVE_ANTIGUA_PREPARACIONES) ?? null;
    if (cafes === null && preparaciones === null) return null;
    try {
      return revisarDatos({
        coffees: JSON.parse(cafes ?? '[]'),
        brews: JSON.parse(preparaciones ?? '[]'),
      });
    } catch {
      throw new DatosDanados(JSON.stringify({ cafes, preparaciones }));
    }
  }

  async function cargar(): Promise<Datos> {
    const guardados = await almacen.leerTodo();
    if (guardados) {
      try {
        return ordenar(revisarDatos(guardados));
      } catch {
        throw new DatosDanados(JSON.stringify(guardados));
      }
    }
    const iniciales = leerAntiguo() ?? { coffees: INITIAL_COFFEES, brews: INITIAL_BREWS };
    await almacen.sustituirTodo(iniciales);
    return ordenar(iniciales);
  }

  return {
    cargar,

    saveCoffee: (coffee: CoffeeItem): Promise<void> => almacen.guardarCafe(coffee),

    deleteCoffee: (id: string): Promise<void> => almacen.borrarCafe(id),

    async saveBrew(brew: BrewLog): Promise<void> {
      if (!(await almacen.leerCafe(brew.coffeeId))) {
        throw new ErrorDeDatos('El café elegido ya no existe. Elige otro antes de guardar.');
      }
      await almacen.guardarPreparacion(brew);
    },

    deleteBrew: (id: string): Promise<void> => almacen.borrarPreparacion(id),

    async toggleFavoriteBrew(id: string): Promise<void> {
      const brew = await almacen.leerPreparacion(id);
      if (brew) await almacen.guardarPreparacion({ ...brew, isFavorite: !brew.isFavorite });
    },

    async exportData(): Promise<string> {
      const { coffees, brews } = await cargar();
      return JSON.stringify({ coffees, brews, exportedAt: new Date().toISOString() }, null, 2);
    },

    /** Sustituye todos los datos de una vez. Revisa la copia antes con leerCopia(). */
    importData: (datos: Datos): Promise<void> => almacen.sustituirTodo(datos),

    resetToDefaults: (): Promise<void> =>
      almacen.sustituirTodo({ coffees: INITIAL_COFFEES, brews: INITIAL_BREWS }),
  };
}

export const CoffeeStorage = crearCoffeeStorage(almacenIndexedDB, () => localStorage);

/**
 * Calcula las notas medias de acidez, amargor y dulzor como la media
 * de la ÚLTIMA preparación realizada de cada tipo/método para este café.
 */
export function calculateLatestPerMethodSensory(brews: BrewLog[]): {
  acidity: number;
  bitterness: number;
  sweetness: number;
  count: number;
} {
  if (!brews || brews.length === 0) {
    return { acidity: 0, bitterness: 0, sweetness: 0, count: 0 };
  }

  // Agrupar por método y obtener la preparación más reciente de cada método
  const latestByMethod = new Map<BrewMethod, BrewLog>();
  for (const b of brews) {
    const existing = latestByMethod.get(b.method);
    if (!existing || new Date(b.date).getTime() > new Date(existing.date).getTime()) {
      latestByMethod.set(b.method, b);
    }
  }

  const latestBrews = Array.from(latestByMethod.values());
  if (latestBrews.length === 0) {
    return { acidity: 0, bitterness: 0, sweetness: 0, count: 0 };
  }

  const sum = latestBrews.reduce(
    (acc, curr) => ({
      acidity: acc.acidity + curr.acidity,
      bitterness: acc.bitterness + curr.bitterness,
      sweetness: acc.sweetness + curr.sweetness,
    }),
    { acidity: 0, bitterness: 0, sweetness: 0 }
  );

  return {
    acidity: Number((sum.acidity / latestBrews.length).toFixed(1)),
    bitterness: Number((sum.bitterness / latestBrews.length).toFixed(1)),
    sweetness: Number((sum.sweetness / latestBrews.length).toFixed(1)),
    count: latestBrews.length,
  };
}
