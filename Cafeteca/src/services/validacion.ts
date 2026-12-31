import { BUSINESS_TYPE_LABELS, ROAST_LABELS, METHOD_LABELS } from '../types/coffee.ts';
import type { CoffeeItem, BrewLog } from '../types/coffee.ts';
import type { Datos } from './almacen.ts';

/** Error cuyo mensaje se puede enseñar tal cual a la persona */
export class ErrorDeDatos extends Error {}

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const esTexto = (v: unknown): v is string => typeof v === 'string';
const esNota = (v: unknown): boolean => typeof v === 'number' && v >= 0 && v <= 5;
const esFecha = (v: unknown): boolean => esTexto(v) && !Number.isNaN(Date.parse(v));

function exigir(condicion: boolean, mensaje: string): asserts condicion {
  if (!condicion) throw new ErrorDeDatos(mensaje);
}

function revisarIds(lista: { id: string }[], que: string) {
  exigir(new Set(lista.map((x) => x.id)).size === lista.length, `Hay ${que} repetidos en la copia.`);
}

function revisarCafe(v: unknown, i: number): CoffeeItem {
  const donde = `El café n.º ${i + 1} de la copia`;
  exigir(esObjeto(v), `${donde} no es válido.`);
  exigir(esTexto(v.id) && v.id !== '', `${donde} no tiene identificador.`);
  exigir(esTexto(v.name) && v.name !== '', `${donde} no tiene nombre.`);
  for (const campo of ['origin', 'process', 'businessName', 'roastDate', 'createdAt']) {
    exigir(esTexto(v[campo]), `${donde} está incompleto (falta «${campo}»).`);
  }
  exigir(Object.hasOwn(ROAST_LABELS, String(v.roastLevel)), `${donde} tiene un tueste desconocido.`);
  exigir(Object.hasOwn(BUSINESS_TYPE_LABELS, String(v.businessType)), `${donde} tiene un tipo de negocio desconocido.`);
  exigir(esNota(v.rating), `${donde} tiene una valoración no válida.`);
  exigir(v.imageUrl === undefined || esTexto(v.imageUrl), `${donde} tiene una foto no válida.`);
  return v as unknown as CoffeeItem;
}

function revisarPreparacion(v: unknown, i: number): BrewLog {
  const donde = `La preparación n.º ${i + 1} de la copia`;
  exigir(esObjeto(v), `${donde} no es válida.`);
  exigir(esTexto(v.id) && v.id !== '', `${donde} no tiene identificador.`);
  exigir(esTexto(v.coffeeId), `${donde} no indica su café.`);
  exigir(esFecha(v.date), `${donde} tiene una fecha no válida.`);
  exigir(Object.hasOwn(METHOD_LABELS, String(v.method)), `${donde} tiene un método desconocido.`);
  for (const campo of ['acidity', 'bitterness', 'sweetness']) {
    exigir(esNota(v[campo]), `${donde} tiene un perfil de sabor no válido.`);
  }
  exigir(v.rating === undefined || v.rating === null || esNota(v.rating), `${donde} tiene una valoración no válida.`);
  for (const campo of ['espressoDetails', 'v60Details', 'coldBrewDetails']) {
    exigir(v[campo] === undefined || esObjeto(v[campo]), `${donde} tiene parámetros no válidos.`);
  }
  exigir(v.tastingNotes === undefined || esTexto(v.tastingNotes), `${donde} tiene notas no válidas.`);
  return v as unknown as BrewLog;
}

/** Comprueba que los datos se pueden usar sin romper la app. No modifica nada. */
export function revisarDatos(v: unknown): Datos {
  exigir(
    esObjeto(v) && Array.isArray(v.coffees) && Array.isArray(v.brews),
    'El archivo no es una copia de CaféLog.',
  );
  const coffees = (v.coffees as unknown[]).map(revisarCafe);
  const brews = (v.brews as unknown[]).map(revisarPreparacion);
  revisarIds(coffees, 'cafés');
  revisarIds(brews, 'registros de preparación');
  return { coffees, brews };
}

/** Lee el texto de una copia de seguridad. Lanza ErrorDeDatos si no sirve. */
export function leerCopia(texto: string): Datos {
  let contenido: unknown;
  try {
    contenido = JSON.parse(texto);
  } catch {
    throw new ErrorDeDatos('El texto no es un JSON válido. Puede que la copia esté cortada.');
  }
  return revisarDatos(contenido);
}
