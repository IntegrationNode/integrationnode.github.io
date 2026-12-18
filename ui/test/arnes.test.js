// La lógica propia del arnés de diseño (spec 037 de la web de Shopify, T019; de test/arnes.test.js de la web de Gmail,
// spec 125), sin Docker ni navegador, sobre un sitio de prueba propio (test/sitio-prueba/): la configuración por sitio,
// los casos de cada ruta, los filtros para aprobar, la deuda, la elección de la referencia de rendimiento, el resumen y
// los argumentos. Y, con el paquete empaquetado de verdad, que Playwright del sitio lista las pruebas del arnés
// instalado en su node_modules.
//
// El arnés toma la raíz del sitio del directorio desde el que se lanza: este fichero se cambia al sitio de prueba antes
// de cargarlo (cada fichero de pruebas corre en su propio proceso).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, writeFileSync, cpSync, mkdirSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { UI } from './ayuda/sitio.js';

const SITIO = join(UI, 'test', 'sitio-prueba');
process.chdir(SITIO);
const { POR_DEFECTO, completar, cargarConfig } = await import('../arnes/config.js');
const {
  filtroExacto, filtroAprobar, nombreCaptura, RUTAS, casosDe, casosPorAncho, tituloCaso, urlDe, IDIOMAS, TODOS, ANCHOS, CONFIG,
} = await import('../arnes/paginas.js');
const { entradasDelCaso, casaComprobacion } = await import('../arnes/deuda.js');
const {
  elegirReferencia, sobrantes, propuestas, resumir, explicar, leerArgumentos, versionPlaywright, imagen,
} = await import('../arnes/ejecutar.js');
const { compararSitemap } = await import('@integrationnode/ui/arnes/comparar');

const titulo = (t) => `visual visual.spec.js ${t}`; // como lo ve --grep

test('sin arnes.config.js, los valores del hub', async () => {
  const vacio = mkdtempSync(join(tmpdir(), 'arnes-sin-config-'));
  try {
    const c = await cargarConfig(vacio);
    assert.equal(c.base, '/');
    assert.deepEqual(c.idiomasVisual, ['es', 'en', 'de', 'pl']);
    assert.equal(c.idiomasSolidez, null, 'los del sitio');
    assert.equal(c.referencia, 'origin/main');
    assert.deepEqual(c.datosFijos, {});
    assert.deepEqual(c.rendimiento, ['index.html', 'services/index.html']);
    assert.equal(c.contratos, 'herramientas/arnes/contratos.spec.js');
    assert.equal(c.threshold, 0);
    assert.equal(c.construir, './construir.js');
    assert.equal(c.ahora, '2026-12-01T12:00:00Z');
    assert.deepEqual(c.anchos, { visual: [390, 768, 1440], sistema: [390, 1440], desborde: [320], tactil: [390], titulos: [390], axe: [390, 1440], rendimiento: [390] });
    // Los de la solidez del hub: 320, desborde; 390, toques, títulos y axe; 1440, axe.
    assert.deepEqual(casosPorAncho(c.anchos), [
      { ancho: 320, comprobaciones: ['desborde'] },
      { ancho: 390, comprobaciones: ['tactil', 'titulos', 'axe'] },
      { ancho: 1440, comprobaciones: ['axe'] },
    ]);
  } finally { rmSync(vacio, { recursive: true, force: true }); }
});

test('la configuración del sitio: lo suyo encima de lo del hub, y lo que está mal se dice', () => {
  assert.equal(CONFIG.base, '/prueba/');
  assert.equal(CONFIG.referencia, 'main');
  assert.equal(CONFIG.ahora, null);
  assert.deepEqual(ANCHOS.visual, [390, 1440], 'los anchos que da el sitio');
  assert.deepEqual(ANCHOS.axe, [390, 1440], 'los que no da, del hub');
  assert.deepEqual(IDIOMAS, ['en', 'es']);
  assert.deepEqual(TODOS, ['en', 'es', 'de'], 'la solidez, en los idiomas del config() de construir');
  assert.throws(() => completar({ idiomas: ['en'] }), /clave desconocida «idiomas»/);
  assert.throws(() => completar({ anchos: { movil: [390] } }), /anchos\.movil no es una comprobación/);
  assert.throws(() => completar({ base: '/prueba' }), /base tiene que empezar y acabar en «\/»/);
  assert.throws(() => completar({ threshold: 2 }), /threshold va de 0 a 1/);
  assert.throws(() => completar({ ahora: 'mañana' }), /ahora no es una fecha/);
  assert.equal(completar({ threshold: 0.1 }).threshold, 0.1);
  assert.equal(Object.isFrozen(POR_DEFECTO), true);
});

