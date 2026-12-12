// Piezas de la portada (T022): HTML real, texto escapado, controles reales y sin texto propio.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importar } from './ayuda/sitio.js';
import { MALO, enl, muestraPrecios } from './ayuda/muestras.js';

const P = await importar('src/piezas/index.js');
const s = (x) => String(x);
const sinMalo = (h) => assert.ok(!h.includes('<img src=x'), 'el texto se escapa');

test('boton: enlace o <button>, variantes y tamaños', () => {
  assert.match(s(P.boton({ href: '/x', texto: 'Ir' })), /<a href="\/x" class="boton boton--relleno boton--normal">Ir<\/a>/);
  assert.match(s(P.boton({ texto: 'Enviar', tipo: 'submit', variante: 'linea', tamano: 'pequeno' })), /<button type="submit" class="boton boton--linea boton--pequeno">/);
  sinMalo(s(P.boton({ href: '#', texto: MALO })));
});

test('barraGlobal: enlaces hechos, idioma con popover y ☰ con diálogo modal', () => {
  const h = s(P.barraGlobal({
    marca: enl('IntegrationNode', '/'), productos: [{ ...enl('Gmail', '/gmail-odoo/'), actual: true }, enl(MALO)],
    servicios: enl('Servicios', '/services/?src=gmail'),
    idioma: { texto: 'ES', etiqueta: 'Idioma: Español', nombre: 'Español', opciones: [{ idioma: 'es', texto: 'Español', href: '/es/', actual: true }, { idioma: 'de', texto: 'Deutsch', href: '/de/' }] },
    menu: { abrir: 'Abrir el menú', cerrar: 'Cerrar el menú', volver: 'Volver al menú', etiqueta: 'Menú' },
  }));
  sinMalo(h);
  assert.match(h, /aria-current="page">Gmail/);
  assert.match(h, /href="\/services\/\?src=gmail"/);
  assert.match(h, /popovertarget="ui-idiomas" aria-label="Idioma: Español"/);
  assert.match(h, /commandfor="ui-menu" command="show-modal"[^>]*aria-label="Abrir el menú"/);
  assert.match(h, /<dialog id="ui-menu" class="menu-global" aria-label="Menú">/);
  assert.match(h, /hreflang="de" lang="de"/);
  // ☰: dos capas en el mismo diálogo; «Idioma» lleva a la segunda y «‹» vuelve (interaccion.js, data-panel).
  assert.match(h, /data-panel-contenido="menu">[^]*<button type="button" data-panel="idiomas" aria-label="Idioma: Español">[^]*<span>Español<\/span>/);
  assert.match(h, /data-panel-contenido="idiomas" hidden>[^]*data-panel="menu" aria-label="Volver al menú"/);
  assert.equal((h.match(/command="close" aria-label="Cerrar el menú"/g) || []).length, 2, 'la × está en las dos capas');
  assert.match(h, /lang="es" aria-current="true">Español<svg class="i-check"/, 'el idioma actual lleva la marca');
});

test('barraProducto: en móvil, botón con texto corto; textContent (lo que lee offers-web.js) es solo el largo', () => {
  const h = s(P.barraProducto({ nombre: 'Integration mit Gmail', href: '/', secciones: [{ ...enl('Preise', '#preise'), actual: true }], accion: { texto: 'Kostenlos installieren', corto: 'Installieren', href: 'https://cws' }, etiquetaSecciones: 'Bereiche' }));
  const a = h.match(/<a [^>]*btn-primary[^>]*>.*?<\/a>/)[0];
  assert.match(a, /class="boton boton--relleno boton--pequeno boton--nowrap btn-primary boton--corto" data-corto="Installieren"/);
  assert.equal(a.replace(/<[^>]+>/g, ''), 'Kostenlos installieren');
  assert.match(h, /<div id="ui-secciones" class="menu-secciones" popover><ul><li><a href="#preise" aria-current="page">Preise/);
});

test('barraProducto: contrato de offers-web.js (.nav-links .btn-primary) y ⌄ solo en la normal', () => {
  const h = s(P.barraProducto({ nombre: 'Integración con Gmail', href: '/', secciones: [enl('Precios', '#precios')], accion: enl('Instalar gratis', 'https://cws'), etiquetaSecciones: 'Secciones' }));
  assert.match(h, /class="nav-producto__in nav-links"/);
  assert.match(h, /class="boton boton--relleno boton--pequeno boton--nowrap btn-primary">Instalar gratis</);
  assert.match(h, /popovertarget="ui-secciones"/);
  const f = s(P.barraFlotante({ nombre: 'Gmail', href: '/', secundario: enl('Precios'), accion: enl('Instalar') }));
  assert.match(f, /mv-barra/);
  assert.doesNotMatch(f, /popovertarget/);
});

