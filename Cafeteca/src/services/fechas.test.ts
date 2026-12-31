import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fechaLocal } from './fechas.ts';

test('de madrugada en España da el día de hoy, no el anterior', () => {
  const zona = process.env.TZ;
  process.env.TZ = 'Europe/Madrid';
  try {
    assert.equal(fechaLocal(new Date('2026-07-01T22:30:00Z')), '2026-07-02'); // 00:30 en verano
    assert.equal(fechaLocal(new Date('2026-12-31T23:15:00Z')), '2027-01-01'); // 00:15 en invierno
    assert.equal(fechaLocal(new Date('2026-07-02T10:00:00Z')), '2026-07-02');
  } finally {
    if (zona === undefined) delete process.env.TZ;
    else process.env.TZ = zona;
  }
});
