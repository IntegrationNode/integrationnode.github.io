// Piezas de la 1.3.0 para la web de Shopify (spec 037, T020-T024): el escenario del hero B con su tapa, las tarjetas con
// columnas de texto, los pasos en tres columnas, la tabla de tramos de periodo fijo y la región que anuncia el periodo,
// y el movimiento del escenario. HTML real: lo que ve quien lo usa, lo que lee el lector de pantalla y que nada se
// escriba en la pieza.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { UI, importar } from './ayuda/sitio.js';
import { MALO, enl } from './ayuda/muestras.js';

const P = await importar('src/piezas/index.js');
const { crearImagenes } = await importar('src/imagen.js');
const { piezaUsada } = await importar('src/build.js');
const s = (x) => String(x);
const ESCAPADO = '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;';
const sinMalo = (h) => { assert.ok(!h.includes(MALO), 'hay HTML sin escapar'); assert.ok(h.includes(ESCAPADO), 'no aparece el texto escapado'); };
const css = (f) => readFileSync(join(UI, 'css', 'piezas', f), 'utf8');
const clasesDe = (h) => new Set([...h.matchAll(/\bclass="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean));
/** Palabras visibles (fuera de etiquetas y atributos) que no vienen de las entradas. */
const ajenas = (h, entradas) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;|&#\d+;/g, ' ').replace(/[\s·›×—]+/g, ' ').trim()
  .split(' ').filter((p) => p && !entradas.includes(p) && !/^\$?[\d,.]+$/.test(p));

const { imagen } = await crearImagenes({ origen: join(UI, 'galeria', 'imagenes'), salida: '/nunca', cache: '/nunca', base: '/', avisar: () => {} });
const escenario = () => P.escenarioShopify({ imagen, pedido: { src: 'sh-pedido.png', alt: `Pedido ${MALO}` }, panel: { src: 'sh-panel.png', alt: 'El panel Odoo ⇄ Shopify' } });

test('escenarioShopify: el pedido a 650 px solo en escritorio y el panel a tamaño real, 320 px en móvil, con la tapa', () => {
  const h = s(escenario());
  sinMalo(h);
  const [pedido, panel] = h.split('escenario-shopify__marco');
  assert.match(pedido, /<source media="\(max-width: 760px\)" srcset="data:image\/gif/, 'en móvil el pedido no se descarga');
  assert.match(pedido, /class="escenario-shopify__img"[^>]*width="650"[^>]*alt="Pedido &lt;img/);
  assert.match(panel, /^ mv-panel-movil"><div class="escenario-shopify__panel mv-panel">/, 'el marco sube en móvil y el panel llega de lado en escritorio');
  assert.match(panel, /sizes="\(max-width: 760px\) 320px, 460px" width="460" height="625" alt="El panel Odoo ⇄ Shopify"/, '460 × 625: la proporción de la captura (920 × 1250)');
  assert.match(panel, /<div class="escenario-shopify__cubre mv-cubre" aria-hidden="true"><\/div>/);
  const conHero = s(P.hero({ titulo: 'T', subtitulo: 'S', accion: enl('Obtener'), escenario: escenario(), claseEscenario: 'escenario--shopify' }));
  assert.match(conHero, /<div class="escenario mv-escenario escenario--shopify"><div class="escenario-shopify">/);
});

test('escenario de Shopify (CSS): la tapa medida sobre la captura construida y el movimiento ligado a --escenario', () => {
  const c = css('escenario-shopify.css');
  assert.match(c, /\.escenario-shopify__cubre \{ display: none;[^}]*left: 79\.6%; width: 18\.5%; top: 20\.8%; height: 63\.8%;/, 'la geometría de render.cjs (18-dic), y sin pintar por defecto');
  assert.match(c, /--movimiento-panel-desde: 560px/);
  assert.match(c, /@keyframes mv-panel-desde \{ from \{ translate: var\(--movimiento-panel-desde, 240px\) 0; \} \}/);
  const disparadores = c.slice(c.indexOf('@supports'), c.indexOf('/* 2)'));
  assert.match(disparadores, /prefers-reduced-motion: no-preference\) \{[^]*\.mv-cubre \{ display: block; animation: mv-cubre var\(--movimiento-duracion-800\) var\(--movimiento-curva-suave\) calc\(2 \* var\(--movimiento-duracion-500\)\) both; animation-trigger: --escenario play-once; \}/, '0,8 s con 1 s de retraso');
  assert.doesNotMatch(c, /prefers-reduced-motion: reduce/, 'con «reducir movimiento» la tapa no se pinta: la columna se ve quieta');
});

test('el escenario de Shopify no entra en la hoja de un sitio que no lo usa (piezasCss «usadas»)', () => {
  const c = css('escenario-shopify.css');
  const gmail = s(P.hero({ titulo: 'T', subtitulo: 'S', accion: enl('Instalar'), escenario: P.raw('<div class="escenario__ventana mv-panel-movil"><div class="escenario__panel mv-panel"></div></div>') }));
  assert.equal(piezaUsada(c, new Set([...clasesDe(gmail), 'mv-io', 'mv-dentro', 'hero__titulo'])), false, 'un hero sin el escenario de Shopify (el del hub, el de Gmail) no la arrastra');
  const shopify = s(P.hero({ titulo: 'T', subtitulo: 'S', escenario: escenario(), claseEscenario: 'escenario--shopify' }));
  assert.equal(piezaUsada(c, clasesDe(shopify)), true);
});

test('tarjetas con columnas: dos columnas de texto en la misma sección; sin ellas, como antes', () => {
  const img = P.raw('<img alt="">');
  const base = { id: 'funciones', titulo: 'Funciones', ancha: { titulo: 'Veredicto', texto: 'x', imagen: img }, medias: [{ titulo: 'Desglose', texto: 'y', imagen: img }] };
  const h = s(P.tarjetas({ ...base, columnas: [[MALO, 'Los reembolsos'], ['Cero configuración', 'Sin claves']] }));
  sinMalo(h);
  assert.match(h, /<\/div>\n<div class="tiles__columnas mv-b"><div class="tiles__col"><h3>&lt;img[^]*<\/h3><p>Los reembolsos<\/p><\/div><div class="tiles__col"><h3>Cero configuración<\/h3><p>Sin claves<\/p><\/div><\/div>\n<\/section>$/);
  assert.equal((h.match(/<section/g) || []).length, 1, 'en la misma sección');
  for (const sin of [base, { ...base, columnas: [] }]) {
    const a = s(P.tarjetas(sin));
    assert.doesNotMatch(a, /tiles__col/);
    assert.match(a, /<\/div><\/div>\n<\/div>\n<\/section>$/, 'el final de siempre');
  }
});

test('pasos en tres columnas: lista ordenada numerada, sin captura, y el botón con su nota; la forma de siempre sigue igual', () => {
  const lista = [['Instala', 'Con un clic'], ['Abre un pedido', MALO], ['Interpreta el veredicto', 'El panel']];
  const h = s(P.pasos({ variante: 'columnas', id: 'pasos', titulo: 'Cómo funciona', subtitulo: 'Listo en un minuto', pasos: lista, accion: enl('Iniciar prueba gratuita'), notaAccion: 'Usa tu sesión de Odoo.' }));
  sinMalo(h);
  assert.match(h, /<section class="seccion seccion--gris" id="pasos"><div class="contenedor">\n<h2 class="titulo-seccion titulo-seccion--izq mv-t">Cómo funciona<\/h2>\n<p class="pasos__sub mv-t mv-d1">Listo en un minuto<\/p>/);
  assert.match(h, /<ol class="pasos-columnas"><li class="mv-t"><span class="pasos__num" aria-hidden="true">1<\/span><div><h3>Instala<\/h3><p>Con un clic<\/p><\/div><\/li><li class="mv-t mv-d1">/);
  assert.match(h, /<li class="mv-t mv-d2"><span class="pasos__num" aria-hidden="true">3<\/span>/);
  assert.match(h, /<div class="pasos-columnas__pie mv-t mv-d3"><a href="#" class="boton boton--relleno boton--normal">Iniciar prueba gratuita<\/a><p>Usa tu sesión de Odoo.<\/p><\/div>/);
  assert.doesNotMatch(h, /<img|<picture|pasos__img|pasos__lista/);
  assert.doesNotMatch(s(P.pasos({ variante: 'columnas', titulo: 'T', pasos: lista })), /pasos-columnas__pie|pasos__sub/, 'sin botón ni nota no hay pie');
  const antes = s(P.pasos({ titulo: 'Pasos', pasos: lista, accion: enl('Instalar'), imagen: P.raw('<img alt="">') }));
  assert.match(antes, /<ol class="pasos__lista">/);
  assert.match(antes, /<div class="pasos__img"><img alt=""><\/div>/);
});

const PLANES = [
  { nombre: 'Starter', descripcion: 'Una tienda', alcance: '1 instancia + 1 tienda', mensual: { importe: '$19', per: '/mes' }, anual: { importe: '$190', per: '/año', ancla: '$228', anterior: 'Precio anterior' }, extraAnual: '2 meses gratis' },
  { nombre: 'Growth', insignia: 'Más popular', descripcion: MALO, alcance: 'Tiendas ilimitadas', destacado: true, mensual: { importe: '$39', per: '/mes' }, anual: { importe: '$390', per: '/año', ancla: '$468', anterior: 'Precio anterior' }, extraAnual: '2 meses gratis' },
];
const portada = (extra = {}) => ({
  id: 'precios', titulo: 'Precios sencillos', subtitulo: 'Empieza gratis.', periodo: 'mensual', etiqueta: 'Planes según el alcance', etiquetaNombre: 'Plan',
  columnas: ['', 'Alcance', 'Mensual'], tramos: PLANES, accion: enl('Iniciar prueba gratuita'), notaTarjeta: 'Todos los planes cubren a todo tu equipo.',
  frase: P.html`¿Tienes dudas? <a href="pricing.html">Ver precios</a> o <a href="#contacto">contáctanos</a>`, ...extra,
});

test('tablaTramos de periodo fijo: nombre, alcance y un solo importe, sin selector, con la acción dentro de la tarjeta', () => {
  const h = s(P.tablaTramos(portada()));
  sinMalo(h);
  assert.match(h, /<section class="seccion seccion--gris tramos tramos--periodo tramos--fijo" id="precios">/);
  assert.doesNotMatch(h, /<fieldset|type="radio"|relevo|role="status"|tramos__ancla/, 'sin selector ni importes del otro periodo');
  assert.match(h, /<h2 class="titulo-seccion titulo-seccion--centro">Precios sencillos<\/h2><p class="tramos__subtitulo">Empieza gratis.<\/p>/);
  assert.match(h, /<div role="table" aria-label="Planes según el alcance">\n<div class="tramos__fila tramos__fila--cabeza" role="row"><span role="columnheader"><span class="sr-only">Plan<\/span><\/span><span role="columnheader">Alcance<\/span><span role="columnheader">Mensual<\/span><\/div>/);
  assert.match(h, /<div class="tramos__nombre" role="rowheader"><h3 class="tramos__h3">Growth<span class="tramos__insignia">Más popular<\/span><\/h3><p class="tramos__descripcion">&lt;img/);
  assert.match(h, /<p class="tramos__alcance" role="cell">1 instancia \+ 1 tienda<\/p>\n<div class="tramos__precio" role="cell"><div class="cifra-fila"><span class="tramos__importe"><b class="tramos__cifra tramos__cifra--grande">\$19<span class="tramos__unidad"> \/mes<\/span><\/b><\/span><\/div><\/div>/);
  assert.equal((h.match(/role="row"/g) || []).length, 3);
  assert.match(h, /<div class="tramos__pie"><a href="#" class="boton boton--relleno boton--normal boton--nowrap">Iniciar prueba gratuita<\/a><\/div>\n<\/div>\n<p class="tramos__nota-tarjeta">Todos los planes cubren a todo tu equipo.<\/p>/, 'botón dentro de la tarjeta y la nota debajo');
  assert.match(h, /<p class="tramos__frase mv-t mv-d2">¿Tienes dudas\? <a href="pricing.html">Ver precios<\/a> o <a href="#contacto">contáctanos<\/a><\/p>\n<\/div><\/section>$/);
  assert.match(s(P.tablaTramos(portada({ frase: MALO }))), /<p class="tramos__frase mv-t mv-d2">&lt;img/, 'una frase de texto se escapa');
  const anual = s(P.tablaTramos(portada({ periodo: 'anual', columnas: ['', 'Alcance', 'Anual'] })));
  assert.match(anual, /<s class="price-anchor tramos__ancla"><span class="sr-only">Precio anterior<\/span>\$228<\/s>[^]*\$190[^]*<p class="tramos__extra">2 meses gratis<\/p>/);
  assert.doesNotMatch(anual, /\$19<span/);
});

test('tablaTramos: un periodo que no es mensual ni anual, o con selector, no cambia la forma de siempre', () => {
  const doble = s(P.tablaTramos({ ...portada({ periodo: 'trimestral' }), columnas: ['Plan', 'Mensual', 'Anual'] }));
  assert.match(doble, /tramos tramos--doble" id="precios"/);
  assert.match(doble, /<span class="tramos__celda" role="cell">/);
  const con = s(P.tablaTramos({ ...portada(), selector: { leyenda: 'Periodo', mensual: 'Mensual', anual: 'Anual' } }));
  assert.match(con, /tramos tramos--periodo" id="precios"/, 'el selector manda: sin tramos--fijo');
  assert.match(con, /<div class="relevo"><div class="relevo__mensual">/);
});

test('tablaTramos con selector: la región de estado dice el periodo elegido; sin `anuncio`, no hay región', () => {
  const selector = { leyenda: 'Periodo de facturación', mensual: 'Mensual', anual: 'Anual · 2 meses gratis' };
  const base = { ...portada(), periodo: undefined, columnas: ['', 'Alcance', { mensual: 'Mensual', anual: 'Anual' }] };
  const h = s(P.tablaTramos({ ...base, selector: { ...selector, anuncio: { mensual: 'Precios mensuales', anual: MALO } } }));
  sinMalo(h);
  assert.match(h, /<\/fieldset><p class="sr-only tramos__anuncio" role="status" aria-live="polite"><span class="tramos__anuncio-mensual">Precios mensuales<\/span><span class="tramos__anuncio-anual">&lt;img[^<]*<\/span><\/p><\/div>/);
  assert.doesNotMatch(s(P.tablaTramos({ ...base, selector })), /role="status"|tramos__anuncio/);
  const c = css('tramos.css');
  assert.match(c, /\.tramos__anuncio-anual \{ display: none; \}/);
  assert.match(c, /\.tramos:has\(input\[value="anual"\]:checked\) \.tramos__anuncio-anual \{ display: inline; \}/);
  assert.match(c, /\.tramos:has\(input\[value="anual"\]:checked\) \.tramos__anuncio-mensual \{ display: none; \}/);
});

test('las piezas nuevas no llevan texto propio: todo lo visible viene de las entradas', () => {
  const entradas = { pasos: { variante: 'columnas', titulo: 'Cómo', subtitulo: 'Listo', pasos: [['Instala', 'Uno']], accion: enl('Probar'), notaAccion: 'Nota' }, tarjetas: { titulo: 'Funciones', medias: [], columnas: [['Cero', 'Sin claves']] }, tramos: portada({ frase: 'Frase' }) };
  assert.deepEqual(ajenas(s(P.pasos(entradas.pasos)), JSON.stringify(entradas.pasos)), []);
  assert.deepEqual(ajenas(s(P.tarjetas(entradas.tarjetas)), JSON.stringify(entradas.tarjetas)), []);
  assert.deepEqual(ajenas(s(P.tablaTramos(entradas.tramos)), JSON.stringify(entradas.tramos)), []);
  assert.deepEqual(ajenas(s(escenario()), ''), [], 'el escenario solo lleva imágenes');
});