test('hero: el botón principal marca el umbral de la barra flotante', () => {
  const h = s(P.hero({ titulo: MALO, subtitulo: 'Sub', accion: enl('Instalar'), lineas: [['a', 'b']], insignia: enl('Destacada') }));
  sinMalo(h);
  assert.match(h, /<h1 class="hero__titulo">/);
  assert.match(h, /data-umbral-barra/);
  assert.match(h, /<span class="seg">a<span class="punto">&nbsp;·<\/span><\/span>/);
});

test('tarjetas, pasos, bloque negro, preguntas, cierre y pie', () => {
  const img = P.raw('<img alt="">');
  const t = s(P.tarjetas({ id: 'funciones', titulo: 'Funciones', ancha: { titulo: MALO, texto: 'x', imagen: img }, medias: [{ titulo: 'Tareas', texto: 'y', imagen: img, sangra: true }] }));
  sinMalo(t); assert.match(t, /tile__img--sangra/);
  const p = s(P.pasos({ titulo: 'Pasos', pasos: [['Instala', 'x'], ['Conecta', 'y']], accion: enl('Instalar'), imagen: img }));
  assert.match(p, /<ol class="pasos__lista">/); assert.match(p, /aria-hidden="true">2</);
  assert.match(s(P.bloqueNegro({ titulo: 'Datos', texto: 'x', enlace: enl('Privacidad') })), /enlace--sobre-negro/);
  const q = s(P.preguntas({ titulo: 'FAQ', items: [[MALO, 'r']] }));
  sinMalo(q); assert.match(q, /<details class="faq__item"><summary><h3 class="faq__q">/);
  assert.match(s(P.cierre({ titulo: 'Cierre', accion: enl('Instalar'), linea: ['a'] })), /cierre__acciones/);
  const pie = s(P.pie({ marca: 'IntegrationNode', legal: 'x', copia: '©', columnas: [{ titulo: 'Productos', enlaces: [enl('Outlook', '/outlook-odoo/?src=home')] }] }));
  assert.match(pie, /href="\/outlook-odoo\/\?src=home"/);
});

test('las piezas no llevan texto propio: todo lo visible viene de las entradas', () => {
  const visible = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;|&#\d+;/g, ' ').replace(/[\s·›×—]+/g, ' ').trim();
  const h = s(P.precios(muestraPrecios('precios')));
  const entradas = JSON.stringify(muestraPrecios('precios'));
  for (const palabra of visible(h).split(' ').filter(Boolean)) {
    assert.ok(entradas.includes(palabra) || /^\$?[\d,.]+$/.test(palabra), `«${palabra}» no viene de las entradas`);
  }
});

test('paginaEncuesta y pieMinimo (1.2.0): título, aviso de recargar y pie sin columnas', async () => {
  const { paginaEncuesta, pieMinimo, raw } = await import('../src/piezas/index.js');
  const h = String(paginaEncuesta({ titulo: 'Lamentamos que te vayas', aviso: 'Recarga Gmail.', formulario: raw('<div class="formulario"></div>') }));
  assert.match(h, /^<main class="pagina-encuesta">/);
  assert.match(h, /<h1 class="pagina-encuesta__titulo">Lamentamos que te vayas<\/h1>/);
  assert.match(h, /<p class="pagina-encuesta__aviso"><svg class="i-recargar"[^>]*aria-hidden="true"[\s\S]*?<span>Recarga Gmail\.<\/span><\/p>/);
  assert.doesNotMatch(String(paginaEncuesta({ titulo: 'T', formulario: raw('') })), /pagina-encuesta__aviso/);
  const p = String(pieMinimo({ marca: 'IntegrationNode', legal: 'No afiliado', enlaces: [{ texto: 'Privacidad', href: '/p' }], copia: '© 2026' }));
  assert.match(p, /<footer class="pie pie--minimo">/);
  assert.match(p, /<div class="pie__linea"><a href="\/p">Privacidad<\/a><span>© 2026<\/span><\/div>/);
  assert.doesNotMatch(p, /pie__col/);
});