test('las páginas salen del manifiesto y las capturas tienen nombre de fichero', () => {
  assert.deepEqual(RUTAS, ['baja/index.html', 'guia.html', 'index.html', 'solo-ingles/index.html']);
  assert.equal(nombreCaptura('blog/odoo-api-key-setup.html', 'de', 768), 'blog-odoo-api-key-setup-de-768.png');
  assert.equal(urlDe('guia.html', 'en'), 'http://sitio.test/prueba/guia.html');
  assert.equal(urlDe('guia.html', 'es'), 'http://sitio.test/prueba/es/guia.html');
});

test('los casos de cada ruta: los idiomas publicados, y los propios del sitio con su fragmento', () => {
  const portada = casosDe('index.html');
  assert.deepEqual(portada.map((c) => c.idioma), ['en', 'es']);
  assert.ok(portada.every((c) => c.locale === 'en-US' && !c.url.includes('#')));
  assert.deepEqual(casosDe('guia.html', { todos: true }).map((c) => c.idioma), ['en', 'es', 'de']);
  // Una página que solo está en el idioma por defecto no tiene casos en los demás (daría 404).
  assert.deepEqual(casosDe('solo-ingles/index.html', { todos: true }).map((c) => c.idioma), ['en']);
  const baja = casosDe('baja/index.html', { todos: true });
  assert.deepEqual(baja.map((c) => [c.idioma, c.locale]), [['en', 'en-US'], ['es', 'es-ES']]);
  assert.ok(baja.every((c) => c.url === `http://sitio.test/prueba/baja/index.html#l=${c.idioma}`));
  const titulos = baja.map((c) => tituloCaso('visual', 'baja/index.html', c.idioma, 390));
  assert.equal(new Set(titulos).size, 2);
  assert.match(titulos[1], new RegExp(filtroAprobar('visual', 'baja/index.html', { idioma: 'es' })));
  assert.notEqual(nombreCaptura('baja/index.html', 'en', 390), nombreCaptura('baja/index.html', 'es', 390));
});

test('los filtros casan el título exacto y nada más', () => {
  const r = new RegExp(filtroExacto('visual index.html de 390'));
  assert.ok(r.test(titulo('visual index.html de 390')));
  assert.ok(!r.test(titulo('visual index.html de 3900')));
  assert.ok(!r.test(titulo('visual indexXhtml de 390')), 'el punto no es comodín');
  const guia = new RegExp(filtroAprobar('visual', 'user-guide.html', { idioma: 'de' }));
  assert.ok(guia.test(titulo('visual user-guide.html de 768')));
  assert.ok(!guia.test(titulo('visual user-guide.html es 768')));
  const de = new RegExp(filtroAprobar('visual', 'de', {}));
  assert.ok(!de.test(titulo('visual user-guide.html de 768')), '«de» como ruta no casa con user-guide');
  const pagina = new RegExp(filtroAprobar('visual', 'blog.html'));
  assert.ok(pagina.test(titulo('visual blog.html pl 1440')));
  assert.ok(!pagina.test(titulo('visual blog/odoo-api-key-setup.html pl 1440')));
});

