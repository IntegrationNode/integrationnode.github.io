import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { sitioTemporal, pagina, importar, UI } from './ayuda/sitio.js';

const { construirSitio, vigilar } = await importar('src/build.js');

const locale = (titulo) => ({ titulo, descripcion: `${titulo} desc` });
const sitioBase = (extra = {}) => sitioTemporal({
  'locales/en.json': locale('Home'), 'locales/es.json': locale('Inicio'), 'locales/de.json': locale('Start'),
  'paginas/index.js': pagina({ ruta: 'index.html', extra: "export const prioridad = '1.0'; export const frecuencia = 'weekly';" }),
  'paginas/pricing.js': pagina({ ruta: 'pricing.html', extra: "export const precios = true; export const scripts = ['regional-pricing.js'];" }),
  'paginas/blog/articulo.js': pagina({ ruta: 'blog/articulo.html' }),
  'paginas/gracias.js': pagina({ ruta: 'services/thanks/index.html', extra: 'export const indexar = false;' }),
  'paginas/outlook.js': pagina({ ruta: 'outlook/index.html', extra: "export const idiomas = ['en'];" }),
  'regional-pricing.js': '/* precios */',
  ...extra,
});
const config = (raiz, extra = {}) => ({
  raiz, baseUrl: 'https://integrationnode.com/gmail-odoo/', idiomas: ['en', 'es', 'de'],
  scripts: ['regional-pricing.js'], cabecera: '<!-- ga4 -->', avisar: () => {}, ...extra,
});

// Ninguna petición de red durante el build (FR-017, SC-009).
function sinRed() {
  const originales = { fetch: globalThis.fetch, hreq: http.request, sreq: https.request, conn: net.connect };
  const falla = () => { throw new Error('petición de red durante el build'); };
  globalThis.fetch = falla; http.request = falla; https.request = falla; net.connect = falla;
  return () => { globalThis.fetch = originales.fetch; http.request = originales.hreq; https.request = originales.sreq; net.connect = originales.conn; };
}

test('las URLs de hoy: inglés en la raíz, los demás con prefijo, rutas tal cual (R9)', async () => {
  const { raiz, borrar } = sitioBase();
  const restaurar = sinRed();
  try {
    await construirSitio(config(raiz));
    const d = join(raiz, 'dist');
    for (const f of ['index.html', 'pricing.html', 'blog/articulo.html', 'es/index.html', 'es/pricing.html', 'de/blog/articulo.html', 'services/thanks/index.html', 'outlook/index.html']) {
      assert.ok(existsSync(join(d, f)), `falta ${f}`);
    }
    assert.ok(!existsSync(join(d, 'en')), 'el inglés no va bajo /en/');
    assert.ok(!existsSync(join(d, 'es', 'outlook')), 'una página de un solo idioma no sale en los demás');
    const es = readFileSync(join(d, 'es', 'index.html'), 'utf8');
    assert.match(es, /<link rel="canonical" href="https:\/\/integrationnode.com\/gmail-odoo\/es\/">/);
    assert.match(es, /hreflang="en" href="https:\/\/integrationnode.com\/gmail-odoo\/"/);
    assert.match(es, /hreflang="x-default" href="https:\/\/integrationnode.com\/gmail-odoo\/"/);
    assert.match(es, /hreflang="de" href="https:\/\/integrationnode.com\/gmail-odoo\/de\/"/);
    assert.match(es, /<!-- ga4 -->/);
    assert.match(es, /href="\/gmail-odoo\/assets\/ui\/sitio\.[0-9a-f]{8}\.css"/);
    const precios = readFileSync(join(d, 'de', 'pricing.html'), 'utf8');
    assert.match(precios, /regional-pricing-hide/);
    assert.match(precios, /<script defer src="\/gmail-odoo\/regional-pricing.js">/);
    assert.match(precios, /<body data-pagina="pricing">/);
    assert.doesNotMatch(es, /regional-pricing/);
    assert.equal(readFileSync(join(d, 'regional-pricing.js'), 'utf8'), '/* precios */', 'script del sitio sin huella en la raíz de la salida');
    assert.match(readFileSync(join(d, 'services', 'thanks', 'index.html'), 'utf8'), /noindex/);
  } finally { restaurar(); borrar(); }
});

test('sitemap con las URLs indexables, alternativas, prioridad y frecuencia', async () => {
  const { raiz, borrar } = sitioBase();
  try {
    await construirSitio(config(raiz));
    const sm = readFileSync(join(raiz, 'dist', 'sitemap.xml'), 'utf8');
    assert.match(sm, /<loc>https:\/\/integrationnode.com\/gmail-odoo\/<\/loc>/);
    assert.match(sm, /<loc>https:\/\/integrationnode.com\/gmail-odoo\/es\/blog\/articulo.html<\/loc>/);
    assert.match(sm, /<priority>1.0<\/priority>/);
    assert.match(sm, /<changefreq>weekly<\/changefreq>/);
    assert.doesNotMatch(sm, /thanks/);
    assert.equal((sm.match(/<loc>/g) || []).length, 3 * 3 + 1);
  } finally { borrar(); }
});

