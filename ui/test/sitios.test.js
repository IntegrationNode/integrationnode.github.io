import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importar } from './ayuda/sitio.js';

const { urlDe } = await importar('src/sitios.js');

test('idioma por defecto en la raíz y los demás con prefijo', () => {
  assert.equal(urlDe('gmail', 'pricing.html', 'en'), 'https://integrationnode.com/gmail-odoo/pricing.html');
  assert.equal(urlDe('gmail', 'pricing.html', 'es'), 'https://integrationnode.com/gmail-odoo/es/pricing.html');
  assert.equal(urlDe('hub', '', 'de', { relativa: true }), '/de/');
});

test('los ?src= que se miden hoy hacia Servicios y Outlook (R3, spec 104)', () => {
  assert.equal(urlDe('hub', 'services/', 'es', { src: 'hub', relativa: true }), '/es/services/?src=hub');
  assert.equal(urlDe('hub', 'services/', 'en', { src: 'gmail' }), 'https://integrationnode.com/services/?src=gmail');
  assert.equal(urlDe('hub', 'services/', 'en', { src: 'shopify' }), 'https://integrationnode.com/services/?src=shopify');
  for (const src of ['menu', 'home', 'comparison']) {
    assert.equal(urlDe('outlook', '', 'en', { src, relativa: true }), `/outlook-odoo/?src=${src}`);
  }
  assert.throws(() => urlDe('hub', 'services/', 'en', { src: 'otro' }));
  assert.throws(() => urlDe('gmail', 'pricing.html', 'en', { src: 'hub' }));
});

test('Outlook solo existe en inglés: nunca lleva prefijo de idioma', () => {
  assert.equal(urlDe('outlook', '', 'es', { src: 'menu' }), 'https://integrationnode.com/outlook-odoo/?src=menu');
  assert.equal(urlDe('outlook', '', 'pl'), 'https://integrationnode.com/outlook-odoo/');
});
