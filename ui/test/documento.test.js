import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importar } from './ayuda/sitio.js';

const { documento } = await importar('src/documento.js');
const { html } = await importar('src/html.js');

const base = {
  idioma: 'es', pagina: 'pricing',
  meta: {
    titulo: 'Precios', descripcion: 'Planes',
    og: { title: 'Precios', image: 'https://integrationnode.com/x.png' },
    twitter: { card: 'summary_large_image' },
    article: { published_time: '2026-11-01' },
    jsonld: [{ '@type': 'Product', name: 'Plus </script><script>alert(1)</script>' }],
  },
  alternos: [{ idioma: 'en', url: 'https://x/gmail-odoo/pricing.html' }, { idioma: 'es', url: 'https://x/gmail-odoo/es/pricing.html' }],
  xDefault: 'https://x/gmail-odoo/pricing.html',
  canonical: 'https://x/gmail-odoo/es/pricing.html',
  cabecera: '<script async src="https://www.googletagmanager.com/gtag/js?id=G-X"></script>',
  precios: true,
  recursos: { css: '/gmail-odoo/assets/ui/sitio.1.css', fuente: '/gmail-odoo/assets/ui/inter-latin.1.woff2', movimiento: '/gmail-odoo/assets/ui/movimiento.1.js', interaccion: '/gmail-odoo/assets/ui/interaccion.1.js' },
  scripts: ['/gmail-odoo/regional-pricing.js', '/gmail-odoo/offers-web.js'],
  interaccion: true,
  cuerpo: html`<main>hola</main>`,
};

test('cabecera completa de la página', () => {
  const s = String(documento(base));
  assert.match(s, /<html lang="es">/);
  assert.match(s, /<title>Precios<\/title>/);
  assert.match(s, /<link rel="canonical" href="https:\/\/x\/gmail-odoo\/es\/pricing.html">/);
  assert.match(s, /hreflang="en" href="https:\/\/x\/gmail-odoo\/pricing.html"/);
  assert.match(s, /hreflang="x-default" href="https:\/\/x\/gmail-odoo\/pricing.html"/);
  assert.match(s, /<meta property="og:title" content="Precios">/);
  assert.match(s, /<meta name="twitter:card" content="summary_large_image">/);
  assert.match(s, /<meta property="article:published_time" content="2026-11-01">/);
  assert.match(s, /googletagmanager/);
  assert.match(s, /<style id="regional-pricing-hide">\[data-plan\]\[data-price\], \[data-plan\]\[data-anchor\] \{ opacity: 0; animation: ui-precio-visible 0s 4s forwards; \}/);
  assert.match(s, /<noscript><style>\[data-plan\]\[data-price\], \[data-plan\]\[data-anchor\] \{ opacity: 1 !important; \}<\/style><\/noscript>/);
  assert.match(s, /<body data-pagina="pricing">/);
  assert.doesNotMatch(s, /noindex/);
});

test('JSON-LD válido y sin cerrar el <script> antes de tiempo', () => {
  const s = String(documento(base));
  const bloques = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(bloques.length, 1);
  assert.equal(JSON.parse(bloques[0][1]).name, 'Plus </script><script>alert(1)</script>');
});

test('scripts del sitio clásicos con defer, nunca módulo (offers-web.js usa currentScript)', () => {
  const s = String(documento(base));
  assert.match(s, /<script defer src="\/gmail-odoo\/regional-pricing.js"><\/script>/);
  assert.match(s, /<script defer src="\/gmail-odoo\/offers-web.js"><\/script>/);
  assert.doesNotMatch(s, /type="module"/);
});

test('el respaldo del movimiento solo se pide sin disparadores (R7)', () => {
  const s = String(documento(base));
  assert.match(s, /CSS\.supports\('animation-trigger: --t play-forwards'\)&&CSS\.supports\('timeline-trigger: --t view\(\)'\)/);
});

test('meta.robots manda: una sola etiqueta, también con indexar: false (1.2.0)', () => {
  const con = String(documento({ ...base, meta: { ...base.meta, robots: 'index, follow' } }));
  assert.match(con, /<meta name="robots" content="index, follow">/);
  const sin = String(documento({ ...base, indexar: false, meta: { ...base.meta, robots: 'noindex, nofollow' } }));
  assert.equal(sin.match(/<meta name="robots"/g).length, 1);
  assert.match(sin, /<meta name="robots" content="noindex, nofollow">/);
});

test('noindex, sin precios y sin interacción', () => {
  const s = String(documento({ ...base, indexar: false, precios: false, interaccion: false }));
  assert.match(s, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(s, /regional-pricing-hide/);
  assert.doesNotMatch(s, /interaccion\.1\.js/);
});

test('el primer <main> sin id recibe id="contenido" para «Saltar al contenido» (1.2.0)', async () => {
  const { documento } = await import('../src/documento.js');
  const { raw } = await import('../src/html.js');
  const base = { idioma: 'es', pagina: 'x', meta: { titulo: 'T' }, canonical: 'https://x/', recursos: { css: 'a.css', fuente: 'f.woff2' } };
  assert.match(String(documento({ ...base, cuerpo: raw('<header></header><main class="m"></main>') })), /<main id="contenido" class="m">/);
  assert.match(String(documento({ ...base, cuerpo: raw('<main id="otro"></main>') })), /<main id="otro">/);
});
