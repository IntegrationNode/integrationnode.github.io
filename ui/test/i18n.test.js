import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importar } from './ayuda/sitio.js';

const { crearT } = await importar('src/i18n.js');

test('una clave que falta dice la página, el idioma y la clave (FR-019)', () => {
  const t = crearT({ a: 'x' }, 'de', 'pricing.html');
  assert.throws(() => t('hero.titulo'), { message: 'pricing.html [de]: falta la clave «hero.titulo»' });
});

test('interpola variables y deja las desconocidas para el navegador', () => {
  const t = crearT({ ahorro: 'Ahorra {pct}% · {plan}' }, 'es', 'index.html', { plan: 'Plus' });
  assert.equal(t('ahorro'), 'Ahorra {pct}% · Plus');
});

test('listas', () => {
  const t = crearT({ pasos: [{ titulo: 'Uno {n}' }, 'Dos'] }, 'es', 'x');
  assert.deepEqual(t.lista('pasos', { n: 1 }), [{ titulo: 'Uno 1' }, 'Dos']);
});
