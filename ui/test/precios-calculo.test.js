// SC-008: los importes de los cuatro estados del precio coinciden al céntimo con la tabla de referencia.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importar } from './ayuda/sitio.js';

const { calcular, formatear } = await importar('src/precios/calculo.js');

test('de lista: 19 / 182,40 y ahorra 20 % en anual', () => {
  const r = calcular();
  assert.equal(r.mensual, 19); assert.equal(r.anual, 182.4); assert.equal(r.anclaAnual, 228); assert.equal(r.ahorroAnual, 20);
});

test('descuento por país del 25 %: 14,25 / 136,80, ahorra 25 % y 40 %', () => {
  const r = calcular({ pais: 25 });
  assert.equal(r.mensual, 14.25); assert.equal(r.anual, 136.8); assert.equal(r.ahorroMensual, 25); assert.equal(r.ahorroAnual, 40);
});

test('país 25 % + oferta 25 %: 102,60 el primer año (ahorra 55 %) y 136,80 después', () => {
  const r = calcular({ pais: 25, oferta: 25 });
  assert.equal(r.primerAno, 102.6); assert.equal(r.ahorroPrimerAno, 55); assert.equal(r.anual, 136.8);
});

test('solo oferta 25 %: 136,80 el primer año (ahorra 40 %)', () => {
  const r = calcular({ oferta: 25 });
  assert.equal(r.primerAno, 136.8); assert.equal(r.ahorroPrimerAno, 40);
});

test('formato por idioma (FR-010)', () => {
  assert.equal(formatear(182.4, 'es'), '182,40');
  assert.equal(formatear(14.25, 'de'), '14,25');
  assert.equal(formatear(182.4, 'en'), '182.40');
  assert.equal(formatear(19, 'es'), '19');
});
