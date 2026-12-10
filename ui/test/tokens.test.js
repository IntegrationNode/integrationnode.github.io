import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { UI, importar } from './ayuda/sitio.js';

test('tokens.css corresponde exactamente a tokens.json (FR-002)', async () => {
  const { tokensCss } = await importar('scripts/tokens.js');
  const arbol = JSON.parse(readFileSync(join(UI, 'tokens', 'tokens.json'), 'utf8'));
  assert.equal(readFileSync(join(UI, 'css', 'tokens.css'), 'utf8'), tokensCss(arbol),
    'css/tokens.css no está al día: npm run tokens');
});

test('cada token tiene tipo, valor y origen', () => {
  const arbol = JSON.parse(readFileSync(join(UI, 'tokens', 'tokens.json'), 'utf8'));
  const recorrer = (o, camino) => {
    if ('$value' in o) {
      assert.ok(o.$type, `${camino}: falta $type`);
      assert.ok(o.$description, `${camino}: falta $description (de dónde sale)`);
      return;
    }
    for (const [k, v] of Object.entries(o)) recorrer(v, `${camino}.${k}`);
  };
  recorrer(arbol, 'tokens');
});
