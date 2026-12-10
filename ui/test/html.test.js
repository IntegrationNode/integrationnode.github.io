import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importar } from './ayuda/sitio.js';

const { html, raw, escape } = await importar('src/html.js');

test('html`` escapa todo lo interpolado', () => {
  const malo = '<img src=x onerror="alert(1)"> & \'';
  assert.equal(String(html`<p>${malo}</p>`), '<p>&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &#39;</p>');
});

test('raw() pasa solo lo marcado y las piezas se anidan sin escapar dos veces', () => {
  const dentro = html`<b>${'a<b'}</b>`;
  assert.equal(String(html`<p>${dentro}${raw('<i>x</i>')}</p>`), '<p><b>a&lt;b</b><i>x</i></p>');
});

test('listas, nulos y falsos', () => {
  assert.equal(String(html`${['<', '>']}${null}${false}${0}`), '&lt;&gt;0');
  assert.equal(escape('"'), '&quot;');
});
