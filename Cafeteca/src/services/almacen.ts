import type { CoffeeItem, BrewLog } from '../types/coffee.ts';

export interface Datos {
  coffees: CoffeeItem[];
  brews: BrewLog[];
}

/** Dónde se guardan los datos. Cada operación se completa entera o no cambia nada. */
export interface Almacen {
  /** null si nunca se ha guardado nada */
  leerTodo(): Promise<Datos | null>;
  sustituirTodo(datos: Datos): Promise<void>;
  leerCafe(id: string): Promise<CoffeeItem | undefined>;
  guardarCafe(cafe: CoffeeItem): Promise<void>;
  /** Borra el café y sus preparaciones */
  borrarCafe(id: string): Promise<void>;
  leerPreparacion(id: string): Promise<BrewLog | undefined>;
  guardarPreparacion(preparacion: BrewLog): Promise<void>;
  borrarPreparacion(id: string): Promise<void>;
}

const NOMBRE_BD = 'cafelog';
const CAFES = 'coffees';
const PREPARACIONES = 'brews';
const META = 'meta';

function abrir(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const peticion = indexedDB.open(NOMBRE_BD, 1);
    peticion.onupgradeneeded = () => {
      const bd = peticion.result;
      bd.createObjectStore(CAFES, { keyPath: 'id' });
      bd.createObjectStore(PREPARACIONES, { keyPath: 'id' });
      bd.createObjectStore(META);
    };
    peticion.onsuccess = () => resolve(peticion.result);
    peticion.onerror = () => reject(peticion.error);
  });
}

/**
 * Ejecuta una transacción y espera a que quede confirmada en disco.
 * Se abre una conexión cada vez porque iOS corta las que quedan abiertas en segundo plano.
 */
async function transaccion<T>(
  modo: IDBTransactionMode,
  tarea: (tabla: (nombre: string) => IDBObjectStore) => () => T,
): Promise<T> {
  const bd = await abrir();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = bd.transaction([CAFES, PREPARACIONES, META], modo);
      let resultado: () => T;
      tx.oncomplete = () => resolve(resultado());
      tx.onabort = () => reject(tx.error ?? new Error('El guardado se ha interrumpido.'));
      try {
        resultado = tarea((nombre) => tx.objectStore(nombre));
      } catch (error) {
        tx.abort();
        reject(error);
      }
    });
  } finally {
    bd.close();
  }
}

export const almacenIndexedDB: Almacen = {
  leerTodo: () =>
    transaccion('readonly', (tabla) => {
      const iniciado = tabla(META).get('iniciado');
      const coffees = tabla(CAFES).getAll();
      const brews = tabla(PREPARACIONES).getAll();
      return () => (iniciado.result ? { coffees: coffees.result, brews: brews.result } : null);
    }),

  sustituirTodo: (datos) =>
    transaccion('readwrite', (tabla) => {
      tabla(CAFES).clear();
      tabla(PREPARACIONES).clear();
      datos.coffees.forEach((c) => tabla(CAFES).put(c));
      datos.brews.forEach((b) => tabla(PREPARACIONES).put(b));
      tabla(META).put(true, 'iniciado');
      return () => undefined;
    }),

  leerCafe: (id) =>
    transaccion('readonly', (tabla) => {
      const cafe = tabla(CAFES).get(id);
      return () => cafe.result;
    }),

  guardarCafe: (cafe) =>
    transaccion('readwrite', (tabla) => {
      tabla(CAFES).put(cafe);
      return () => undefined;
    }),

  borrarCafe: (id) =>
    transaccion('readwrite', (tabla) => {
      tabla(CAFES).delete(id);
      const cursor = tabla(PREPARACIONES).openCursor();
      cursor.onsuccess = () => {
        const fila = cursor.result;
        if (!fila) return;
        if (fila.value.coffeeId === id) fila.delete();
        fila.continue();
      };
      return () => undefined;
    }),

  leerPreparacion: (id) =>
    transaccion('readonly', (tabla) => {
      const preparacion = tabla(PREPARACIONES).get(id);
      return () => preparacion.result;
    }),

  guardarPreparacion: (preparacion) =>
    transaccion('readwrite', (tabla) => {
      tabla(PREPARACIONES).put(preparacion);
      return () => undefined;
    }),

  borrarPreparacion: (id) =>
    transaccion('readwrite', (tabla) => {
      tabla(PREPARACIONES).delete(id);
      return () => undefined;
    }),
};