test('la deuda: límites, comprobación, sobrantes y propuestas', () => {
  const deuda = [
    { comprobacion: 'tactil', elemento: 'footer.footer a', motivo: 'pie' },
    { comprobacion: 'axe', elemento: '.save-badge', idiomas: ['de'], motivo: 'contraste' },
    { comprobacion: 'titulos', elemento: 'h4', rutas: ['team.html'], anchos: [390], motivo: 'team' },
  ];
  assert.deepEqual(entradasDelCaso(deuda, { ruta: 'index.html', idioma: 'es', ancho: 390 }).map((e) => e.indice), [0]);
  assert.deepEqual(entradasDelCaso(deuda, { ruta: 'team.html', idioma: 'de', ancho: 390 }).map((e) => e.indice), [0, 1, 2]);
  assert.deepEqual(entradasDelCaso(deuda, { ruta: 'team.html', idioma: 'de', ancho: 1440 }).map((e) => e.indice), [0, 1]);
  assert.ok(casaComprobacion(deuda[1], 'axe:color-contrast'));
  assert.ok(!casaComprobacion(deuda[0], 'titulos'));

  const registros = [
    { ruta: 'index.html', idioma: 'es', ancho: 390, usadas: [0], sinCubrir: [{ comprobacion: 'tactil', propuesta: '.nav a', detalle: '30×20' }] },
    { ruta: 'team.html', idioma: 'de', ancho: 390, usadas: [0], sinCubrir: [{ comprobacion: 'tactil', propuesta: '.nav a', detalle: '30×20' }] },
  ];
  assert.deepEqual(sobrantes(deuda, registros).map((e) => e.indice), [1, 2]);
  const p = propuestas(registros);
  assert.equal(p.length, 1);
  assert.deepEqual({ ...p[0], ejemplo: undefined }, { comprobacion: 'tactil', elemento: '.nav a', rutas: ['index.html', 'team.html'], idiomas: ['de', 'es'], anchos: [390], casos: 2, ejemplo: undefined, motivo: '' });
});

test('el resumen: PASA, FALLA o ERROR DEL ARNÉS, con su código', () => {
  const tanda = (pruebas) => ({ nombre: 'capas', resultados: { pruebas, erroresGlobales: [] } });
  const ok = { titulo: 'visual index.html es 390', capa: 'visual', estado: 'passed', mensajes: [], anotaciones: [] };
  assert.equal(resumir({ raiz: { distintos: [] }, tandas: [tanda([ok])] }).codigo, 0);
  assert.match(resumir({ raiz: { distintos: [] }, tandas: [tanda([ok])] }).texto, /^PASA\n/);
  const mal = { ...ok, estado: 'failed', mensajes: ['Error: Screenshot comparison failed:\n\n  1234 pixels (ratio 0.01 of all image pixels) are different.\n\n  > 17 | await expect'] };
  const r = resumir({ raiz: { distintos: [] }, tandas: [tanda([ok, mal])] });
  assert.equal(r.codigo, 1);
  assert.match(r.texto, /^FALLA \(1 fallo: visual\)/);
  assert.match(r.texto, /1234 pixels/);
  const arnes = { ...ok, estado: 'failed', mensajes: ['Error: [ARNÉS] http://sitio.test/prueba/x respondió 404'] };
  const e = resumir({ raiz: { distintos: [] }, tandas: [tanda([mal, arnes])] });
  assert.equal(e.codigo, 2);
  assert.match(e.texto, /^ERROR DEL ARNÉS: /);
  assert.match(resumir({ raiz: { distintos: ['es/index.html'] }, tandas: [] }).texto, /^FALLA \(1 fallo: raíz\)/);
  assert.equal(resumir({ raiz: { distintos: [] }, tandas: [], referencia: { error: 'sin base' } }).codigo, 2);
  assert.match(explicar("Error: A snapshot doesn't exist at /web/.arnes/referencias/index-es-390.png."), /falta la referencia \.arnes\/referencias\/index-es-390\.png/);
});

test('los argumentos del comando, también el --dentro del contenedor', () => {
  assert.deepEqual(leerArgumentos(['--capa', 'visual', '--solo', 'index.html']).capas, ['visual']);
  assert.equal(leerArgumentos(['aprobar', 'team.html', '--idioma', 'de']).aprobar, 'team.html');
  assert.ok(leerArgumentos(['aprobar', '--todas']).todas);
  assert.ok(leerArgumentos(['--dentro', '--capa', 'solidez']).dentro);
  assert.equal(leerArgumentos(['--capa', 'solidez']).dentro, false);
  assert.throws(() => leerArgumentos(['--capa', 'otra']), /capa desconocida/);
  assert.throws(() => leerArgumentos(['aprobar']), /necesita una ruta/);
});

