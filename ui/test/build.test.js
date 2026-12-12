import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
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

// 1.1.0 (spec 122): documento del sitio, sitio mixto, comunes para el lastmod, vigilar con ignorar.
const documentoPropio = `export default (o) => '<!DOCTYPE html><html lang="' + o.idioma + '"><head><title>' + o.meta.titulo
  + '</title></head><body data-propio="' + o.mod.ruta + '" data-ctx="' + o.ctx.idioma + '" data-css="' + (o.recursos.css || '') + '">'
  + o.cuerpo + (o.scripts || []).join(',') + '</body></html>';`;
const conDocumento = async (raiz, extra = {}) => {
  const { default: documento } = await import(pathToFileURL(join(raiz, 'documento.js')).href);
  return config(raiz, { documento, ...extra });
};

test('un sitio con documento propio: sus páginas salen con su HTML y sin assets/ui/ (1.1.0)', async () => {
  const { raiz, borrar } = sitioBase({ 'documento.js': documentoPropio });
  try {
    await construirSitio(await conDocumento(raiz));
    const es = readFileSync(join(raiz, 'dist', 'es', 'pricing.html'), 'utf8');
    assert.match(es, /^<!DOCTYPE html><html lang="es"><head><title>Inicio<\/title>/);
    assert.match(es, /data-propio="pricing.html" data-ctx="es" data-css=""/);
    assert.match(es, /<h1>Inicio<\/h1><\/main>regional-pricing.js<\/body>/, 'la página escribe sus scripts como los declara');
    assert.ok(!existsSync(join(raiz, 'dist', 'assets', 'ui')), 'sin páginas del sistema no hay recursos del sistema');
    assert.ok(existsSync(join(raiz, 'dist', 'sitemap.xml')));
  } finally { borrar(); }
});

test('un sitio mixto: la página con sistema = true usa el documento del paquete (1.1.0)', async () => {
  const { raiz, borrar } = sitioBase({
    'documento.js': documentoPropio,
    'paginas/blog/articulo.js': pagina({ ruta: 'blog/articulo.html', extra: 'export const sistema = true;' }),
  });
  try {
    await construirSitio(await conDocumento(raiz));
    const nueva = readFileSync(join(raiz, 'dist', 'blog', 'articulo.html'), 'utf8');
    assert.match(nueva, /href="\/gmail-odoo\/assets\/ui\/sitio\.[0-9a-f]{8}\.css"/);
    assert.doesNotMatch(nueva, /data-propio/);
    assert.match(readFileSync(join(raiz, 'dist', 'index.html'), 'utf8'), /data-propio="index.html"/);
    assert.ok(readdirSync(join(raiz, 'dist', 'assets', 'ui')).some((f) => /^sitio\.[0-9a-f]{8}\.css$/.test(f)));
  } finally { borrar(); }
});

test('cabecera como función: lo propio de cada página e idioma en el <head> (1.2.0)', async () => {
  const { raiz, borrar } = sitioBase({
    'paginas/pricing.js': pagina({ ruta: 'pricing.html', extra: "export const precios = true; export const scripts = ['regional-pricing.js']; export const verificacion = 'abc';" }),
  });
  try {
    await construirSitio(config(raiz, {
      cabecera: ({ idioma, pagina: p, canonical, ctx, mod }) => `<!-- ${p} ${idioma} ${canonical} ${ctx.ruta} ${mod.verificacion || '-'} -->`,
    }));
    const es = readFileSync(join(raiz, 'dist', 'es', 'pricing.html'), 'utf8');
    assert.match(es, /<!-- pricing es https:\/\/integrationnode.com\/gmail-odoo\/es\/pricing.html pricing.html abc -->/);
    assert.match(readFileSync(join(raiz, 'dist', 'index.html'), 'utf8'), /<!-- index en https:\/\/integrationnode.com\/gmail-odoo\/ index.html - -->/);
  } finally { borrar(); }
});

const git = (raiz, args, fecha) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], {
  cwd: raiz, stdio: 'ignore', env: { ...process.env, GIT_COMMITTER_DATE: `${fecha}T12:00:00Z`, GIT_AUTHOR_DATE: `${fecha}T12:00:00Z` },
});
const lastmods = (raiz) => Object.fromEntries([...readFileSync(join(raiz, 'dist', 'sitemap.xml'), 'utf8')
  .matchAll(/<loc>([^<]+)<\/loc>[\s\S]*?<lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1].replace('https://integrationnode.com/gmail-odoo/', '/'), m[2]]));

test('comunes del sitio y de la página mueven el lastmod; sin commit, la fecha de hoy (1.1.0)', async () => {
  const { raiz, borrar } = sitioBase({
    'sitio/cabecera.js': 'export const a = 1;',
    'datos/resenas.json': '[]',
    'paginas/index.js': pagina({ ruta: 'index.html', extra: "export const comunes = ['datos/resenas.json'];" }),
  });
  try {
    git(raiz, ['init', '-q'], '2026-01-01');
    git(raiz, ['add', 'paginas', 'locales', 'regional-pricing.js'], '2026-01-01');
    git(raiz, ['commit', '-q', '-m', 'paginas'], '2026-01-01');
    git(raiz, ['add', 'sitio'], '2026-03-01');
    git(raiz, ['commit', '-q', '-m', 'sitio'], '2026-03-01');
    git(raiz, ['add', 'datos'], '2026-05-01');
    git(raiz, ['commit', '-q', '-m', 'datos'], '2026-05-01');
    writeFileSync(join(raiz, 'paginas', 'nueva.js'), pagina({ ruta: 'nueva.html' }));

    await construirSitio(config(raiz, { comunes: ['sitio/'] }));
    const lm = lastmods(raiz);
    assert.equal(lm['/'], '2026-05-01', 'los comunes de la página cuentan para ella');
    assert.equal(lm['/es/'], '2026-05-01');
    assert.equal(lm['/pricing.html'], '2026-03-01', 'los comunes del sitio cuentan para todas');
    assert.equal(lm['/blog/articulo.html'], '2026-03-01');
    assert.equal(lm['/nueva.html'], new Date().toISOString().slice(0, 10), 'una página sin commit lleva la fecha de hoy');

    await construirSitio(config(raiz));
    assert.equal(lastmods(raiz)['/pricing.html'], '2026-01-01', 'sin comunes, la fecha de la página');
  } finally { borrar(); }
});

