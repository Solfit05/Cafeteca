import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { direccionDeFoto, FOTOS_DE_MUESTRA } from './fotos.ts';
import { INITIAL_COFFEES } from './muestras.ts';

const existe = (foto: string) => existsSync(new URL(`../../public/${foto}`, import.meta.url));

test('las fotos de muestra existen, también con la dirección antigua', () => {
  for (const foto of Object.values(FOTOS_DE_MUESTRA)) assert.ok(existe(foto), foto);
  for (const cafe of INITIAL_COFFEES) assert.ok(existe(direccionDeFoto(cafe.imageUrl!)), cafe.name);
  assert.ok(existe(direccionDeFoto('/src/assets/images/coffee_bag_kenya_1792337022971.jpg')));
});

test('las fotos propias no se tocan', () => {
  assert.equal(direccionDeFoto('data:image/jpeg;base64,AAAA'), 'data:image/jpeg;base64,AAAA');
});
