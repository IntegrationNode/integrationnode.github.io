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
    idioma: { texto: 'ES', etiqueta: 'Español', opciones: [{ idioma: 'es', texto: 'Español', href: '/es/', actual: true }, { idioma: 'de', texto: 'Deutsch', href: '/de/' }] },
    menu: { abrir: 'Abrir el menú', cerrar: 'Cerrar el menú' },
  }));
  sinMalo(h);
  assert.match(h, /aria-current="page">Gmail/);
  assert.match(h, /href="\/services\/\?src=gmail"/);
  assert.match(h, /popovertarget="ui-idiomas"/);
  assert.match(h, /commandfor="ui-menu" command="show-modal"[^>]*aria-label="Abrir el menú"/);
  assert.match(h, /<dialog id="ui-menu"/);
  assert.match(h, /hreflang="de" lang="de"/);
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