test('vigilar() con ignorar: lo ignorado no relanza el build y lo demás sí (1.1.0)', async () => {
  const { raiz, borrar } = sitioBase();
  const script = join(raiz, 'build.js');
  writeFileSync(script, `import { construirSitio } from ${JSON.stringify(new URL('../src/build.js', import.meta.url).href)};
    await construirSitio({ raiz: ${JSON.stringify(raiz)}, baseUrl: 'https://integrationnode.com/gmail-odoo/', idiomas: ['en','es','de'], scripts: ['regional-pricing.js'], avisar: () => {} });`);
  let builds = 0;
  const vistas = [];
  let parar;
  try {
    await new Promise((resolver, rechazar) => {
      const limite = setTimeout(() => rechazar(new Error(`no terminó (builds: ${builds})`)), 20000);
      parar = vigilar(raiz, script, {
        ignorar: (f) => { vistas.push(f); return f === 'publicado.html' || f === 'es' || f.startsWith('es/'); },
        alTerminar: (codigo) => {
          builds++;
          if (codigo !== 0) { clearTimeout(limite); rechazar(new Error(`build con código ${codigo}`)); return; }
          if (builds === 1) {
            mkdirSync(join(raiz, 'es'), { recursive: true });
            writeFileSync(join(raiz, 'publicado.html'), 'x');
            writeFileSync(join(raiz, 'es', 'index.html'), 'x');
            setTimeout(() => {
              if (builds !== 1) { clearTimeout(limite); rechazar(new Error('lo ignorado relanzó el build')); return; }
              writeFileSync(join(raiz, 'locales', 'es.json'), JSON.stringify(locale('Portada')));
            }, 800);
          }
          if (builds === 2) { clearTimeout(limite); resolver(); }
        },
      });
    });
    assert.ok(vistas.includes('publicado.html'), 'ignorar recibe la ruta relativa');
    assert.match(readFileSync(join(raiz, 'dist', 'es', 'index.html'), 'utf8'), /<title>Portada<\/title>/);
  } finally { parar?.(); borrar(); }
});

test('piezasCss «usadas» (1.3.0): una sola hoja con las piezas que salen en el HTML del sitio; «todas», como antes', async () => {
  const { raiz, borrar } = sitioTemporal({
    'locales/en.json': locale('Home'),
    'paginas/index.js': pagina({ ruta: 'index.html', cuerpo: '<main><section class="seccion seccion--negra"><h1 class="hero__titulo">${t("titulo")}</h1></section></main><footer class="pie"></footer>' }),
    'paginas/otra.js': pagina({ ruta: 'otra.html', cuerpo: '<main><a class="enlace">x</a><svg class="i-check"></svg></main>' }),
  });
  const hoja = (d) => readFileSync(join(d, 'assets', 'ui', readdirSync(join(d, 'assets', 'ui')).find((f) => /^sitio\..*\.css$/.test(f))), 'utf8');
  try {
    const base = { raiz, baseUrl: 'https://integrationnode.com/', idiomas: ['en'], avisar: () => {} };
    await construirSitio(base);
    const todas = hoja(join(raiz, 'dist'));
    await construirSitio({ ...base, piezasCss: 'usadas', piezasCssSiempre: ['tiraOferta'] });
    const d = join(raiz, 'dist');
    const usadas = hoja(d);
    for (const s of ['.pie{', '.hero__titulo', '.seccion--negra', '.enlace{', '--color-acento:', '@font-face', 'mv-sube', '.offer-banner']) assert.ok(usadas.includes(s), `falta ${s}`);
    for (const s of ['.plan__lista', '.tramos', '.lectura', '.comparacion__tarjeta', '.formulario__']) assert.ok(!usadas.includes(s), `sobra ${s}: solo comparte clases de dentro (i-check, enlace, seccion)`);
    assert.ok(usadas.length < todas.length * 0.6, `la hoja no baja: ${usadas.length} de ${todas.length}`);
    assert.ok(todas.includes('.plan__lista') && todas.includes('.lectura'), 'por defecto, todas');
    const html = readFileSync(join(d, 'otra.html'), 'utf8');
    assert.doesNotMatch(html, /__hoja-del-sitio__/);
    assert.match(html, /href="\/assets\/ui\/sitio\.[0-9a-f]{8}\.css"/);
    assert.equal(html.match(/sitio\.([0-9a-f]{8})\.css/)[1], readFileSync(join(d, 'index.html'), 'utf8').match(/sitio\.([0-9a-f]{8})\.css/)[1], 'la misma hoja en todas las páginas');
    await assert.rejects(construirSitio({ ...base, piezasCss: 'algunas' }), /piezasCss/);
  } finally { borrar(); }
});