test('1.3.0 (hub): barra global sin idioma, barra de producto sin secciones, pie de dos líneas y columnas sin título', () => {
  const g = s(P.barraGlobal({
    marca: enl('IntegrationNode', '/'), productos: [enl('Gmail', '/gmail-odoo/')], servicios: enl('Services', '/services/'),
    menu: { abrir: 'Open menu', cerrar: 'Close menu', volver: 'Back', etiqueta: 'Menu' },
  }));
  assert.doesNotMatch(g, /ui-idiomas|nav-global__idioma|data-panel="|data-panel-contenido="idiomas"/, 'sin idioma: ni selector, ni desplegable, ni capa del ☰');
  assert.match(g, /<dialog id="ui-menu"[^]*href="\/services\/"[^]*<\/dialog>/, 'el ☰ sigue con sus enlaces');
  assert.equal((g.match(/command="close"/g) || []).length, 1, 'una sola capa, una sola ×');

  const b = s(P.barraProducto({ nombre: 'Outlook', href: '/outlook-odoo/', accion: enl('Join the waitlist', '#waitlist') }));
  assert.doesNotMatch(b, /popover|nav-producto__enlace|nav-producto__secciones/, 'sin secciones: ni enlaces, ni ⌄, ni panel');
  assert.match(b, /btn-primary">Join the waitlist</);
  assert.equal(s(P.barraProducto({ nombre: 'Outlook', href: '/', secciones: [], accion: enl('Join') })).includes('popover'), false);

  const pie = s(P.pie({ marca: 'IntegrationNode', legal: ['Built by OdooIntegrations Team', MALO], copia: '©', columnas: [] }));
  sinMalo(pie);
  assert.match(pie, /<div class="pie__marca pie__marca--lineas"><div class="pie__nombre">IntegrationNode<\/div><p>Built by OdooIntegrations Team<\/p><p>&lt;img/);
  assert.match(s(P.pie({ marca: 'M', legal: 'Una', copia: '©', columnas: [] })), /<div class="pie__marca"><div class="pie__nombre">M<\/div><p>Una<\/p><\/div>/, 'con texto, como antes');

  const sin = s(P.columnas({ items: [['Connect with just your Odoo URL', MALO], ['B', 'b']], parrafo: 'Looking for an Odoo Outlook integration?' }));
  sinMalo(sin);
  assert.doesNotMatch(sin, /titulo-seccion|<h3/);
  assert.match(sin, /<div class="columnas columnas--sin-titulo mv-b"><div class="columnas__col"><h2>Connect with just your Odoo URL<\/h2>/, 'sin título, las columnas llevan h2');
  assert.match(sin, /<p class="columnas__parrafo mv-t">Looking for an Odoo Outlook integration\?<\/p>/);
  const con = s(P.columnas({ titulo: 'Lo que ganas', items: [['A', 'a']] }));
  assert.match(con, /<h2 class="titulo-seccion titulo-seccion--izq mv-t">Lo que ganas<\/h2>[^]*<div class="columnas mv-b"><div class="columnas__col"><h3>A<\/h3>/, 'con título, como antes');
  assert.doesNotMatch(con, /columnas__parrafo/);
});

test('servicioDestacado (1.3.0, Servicios del hub): tarjeta con el problema y el botón, lo que incluye y las ofertas menores', () => {
  const h = s(P.servicioDestacado({
    id: 'health-check', titulo: 'Shopify–Odoo Health Check', texto: MALO, accion: enl('Solicitar la revisión', '#contact'),
    incluye: [['Auditoría de sincronización', 'Dónde y por qué.'], ['Recibes', 'Un informe.']],
    otros: [{ titulo: 'Segunda opinión', texto: 'Una revisión.', enlace: enl('Escríbenos', '#contact') }, { titulo: '¿Trabajas desde Gmail?', texto: 'También.', enlace: enl('Pregúntanos', '#contact') }],
  }));
  sinMalo(h);
  assert.match(h, /<section class="seccion" id="health-check">/);
  assert.match(h, /<div class="servicio__problema"><h2 class="titulo-seccion titulo-seccion--izq">Shopify–Odoo Health Check<\/h2>/);
  assert.match(h, /<div class="servicio__accion"><a href="#contact" class="boton boton--relleno boton--normal">Solicitar la revisión<\/a><\/div>/);
  assert.equal((h.match(/<div class="servicio__fila"><h3>/g) || []).length, 2);
  assert.match(h, /<div class="servicio__otros mv-b">[^]*<h3>Segunda opinión<\/h3>[^]*<a href="#contact" class="enlace">Escríbenos/);
  assert.doesNotMatch(s(P.servicioDestacado({ titulo: 'T', texto: 't', accion: enl('A'), incluye: [] })), /servicio__otros|id=/, 'sin ofertas menores ni id, no salen');
});
