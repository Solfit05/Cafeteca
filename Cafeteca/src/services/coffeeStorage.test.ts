import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearCoffeeStorage, DatosDanados, mensajeDeError } from './coffeeStorage.ts';
import { leerCopia } from './validacion.ts';
import type { Almacen, Datos } from './almacen.ts';
import type { BrewLog, CoffeeItem } from '../types/coffee.ts';

// Todos los datos son inventados
const cafe = (id: string, extra: Partial<CoffeeItem> = {}): CoffeeItem => ({
  id, name: `Café ${id}`, businessName: 'Tienda', businessType: 'tostador', roastLevel: 'medio',
  origin: 'Origen', process: 'Lavado', roastDate: '2026-01-01', rating: 3,
  createdAt: '2026-01-01T00:00:00.000Z', ...extra,
});
const prep = (id: string, coffeeId: string, extra: Partial<BrewLog> = {}): BrewLog => ({
  id, coffeeId, date: '2026-01-02T10:00:00.000Z', method: 'espresso',
  acidity: 1, bitterness: 2, sweetness: 3, tastingNotes: 'ñ "á" 😀', ...extra,
});

function enMemoria(inicial: Datos | null = null) {
  const estado = { datos: inicial, lleno: false };
  const escribir = (cambio: (d: Datos) => Datos) => async () => {
    if (estado.lleno) throw new DOMException('lleno', 'QuotaExceededError');
    estado.datos = cambio(estado.datos ?? { coffees: [], brews: [] });
  };
  const poner = <T extends { id: string }>(l: T[], x: T) => [...l.filter((y) => y.id !== x.id), x];
  const almacen: Almacen = {
    leerTodo: async () => estado.datos,
    sustituirTodo: (n) => escribir(() => n)(),
    leerCafe: async (id) => estado.datos?.coffees.find((c) => c.id === id),
    guardarCafe: (c) => escribir((d) => ({ ...d, coffees: poner(d.coffees, c) }))(),
    borrarCafe: (id) => escribir((d) => ({
      coffees: d.coffees.filter((c) => c.id !== id), brews: d.brews.filter((b) => b.coffeeId !== id),
    }))(),
    leerPreparacion: async (id) => estado.datos?.brews.find((b) => b.id === id),
    guardarPreparacion: (b) => escribir((d) => ({ ...d, brews: poner(d.brews, b) }))(),
    borrarPreparacion: (id) => escribir((d) => ({ ...d, brews: d.brews.filter((b) => b.id !== id) }))(),
  };
  return { estado, almacen };
}
const antiguo = (cafes: string | null, preps: string | null) => () => ({
  getItem: (k: string) => (k === 'cafelog_coffees_v1' ? cafes : preps),
});
const vacio = antiguo(null, null);

test('exportar e importar conserva todo, fotos incluidas', async () => {
  const datos = {
    coffees: [cafe('a', { imageUrl: 'data:image/jpeg;base64,AAAA' })],
    brews: [prep('1', 'a', { rating: 4, isFavorite: true }), prep('2', 'a')],
  };
  const texto = await crearCoffeeStorage(enMemoria(datos).almacen, vacio).exportData();
  const otro = enMemoria();
  await crearCoffeeStorage(otro.almacen, vacio).importData(leerCopia(texto));
  assert.deepEqual(otro.estado.datos, datos);
});

test('la primera vez muestra los ejemplos', async () => {
  const datos = await crearCoffeeStorage(enMemoria().almacen, vacio).cargar();
  assert.equal(datos.coffees.length, 3);
});

test('una biblioteca vacía no vuelve a llenarse con ejemplos', async () => {
  const datos = await crearCoffeeStorage(enMemoria({ coffees: [], brews: [] }).almacen, vacio).cargar();
  assert.equal(datos.coffees.length, 0);
});

test('traslada los datos de la versión anterior', async () => {
  const { estado, almacen } = enMemoria();
  const viejo = antiguo(JSON.stringify([cafe('a')]), JSON.stringify([prep('1', 'a')]));
  const datos = await crearCoffeeStorage(almacen, viejo).cargar();
  assert.deepEqual(datos, { coffees: [cafe('a')], brews: [prep('1', 'a')] });
  assert.deepEqual(estado.datos, datos);
});

test('datos dañados: avisa, conserva el original y no guarda los ejemplos encima', async () => {
  const { estado, almacen } = enMemoria();
  await assert.rejects(crearCoffeeStorage(almacen, antiguo('{roto', '[]')).cargar(), (e: unknown) =>
    e instanceof DatosDanados && e.original.includes('{roto'));
  assert.equal(estado.datos, null);
});

test('sin espacio: falla con un mensaje claro y no cambia nada', async () => {
  const antes = { coffees: [cafe('a')], brews: [prep('1', 'a')] };
  const { estado, almacen } = enMemoria(antes);
  estado.lleno = true;
  const s = crearCoffeeStorage(almacen, vacio);
  const esLleno = (e: unknown) => /No queda espacio/.test(mensajeDeError(e));
  await assert.rejects(s.saveCoffee(cafe('b')), esLleno);
  await assert.rejects(s.saveBrew(prep('2', 'a')), esLleno);
  await assert.rejects(s.importData({ coffees: [cafe('z')], brews: [] }), esLleno);
  assert.deepEqual(estado.datos, antes);
});

test('no guarda una preparación en un café que no existe', async () => {
  const { estado, almacen } = enMemoria({ coffees: [cafe('a')], brews: [] });
  await assert.rejects(crearCoffeeStorage(almacen, vacio).saveBrew(prep('1', 'otro')), /ya no existe/);
  assert.equal(estado.datos?.brews.length, 0);
});

test('rechaza copias que romperían la app', () => {
  const copia = (coffees: unknown[], brews: unknown[] = []) => JSON.stringify({ coffees, brews });
  assert.throws(() => leerCopia('{"coffees": ['), /JSON válido/);
  assert.throws(() => leerCopia('[]'), /no es una copia/);
  assert.throws(() => leerCopia(copia([{}])), /café n\.º 1/);
  assert.throws(() => leerCopia(copia([{ ...cafe('a'), origin: undefined }])), /incompleto/);
  assert.throws(() => leerCopia(copia([{ ...cafe('a'), roastLevel: 'toString' }])), /tueste/);
  assert.throws(() => leerCopia(copia([cafe('a'), cafe('a')])), /repetidos/);
  assert.throws(() => leerCopia(copia([cafe('a')], [{ ...prep('1', 'a'), date: 'x' }])), /fecha/);
});

test('acepta preparaciones sin valorar y no les inventa una nota', () => {
  const datos = leerCopia(JSON.stringify({ coffees: [cafe('a')], brews: [prep('1', 'a')] }));
  assert.equal(datos.brews[0].rating, undefined);
});