test('una clave que falta detiene el build con página, idioma y clave (FR-019)', async () => {
  const { raiz, borrar } = sitioBase({ 'locales/de.json': { titulo: 'Start' } });
  try {
    await assert.rejects(construirSitio(config(raiz)), { message: /\[de\]: falta la clave «descripcion»/ });
  } finally { borrar(); }
});

test('la salida no puede ser la raíz del sitio ni contenerla, y no se borra nada', async () => {
  const { raiz, borrar } = sitioBase();
  try {
    await assert.rejects(construirSitio(config(raiz, { salida: '.' })), /raíz del sitio/);
    await assert.rejects(construirSitio(config(raiz, { salida: '..' })), /raíz del sitio/);
    assert.ok(existsSync(join(raiz, 'paginas', 'index.js')));
    assert.ok(existsSync(join(raiz, 'regional-pricing.js')));
  } finally { borrar(); }
});

test('una página de lectura sale solo de su contenido, sin .js propio (SC-004)', async () => {
  const lectura = `import { raw } from ${JSON.stringify(new URL('../src/html.js', import.meta.url).href)};
    export default { lectura: (ctx) => raw('<article>' + ctx.contenido + '</article>') };`;
  const { raiz, borrar } = sitioBase({
    'contenido/blog/nuevo.en.html': '<h1>New post</h1><p>First paragraph.</p>',
    'contenido/blog/nuevo.es.html': '<h1>Artículo nuevo</h1><p>Primer párrafo.</p>',
    'plantillas.js': lectura,
  });
  try {
    const { default: plantillas } = await import(new URL(`file://${join(raiz, 'plantillas.js')}`).href);
    await construirSitio(config(raiz, { plantillas }));
    const es = readFileSync(join(raiz, 'dist', 'es', 'blog', 'nuevo.html'), 'utf8');
    assert.match(es, /<title>Artículo nuevo<\/title>/);
    assert.match(es, /<meta name="description" content="Primer párrafo.">/);
    assert.match(es, /<article><h1>Artículo nuevo<\/h1>/);
    assert.ok(!existsSync(join(raiz, 'dist', 'de', 'blog', 'nuevo.html')), 'sin contenido en alemán no hay página en alemán');
  } finally { borrar(); }
});

test('añadir un idioma: su fichero de textos y una línea de configuración (US5-1)', async () => {
  const { raiz, borrar } = sitioBase({ 'locales/fr.json': locale('Accueil') });
  try {
    await construirSitio(config(raiz, { idiomas: ['en', 'es', 'de', 'fr'] }));
    assert.ok(existsSync(join(raiz, 'dist', 'fr', 'pricing.html')));
    assert.match(readFileSync(join(raiz, 'dist', 'es', 'index.html'), 'utf8'), /hreflang="fr"/);
    assert.match(readFileSync(join(raiz, 'dist', 'sitemap.xml'), 'utf8'), /gmail-odoo\/fr\/pricing.html/);
  } finally { borrar(); }
});

test('vigilar() reconstruye al cambiar un locale (FR-018)', async () => {
  const { raiz, borrar } = sitioBase();
  const script = join(raiz, 'build.js');
  writeFileSync(script, `import { construirSitio } from ${JSON.stringify(new URL('../src/build.js', import.meta.url).href)};
    await construirSitio({ raiz: ${JSON.stringify(raiz)}, baseUrl: 'https://integrationnode.com/gmail-odoo/', idiomas: ['en','es','de'], scripts: ['regional-pricing.js'], avisar: () => {} });`);
  let builds = 0;
  let parar;
  try {
    await new Promise((resolver, rechazar) => {
      const limite = setTimeout(() => rechazar(new Error('no reconstruyó')), 20000);
      parar = vigilar(raiz, script, {
        alTerminar: (codigo) => {
          builds++;
          if (codigo !== 0) { clearTimeout(limite); rechazar(new Error(`build con código ${codigo}`)); return; }
          if (builds === 1) writeFileSync(join(raiz, 'locales', 'es.json'), JSON.stringify(locale('Portada')));
          if (builds === 2) { clearTimeout(limite); resolver(); }
        },
      });
    });
    assert.match(readFileSync(join(raiz, 'dist', 'es', 'index.html'), 'utf8'), /<title>Portada<\/title>/);
  } finally { parar?.(); borrar(); }
});