test('la referencia de rendimiento según dónde se ejecute y la rama del sitio', () => {
  const dir = mkdtempSync(join(tmpdir(), 'arnes-ref-'));
  const g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { cwd: dir, encoding: 'utf8' }).trim();
  try {
    g('init', '-q', '-b', 'main');
    writeFileSync(join(dir, 'a'), '1'); g('add', 'a'); g('commit', '-q', '-m', 'uno');
    const uno = g('rev-parse', 'HEAD');
    writeFileSync(join(dir, 'a'), '2'); g('commit', '-q', '-am', 'dos');
    const dos = g('rev-parse', 'HEAD');
    const ceros = '0'.repeat(40);
    // En local con la de origin (el hub): si no se ha traído, error del arnés; si sí, ella.
    assert.match(elegirReferencia({ entorno: {}, raiz: dir }).error, /no hay origin\/main/);
    g('update-ref', 'refs/remotes/origin/main', uno);
    assert.equal(elegirReferencia({ entorno: {}, raiz: dir }).ref, uno);
    // En local con una rama local (Shopify, `main`): ella, sin aviso de cuándo se trajo.
    const local = elegirReferencia({ entorno: {}, raiz: dir, referencia: 'main' });
    assert.equal(local.ref, dos);
    assert.equal(local.aviso, null);
    assert.match(elegirReferencia({ entorno: {}, raiz: dir, referencia: 'otra' }).error, /no hay rama otra/);
    // En GitHub, en la rama de referencia: el commit anterior a la subida; si no existe, error del arnés.
    for (const referencia of ['origin/main', 'main']) {
      assert.equal(elegirReferencia({ entorno: { GITHUB_ACTIONS: 'true', GITHUB_REF_NAME: 'main', GITHUB_EVENT_BEFORE: uno }, raiz: dir, referencia }).ref, uno);
      assert.ok(elegirReferencia({ entorno: { GITHUB_ACTIONS: 'true', GITHUB_REF_NAME: 'main', GITHUB_EVENT_BEFORE: ceros }, raiz: dir, referencia }).error);
      assert.ok(elegirReferencia({ entorno: { GITHUB_ACTIONS: 'true', GITHUB_REF_NAME: 'main', GITHUB_EVENT_BEFORE: 'f'.repeat(40) }, raiz: dir, referencia }).error);
      // En otra rama: la base con origin/main, también en su primera subida (before en ceros).
      assert.equal(elegirReferencia({ entorno: { GITHUB_ACTIONS: 'true', GITHUB_REF_NAME: 'prueba', GITHUB_EVENT_BEFORE: ceros }, raiz: dir, referencia }).ref, uno);
      // En una propuesta de cambio: su base.
      assert.equal(elegirReferencia({ entorno: { GITHUB_ACTIONS: 'true', GITHUB_EVENT_NAME: 'pull_request', GITHUB_BASE_SHA: dos }, raiz: dir, referencia }).ref, dos);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('la imagen de Docker es la de la versión de @playwright/test del sitio, y los peers del paquete van a la par', () => {
  assert.equal(versionPlaywright(SITIO), '1.65.2');
  assert.equal(imagen(SITIO), 'mcr.microsoft.com/playwright:v1.65.2-noble');
  const pkg = JSON.parse(readFileSync(join(UI, 'package.json'), 'utf8'));
  for (const dep of ['@playwright/test', 'axe-core', 'parse5']) {
    assert.equal(pkg.peerDependencies[dep], pkg.devDependencies[dep], `${dep}: la misma versión de peer y de devDependency`);
    assert.equal(pkg.peerDependenciesMeta[dep].optional, true, `${dep}: peer opcional (no se instala a quien solo construye)`);
  }
  assert.equal(pkg.bin['integrationnode-arnes'], 'bin/arnes.js');
  assert.ok(pkg.files.includes('arnes') && pkg.files.includes('bin'));
});

// De test/comparar.test.js de la web de Gmail (:84): lo que usa el arnés para ver si la raíz está al día.
test('el sitemap se compara como conjunto y cada entrada nueva lleva lastmod', () => {
  const sm = readFileSync(join(SITIO, 'sitemap.xml'), 'utf8');
  const urls = sm.match(/ {2}<url>[\s\S]*?<\/url>\n/g);
  assert.equal(urls.length, 3);
  const reordenado = sm.replace(urls.join(''), [...urls].reverse().join(''));
  assert.deepEqual(compararSitemap(sm, reordenado).errores, []);
  const sinLastmod = sm.replace(/\s*<lastmod>[^<]*<\/lastmod>/, '');
  assert.equal(compararSitemap(sm, sinLastmod).errores.length, 1);
  const otraFecha = sm.replace(/<lastmod>[^<]*<\/lastmod>/, '<lastmod>2030-01-01</lastmod>');
  const r = compararSitemap(sm, otraFecha);
  assert.deepEqual(r.errores, []);
  assert.equal(r.lastmods.length, 1, 'un lastmod que cambia es informativo');
});

// Como lo usará un sitio: el .tgz instalado en su node_modules, sin el node_modules del paquete, y Playwright, axe y
// parse5 los del sitio. Lista las pruebas (sin navegador): la configuración carga desde node_modules, la capa de
// contratos del sitio entra con su ruta, y Playwright no se carga dos veces aunque la capa importe el suyo.
test('instalado desde el .tgz, Playwright del sitio lista las pruebas del arnés', { timeout: 180000 }, () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ui-arnes-'));
  try {
    const tgz = join(tmp, execFileSync('npm', ['pack', '--pack-destination', tmp, '--silent'], { cwd: UI, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim());
    const sitio = join(tmp, 'sitio');
    cpSync(SITIO, sitio, { recursive: true });
    const nm = join(sitio, 'node_modules');
    mkdirSync(join(nm, '@integrationnode'), { recursive: true });
    mkdirSync(join(nm, '@playwright'), { recursive: true });
    execFileSync('tar', ['-xzf', tgz, '-C', join(nm, '@integrationnode')]);
    execFileSync('mv', [join(nm, '@integrationnode', 'package'), join(nm, '@integrationnode', 'ui')]);
    for (const dep of ['@playwright/test', 'playwright', 'playwright-core', 'axe-core', 'parse5', 'entities']) symlinkSync(join(UI, 'node_modules', dep), join(nm, dep), 'dir');
    mkdirSync(join(nm, '.bin'));
    symlinkSync(join('..', '@playwright', 'test', 'cli.js'), join(nm, '.bin', 'playwright'));
    writeFileSync(join(sitio, 'contratos.spec.js'), [
      "import { expect } from '@playwright/test';",
      "import { test } from '@integrationnode/ui/arnes/sitio.js';",
      "test('contratos formulario-prueba', async () => { expect(1).toBe(1); });",
    ].join('\n'));
    const config = join(nm, '@integrationnode', 'ui', 'arnes', 'playwright.config.js');
    const r = spawnSync(join(nm, '.bin', 'playwright'), ['test', '--list', '-c', config], { cwd: sitio, encoding: 'utf8' });
    assert.equal(r.status, 0, `playwright --list falló:\n${r.stdout}\n${r.stderr}`);
    const lista = r.stdout;
    assert.match(lista, /visual index\.html es 1440/);
    assert.doesNotMatch(lista, /visual index\.html \w\w 768/, 'los anchos visuales del sitio');
    assert.match(lista, /solidez guia\.html de 320/);
    assert.doesNotMatch(lista, /solidez solo-ingles\/index\.html (es|de) /);
    assert.match(lista, /visual baja\/index\.html es 390/);
    assert.match(lista, /contratos formulario-prueba/);
    assert.match(lista, /rendimiento index\.html en 390/);
    assert.doesNotMatch(lista, /rendimiento guia\.html/);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});
