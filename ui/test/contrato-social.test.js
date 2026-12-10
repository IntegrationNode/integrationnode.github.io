// T023: lo que lee social-proof.js de la pieza resenas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importar } from './ayuda/sitio.js';

const { resenas } = await importar('src/piezas/index.js');

test('ids, guion inicial y bloque de países con display:none (lo que deshace el script)', () => {
  const h = String(resenas({ titulo: 'Reseñas', etiquetaEstrellas: '5 de 5', cifras: { usuarios: 'usuarios', union: 'en', paises: 'países', fin: '.' }, citas: [{ texto: 'x', autor: 'A', fecha: 'f' }] }));
  assert.match(h, /class="[^"]*social-proof/);
  assert.match(h, /<span id="cws-user-count">&mdash;<\/span>/);
  assert.match(h, /<span id="cws-country-count">&mdash;<\/span>/);
  assert.match(h, /<span id="cws-countries-stat" style="display:none">/);
  assert.doesNotMatch(h, /id="cws-countries-stat"[^>]*hidden/);
});
