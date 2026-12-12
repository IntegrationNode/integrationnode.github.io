// Piezas del resto de páginas (T034–T039): se genera el HTML real y se comprueba lo que ve quien lo usa y lo que
// leen los scripts: texto escapado, controles reales, aria-* y el marcado de contrato (contracts/piezas.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importar } from './ayuda/sitio.js';
import { MALO, enl, muestraPrecios } from './ayuda/muestras.js';

const { raw } = await importar('src/html.js');
const { tablaPrecios } = await importar('src/piezas/tablaPrecios.js');
const { franjaTeam } = await importar('src/piezas/franjaTeam.js');
const { precios } = await importar('src/piezas/precios.js');
const { tablaComparativa } = await importar('src/piezas/tablaComparativa.js');
const { tablaTramos } = await importar('src/piezas/tablaTramos.js');
const { lecturaIndice } = await importar('src/piezas/lecturaIndice.js');
const { lecturaArticulo, capturasAmpliables } = await importar('src/piezas/lecturaArticulo.js');
const { lecturaGuia } = await importar('src/piezas/lecturaGuia.js');
const { productosHub } = await importar('src/piezas/productoHub.js');
const { formulario, paginaGracias } = await importar('src/piezas/formulario.js');

const ESCAPADO = '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;';
const sinMalo = (h) => { assert.ok(!h.includes(MALO), 'hay HTML sin escapar'); assert.ok(h.includes(ESCAPADO), 'no aparece el texto escapado'); };
/** Etiqueta de apertura del primer elemento que casa con `re` (para mirar sus atributos). */
const etiqueta = (h, re) => { const m = h.match(re); assert.ok(m, `no está ${re}`); return m[0]; };

test('tablaPrecios: tabla real con cabeceras, «incluido» con nombre y el precio de Plus para regional-pricing.js', () => {
  const h = String(tablaPrecios({
    id: 'full-comparison', titulo: 'Comparación', etiquetaFuncion: 'Función', etiquetas: { si: 'Incluido', no: 'No incluido' },
    columnas: [{ nombre: 'Gratis', precio: { importe: '$0' } }, { nombre: 'Plus', precio: { importe: '$19', per: '/mes', plan: 'plus', clave: 'monthly' }, destacado: true }],
    grupos: [{ titulo: `Grupo ${MALO}`, filas: [{ texto: 'Registros', valores: ['5', 'Todos'] }, { texto: MALO, valores: [false, true] }] }],
    nota: { texto: 'Team en una nota.', enlace: enl('Ver el plan de equipo', 'team.html') },
  }));
  sinMalo(h);
  assert.match(h, /<table class="tabla-precios" aria-labelledby="[^"]+">/);
  assert.equal((h.match(/<th scope="col"/g) || []).length, 3);
  assert.match(h, /<th scope="rowgroup" colspan="3"/);
  assert.match(h, /<th scope="row">/);
  assert.match(h, /role="img" aria-label="Incluido"/);
  assert.match(h, /role="img" aria-label="No incluido"/);
  assert.match(h, /\$<span data-plan="plus" data-price="monthly" data-price-format="text">19<\/span> \/mes/);
  assert.match(h, /tabla-precios__texto--fuerte">Todos/, 'el texto de la columna destacada va en negrita');
  assert.match(h, /href="team.html"/);
});

test('franjaTeam con anual: dos vistas con su tachado y la insignia del país del mensual (1.2.0)', () => {
  const h = String(franjaTeam({
    nombre: 'Team', texto: 't', precio: { importe: '$19', per: '/asiento/mes', anterior: 'Precio anterior' }, accion: enl('Ver el plan', 'team.html'),
    anual: { importe: '$182,40', lista: '$182,40', per: '/año', nota: 'Anual, por asiento.' }, ahorro: 'Ahorra {pct}%',
  }));
  assert.match(h, /<div class="relevo"><div class="relevo__mensual">/);
  assert.match(h, /relevo__anual[\s\S]*data-anchor="t1a">182,40<[\s\S]*data-price="t1a" data-price-format="large">182,40</);
  assert.equal((h.match(/data-save="monthly" hidden>Ahorra \{pct\}%</g) || []).length, 2);
  assert.match(h, /<p class="franja-team__nota">Anual, por asiento.<\/p>/);
  assert.doesNotMatch(String(franjaTeam({ nombre: 'Team', texto: 't', precio: { importe: '$19', per: '/m', anterior: 'x' }, accion: enl('Ver') })), /relevo|save-badge/);
});

test('franjaTeam con anual.ancla: el anual se mide como Plus, con el tachado de lista visible y la insignia anual (1.2.0)', () => {
  const h = String(franjaTeam({
    nombre: 'Team', texto: 't', precio: { importe: '$19', per: '/asiento/mes', anterior: 'Precio anterior' }, accion: enl('Ver el plan', 'team.html'),
    anual: { importe: '$182,40', lista: '$228', ancla: 'annualList', ahorroFijo: 'Ahorra 20 %', per: '/año' }, ahorro: 'Ahorra {pct}%',
  }));
  const anual = h.slice(h.indexOf('relevo__anual'));
  assert.match(anual, /<s class="price-anchor"><span class="sr-only">Precio anterior<\/span><span class="anchor-currency">\$<\/span><span data-plan="team" data-anchor="annualList">228</);
  assert.match(anual, /data-price="t1a" data-price-format="large">182,40</);
  assert.match(anual, /<span class="save-badge" data-save-fallback>Ahorra 20 %<\/span><span class="save-badge" data-plan="team" data-save="annual" hidden>Ahorra \{pct\}%</);
  const mensual = h.slice(0, h.indexOf('relevo__anual'));
  assert.match(mensual, /<s class="price-anchor" hidden>/);
  assert.match(mensual, /data-save="monthly" hidden>/);
});

test('franjaTeam: importe y ancla de Team para regional-pricing.js; el botón de compra lleva [data-team-checkout]', () => {
  const h = String(franjaTeam({
    nombre: 'Team', texto: MALO, precio: { importe: '$19', per: '/asiento/mes', anterior: 'Precio anterior' }, nota: 'Desde 3 asientos.',
    accion: { texto: 'Comprar Team', href: '#', variante: 'relleno', extra: { 'data-team-checkout': true } },
  }));
  sinMalo(h);
  assert.match(h, /<span class="amount" data-plan="team" data-price="perUser" data-price-format="large">19<\/span>/);
  assert.match(h, /<s class="price-anchor" hidden><span class="sr-only">Precio anterior<\/span><span class="anchor-currency">\$<\/span><span data-plan="team" data-anchor="perUser">19<\/span>/);
  assert.match(etiqueta(h, /<a [^>]*>Comprar Team/), /data-team-checkout/);
  // Por defecto, la acción es un enlace de línea a la página de Team, sin checkout.
  const ver = String(franjaTeam({ nombre: 'Team', texto: 't', precio: { importe: '$19', per: '/m', anterior: 'x' }, accion: enl('Ver el plan', 'team.html') }));
  assert.match(ver, /boton--linea/);
  assert.ok(!ver.includes('data-team-checkout'));
});

test('precios: la franja de Team va entre las tarjetas y los enlaces', () => {
  const franja = franjaTeam({ nombre: 'Team', texto: 't', precio: { importe: '$19', per: '/m', anterior: 'x' }, accion: enl('Ver') });
  const h = String(precios({ ...muestraPrecios('precios'), franja }));
  const i = h.indexOf('franja-team'), j = h.indexOf('planes__enlaces');
  assert.ok(h.lastIndexOf('plan--plus', i) > 0 && i < j, 'la franja no está entre las tarjetas y los enlaces');
});

const grupoCmp = (titulo) => ({ titulo, filas: [{ texto: 'Conexión', valores: [{ si: true, texto: 'Solo la URL' }, 'Manual'] }, { texto: 'Búsqueda', valores: [{ si: true, etiqueta: 'Plus' }, false] }, { texto: 'Odoo.sh', valores: [true, true] }] });

test('tablaComparativa: un <tbody> por grupo, el grupo en la cabecera solo para la vista y «sí/no» con texto', () => {
  const h = String(tablaComparativa({ titulo: 'Comparación', etiquetaColumna: 'Característica', columnas: ['Nuestra', MALO], etiquetas: { si: 'Sí', no: 'No' }, grupos: [grupoCmp('Configuración'), grupoCmp('Datos')] }));
  sinMalo(h);
  assert.equal((h.match(/<tbody class="g\d">/g) || []).length, 2);
  assert.match(h, /<span class="comparativa__g g1" aria-hidden="true">Configuración<\/span>/);
  assert.match(h, /<th colspan="3" scope="colgroup">Datos<\/th>/);
  assert.match(h, /<span class="sr-only">Sí<\/span>/);
  assert.match(h, /<span class="sr-only">No<\/span>/);
  assert.match(h, /comparativa__etiqueta">Plus</);
  assert.match(h, /Solo la URL/);
  assert.throws(() => tablaComparativa({ titulo: 't', etiquetaColumna: 'c', columnas: ['a', 'b'], etiquetas: { si: 's', no: 'n' }, grupos: Array.from({ length: 9 }, (_, i) => grupoCmp(`G${i}`)) }), /Como mucho 8 grupos/);
});

const tramoTeam = (n, m, a) => ({ nombre: `${n} asientos`, mensual: { importe: m, per: '/mes', plan: 'team', clave: 't1m', anterior: 'Precio anterior' }, anual: { importe: a, per: '/año', plan: 'team', clave: 't1a', anterior: 'Precio anterior' } });

test('tablaTramos sin selector: los dos importes por fila con el marcado de Team; la tabla solo contiene filas', () => {
  const h = String(tablaTramos({
    id: 'team-pricing', titulo: 'Pagas por asiento', subtitulo: MALO, etiqueta: 'Precio por asiento', columnas: ['Tamaño', 'Mensual', 'Anual'],
    tramos: [tramoTeam('3 – 4', '$19', '$182,40')], lineas: ['Impuestos no incluidos'],
    accion: { texto: 'Prueba gratis 14 días', href: '#', extra: { 'data-team-checkout': true } },
  }));
  sinMalo(h);
  assert.match(h, /\$<span data-plan="team" data-price="t1m">19<\/span>/);
  assert.match(h, /\$<span data-plan="team" data-price="t1a">182,40<\/span>/);
  assert.match(h, /<s class="price-anchor tramos__ancla" hidden>.*?data-anchor="t1m">19<\/span>/);
  assert.match(etiqueta(h, /<a [^>]*>Prueba gratis/), /data-team-checkout/);
  // Dentro de role="table" solo hay filas (aria-required-children).
  const tabla = h.slice(h.indexOf('role="table"'), h.indexOf('<p class="lineas'));
  assert.ok(h.indexOf('<p class="lineas') > h.lastIndexOf('role="row"'), 'las líneas van fuera de la tabla');
  assert.match(tabla, /^role="table"[^>]*>\s*(<div class="tramos__fila[^"]*" role="row">[\s\S]*?)+<\/div>\s*$/);
  assert.equal((tabla.match(/role="row"/g) || []).length, 2);
  assert.match(h, /role="columnheader">Tamaño/);
  assert.match(h, /role="rowheader"/);
});

test('tablaTramos con selector: radios reales con su etiqueta, importe mensual y anual por fila y el ancla del anual', () => {
  const fila = { nombre: 'Growth', insignia: 'Más popular', descripcion: 'Varias tiendas', alcance: MALO, destacado: true,
    mensual: { importe: '$39', per: '/mes' }, anual: { importe: '$390', per: '/año', ancla: '$468', anterior: 'Precio anterior' }, extraAnual: '2 meses gratis' };
  const h = String(tablaTramos({ id: 'planes', nivel: 1, titulo: 'Precios', selector: { leyenda: 'Periodo', mensual: 'Mensual', anual: 'Anual', inicial: 'anual' },
    etiqueta: 'Planes', etiquetaNombre: 'Plan', columnas: ['', 'Alcance', { mensual: 'Mensual', anual: 'Anual' }], tramos: [fila], accion: enl('Iniciar prueba') }));
  sinMalo(h);
  assert.match(h, /<legend class="sr-only">Periodo<\/legend>/);
  assert.match(h, /<input type="radio" name="planes-periodo" id="planes-m" value="mensual"><label for="planes-m">Mensual<\/label>/);
  assert.match(h, /<input type="radio" name="planes-periodo" id="planes-a" value="anual" checked><label for="planes-a">Anual<\/label>/);
  assert.match(h, /relevo__mensual"><div class="cifra-fila"><span class="tramos__importe"><b class="tramos__cifra tramos__cifra--grande">\$39/);
  assert.match(h, /relevo__anual"><div class="cifra-fila"><span class="tramos__importe"><s class="price-anchor tramos__ancla"><span class="sr-only">Precio anterior<\/span>\$468<\/s><b[^>]*>\$390/);
  assert.match(h, /<h1 class="tramos__titular">Precios<\/h1>/);
  assert.match(h, /<h2 class="tramos__h3">Growth<span class="tramos__insignia">Más popular<\/span><\/h2>/, 'bajo un h1, los planes son h2');
  assert.match(h, /<span class="sr-only">Plan<\/span>/);
});

test('lecturaIndice: destacado con su imagen y artículos con enlace; texto escapado', () => {
  const h = String(lecturaIndice({ titulo: 'Blog', subtitulo: 's', leer: 'Leer artículo',
    destacado: { titulo: MALO, href: 'a.html', fecha: 'Junio', entradilla: 'e', imagen: raw('<img src="x.png" alt="lista">') },
    articulos: [{ titulo: 'API', href: 'api.html', fecha: 'Marzo', entradilla: 'e' }], salida: { titulo: 'Prueba', accion: enl('Obtener') } }));
  sinMalo(h);
  assert.match(h, /<h1 class="lectura__h1">Blog<\/h1>/);
  assert.match(h, /<img src="x.png" alt="lista">/);
  assert.match(h, /<a href="api.html">API<\/a>/);
  assert.equal((h.match(/Leer artículo/g) || []).length, 2);
  assert.ok(h.indexOf('salida-lectura') < h.indexOf('</main>'), 'la salida queda dentro de <main>');
});

test('lecturaArticulo: el fragmento entra tal cual y cada captura de una figura es un botón para el visor', () => {
  const fragmento = '<p>Hola <b>Odoo</b></p><figure class="ancha"><img src="a.png" alt="Menú"><figcaption>Menú</figcaption></figure><figure><picture><source srcset="b.avif"><img src="b.png" alt="B"></picture></figure><p><img src="c.png" alt="suelta"></p>';
  const h = String(lecturaArticulo({ volver: enl('Volver al Blog', 'blog.html'), titulo: MALO, fecha: '21 de marzo de 2026', firma: 'Equipo', contenido: raw(fragmento), visor: { etiqueta: 'Captura ampliada' } }));
  sinMalo(h);
  assert.match(h, /<p>Hola <b>Odoo<\/b><\/p>/);
  assert.match(h, /<figure class="ancha"><button type="button" class="captura-ampliable" data-visor><img src="a.png" alt="Menú"><\/button>/);
  assert.match(h, /<figure><button type="button" class="captura-ampliable" data-visor><picture>.*?<\/picture><\/button><\/figure>/);
  assert.match(h, /<p><img src="c.png" alt="suelta"><\/p>/, 'una imagen fuera de una figura no se toca');
  assert.match(h, /<dialog class="visor" data-visor-dialogo aria-label="Captura ampliada"><\/dialog>/);
  assert.match(h, /data-interaccion/);
  assert.match(h, /21 de marzo de 2026 · Equipo/);
  // Sin visor, ni botones ni diálogo, ni script.
  const sin = String(lecturaArticulo({ titulo: 't', fecha: 'f', contenido: raw(fragmento) }));
  assert.ok(!sin.includes('data-visor') && !sin.includes('data-interaccion'));
  assert.equal(String(capturasAmpliables(String(capturasAmpliables('<figure><img src="a" alt=""></figure>')))).match(/captura-ampliable/g).length, 1, 'una captura ya envuelta no se envuelve otra vez');
});

test('lecturaGuia: índice lateral para interaccion.js (marca, --fila, aria-current) y «Navegación rápida» en <details>', () => {
  const entradas = [enl('Instalación', '#installation'), enl(MALO, '#configuration')];
  const h = String(lecturaGuia({ titulo: 'Guía', subtitulo: 's', indice: { titulo: 'Navegación rápida', entradas, actual: 0 }, contenido: raw('<h2 id="installation">Instalación</h2>') }));
  sinMalo(h);
  const nav = etiqueta(h, /<nav class="indice[^>]*>/);
  assert.match(nav, /data-indice/);
  assert.match(nav, /data-interaccion/);
  assert.match(nav, /aria-labelledby="indice-titulo"/);
  assert.match(nav, /--fila: 0/);
  assert.match(h, /<span class="indice__marca" aria-hidden="true"><\/span>/);
  assert.match(h, /<a href="#installation" aria-current="location">Instalación<\/a>/);
  assert.match(etiqueta(h, /<details[^>]*>/), /class="navegacion-rapida[^"]*" data-navegacion data-interaccion/);
  assert.match(h, /<summary>Navegación rápida/);
  assert.match(h, /<h2 id="installation">/);
  // Sin `actual`, ninguna entrada marcada: lo hace el script.
  const sin = String(lecturaGuia({ titulo: 'G', indice: { titulo: 'N', entradas }, contenido: raw('') }));
  assert.ok(!sin.includes('aria-current') && !sin.includes('--fila'));
});

test('productosHub: titular, tarjetas con acción y enlace, captura recibida y tira de Outlook', () => {
  const h = String(productosHub({
    titular: { titulo: MALO, texto: 'Marca' },
    productos: [{ titulo: 'Gmail', texto: 't', accion: enl('Instalar gratis', 'g'), enlace: enl('Más información', 'gi'), imagen: raw('<img src="p.png" alt="panel">') }],
    tira: { titulo: '¿Outlook?', texto: 't', accion: enl('Apúntate', 'o') },
  }));
  sinMalo(h);
  assert.match(h, /<h1 class="hub-titular__titulo">/);
  assert.match(h, /<a href="g" class="boton boton--relleno boton--normal boton--nowrap">Instalar gratis<\/a>/);
  assert.match(h, /<a href="gi" class="enlace acciones__enlace">Más información/);
  assert.match(h, /<img src="p.png" alt="panel">/);
  assert.match(h, /producto-hub-tira.*Apúntate/s);
});

const encuesta = (o = {}) => String(formulario({
  id: 'survey', intro: 'Unas preguntas.',
  campos: [
    { tipo: 'casillas', id: 'reasons', nombre: 'reason', etiqueta: '¿Por qué?', obligatorio: true, textoObligatoria: '(obligatoria)', error: `Elige ${MALO}`,
      opciones: [{ valor: 'bugs', texto: 'Errores' }, { valor: 'caro', texto: 'Cara' }], otro: { valor: '__other_option__', texto: 'Otro:', id: 'otro', etiqueta: 'Otro motivo', error: 'Cuéntanos', maxlength: 500 } },
    { tipo: 'area', id: 'improve', nombre: 'improve', etiqueta: '¿Qué mejorar?', obligatorio: true, error: 'Cuéntanos qué mejorar.' },
    { tipo: 'texto', id: 'version', nombre: 'version', etiqueta: 'Versión', placeholder: '17.0', oculto: true },
    { tipo: 'pildoras', id: 'usage', nombre: 'usage', etiqueta: 'Uso', opciones: [{ valor: 'dia', texto: 'Un día' }], oculto: true },
  ],
  enviar: { texto: 'Enviar', enviando: 'Enviando…' }, errorRed: 'No se pudo enviar.', gracias: 'Gracias.', ...o,
}));

test('formulario: marcado de R13 (data-*, aria-describedby y un error vacío por campo con su texto en data-error)', () => {
  const h = encuesta();
  const form = etiqueta(h, /<form[^>]*>/);
  for (const a of ['data-interaccion', 'data-formulario', 'id="survey"']) assert.ok(form.includes(a), `al <form> le falta ${a}`);
  assert.ok(!form.includes('novalidate'), 'sin JavaScript valida el navegador: novalidate lo pone interaccion.js (1.3.0)');
  assert.ok(!form.includes('data-estado'), 'sin estado, el formulario no lleva data-estado');
  const grupo = etiqueta(h, /<fieldset class="formulario__grupo" id="reasons"[^>]*>/);
  assert.match(grupo, /aria-describedby="reasons-error"/);
  assert.match(grupo, /data-obligatorio/);
  assert.ok(grupo.includes(`data-error="Elige ${ESCAPADO}"`), 'el error va escapado en data-error');
  assert.match(h, /<p class="campo__error" id="reasons-error" hidden><\/p>/);
  assert.match(h, /<legend class="formulario__etiqueta"><span>¿Por qué\?<\/span> <span class="formulario__ast" aria-hidden="true">\*<\/span> <span class="sr-only">\(obligatoria\)<\/span><\/legend>/);
  assert.match(h, /<label class="formulario__opcion"><input type="checkbox" name="reason" value="bugs" id="reasons-0">/);
  assert.match(etiqueta(h, /<input type="text" class="campo" id="otro"[^>]*>/), /aria-label="Otro motivo".*aria-describedby="otro-error"/);
  const area = etiqueta(h, /<textarea[^>]*>/);
  assert.match(area, /id="improve"/);
  assert.match(area, /required/);
  assert.match(area, /aria-describedby="improve-error"/);
  assert.match(h, /<label for="improve" class="formulario__etiqueta">/);
  assert.match(h, /<div class="formulario__campo" hidden>\s*<label for="version"/, 'las preguntas sin datos de la extensión salen ocultas');
  assert.match(h, /<fieldset class="formulario__grupo" id="usage" hidden>/);
  assert.match(h, /<button type="submit" class="[^"]*formulario__enviar"><span class="formulario__enviar-texto">Enviar<\/span>/);
  assert.match(h, /<p class="formulario__red" role="status" aria-live="polite" hidden><span>No se pudo enviar.<\/span><\/p>/);
  assert.match(h, /<div class="formulario__gracias" id="survey-gracias" role="status" hidden>/);
  assert.match(form, /data-gracias="survey-gracias"/);
});

test('formulario: los estados fijos de la galería (faltan, enviando, error, gracias) y los valores elegidos', () => {
  const faltan = encuesta({ estado: 'faltan', errores: { reasons: true, improve: true } });
  assert.match(etiqueta(faltan, /<form[^>]*>/), /data-estado="faltan"/);
  assert.match(etiqueta(faltan, /<fieldset class="formulario__grupo" id="reasons"[^>]*>/), /aria-invalid="true"/);
  assert.match(etiqueta(faltan, /<textarea[^>]*>/), /aria-invalid="true"/);
  assert.match(faltan, /<p class="campo__error" id="improve-error">Cuéntanos qué mejorar.<\/p>/);
  assert.match(encuesta({ estado: 'enviando' }), /formulario__enviar" disabled>/);
  assert.ok(!encuesta({ estado: 'error' }).includes('aria-live="polite" hidden'), 'con error de red, el aviso se ve');
  assert.match(encuesta({ estado: 'gracias' }), /<div class="formulario__gracias" id="survey-gracias" role="status">/);
  const elegidas = encuesta({ valores: { reason: ['caro', '__other_option__'], otro: 'Outlook', improve: `Que ${MALO}` } });
  assert.match(elegidas, /value="caro" id="reasons-1" checked>/);
  assert.match(elegidas, /value="__other_option__" id="reasons-otro" checked>/);
  assert.match(elegidas, /value="Outlook"/);
  assert.ok(elegidas.includes(`>Que ${ESCAPADO}</textarea>`));
  assert.throws(() => encuesta({ estado: 'otro' }), /Estado desconocido/);
});

test('formulario: variantes de Servicios, Outlook y la guía (pista, tarjetas, píldoras obligatorias, nota y sin «Gracias»)', () => {
  const contacto = String(formulario({
    id: 'cf', variante: 'contacto', graciasCentrado: true,
    campos: [
      { tipo: 'texto', id: 'cf-email', nombre: 'email', etiqueta: 'Correo', obligatorio: true, tipoInput: 'email', autocompletar: 'email', error: 'Escribe un correo.', pista: `Ej. ${MALO}` },
      { tipo: 'area', id: 'cf-need', nombre: 'need', etiqueta: '¿Qué necesitas?', obligatorio: true, filas: 5, error: 'Cuéntanos.' },
    ],
    enviar: { texto: 'Enviar', enviando: 'Enviando…' }, errorRed: raw('Escríbenos a <a href="mailto:x@y">x@y</a>.'),
    gracias: { titulo: 'Gracias', texto: 'Te respondemos en breve.' }, estado: 'gracias',
  }));
  sinMalo(contacto);
  assert.match(contacto, /<div class="formulario formulario--contacto">/);
  const email = etiqueta(contacto, /<input type="email"[^>]*>/);
  assert.match(email, /autocomplete="email"/);
  assert.match(email, /aria-describedby="cf-email-error cf-email-pista"/, 'el error va primero: interaccion.js escribe en el primer id');
  assert.match(contacto, /<p class="campo__error" id="cf-email-error" hidden><\/p>\n<p class="formulario__pista" id="cf-email-pista">/, 'el error, encima de la pista');
  assert.match(etiqueta(contacto, /<textarea[^>]*>/), /rows="5"/);
  assert.match(contacto, /<a href="mailto:x@y">x@y<\/a>/);
  assert.match(contacto, /formulario__gracias formulario__gracias--centro" id="cf-gracias" role="status"><svg[^]*<p class="formulario__gracias-texto">Gracias<\/p><p class="formulario__gracias-detalle">Te respondemos en breve.<\/p>/);

  const lista = (o = {}) => String(formulario({
    id: 'wl', variante: 'lista',
    campos: [
      { tipo: 'tarjetas', id: 'wl-use', nombre: 'outlook_use', etiqueta: 'How do you use Outlook?', obligatorio: true, error: 'Choose one.', opciones: [{ valor: 'web', texto: 'In the browser', detalle: 'Outlook on the web' }, { valor: 'both', texto: 'Both' }] },
      { tipo: 'pildoras', id: 'wl-size', nombre: 'team_size', etiqueta: 'How many?', obligatorio: true, error: 'Choose how many.', sinMarca: true, opciones: [{ valor: '1', texto: 'Just me' }] },
    ],
    enviar: { texto: 'Join the waitlist', enviando: 'Sending…' }, errorRed: 'Try again.', nota: 'We use your email only for this.', ...o,
  }));
  const h = lista({ estado: 'faltan', errores: { 'wl-use': true, 'wl-size': true } });
  for (const id of ['wl-use', 'wl-size']) {
    const g = etiqueta(h, new RegExp(`<fieldset class="formulario__grupo" id="${id}"[^>]*>`));
    for (const a of [`aria-describedby="${id}-error"`, 'aria-invalid="true"', 'data-obligatorio']) assert.ok(g.includes(a), `a ${id} le falta ${a}`);
  }
  assert.match(h, /<label class="formulario__tarjeta"><input type="radio" name="outlook_use" value="web" id="wl-use-0" required><span class="formulario__radio" aria-hidden="true"><\/span><span class="formulario__tarjeta-texto">In the browser<small>Outlook on the web<\/small>/);
  assert.doesNotMatch(h, /formulario__marca/, 'las píldoras de Outlook no llevan marca');
  assert.match(h, /<p class="formulario__nota">We use your email only for this.<\/p>/);
  assert.doesNotMatch(h, /formulario__gracias|data-gracias/, 'sin «Gracias»: la página lleva a otra');
  for (const n of ['outlook_use', 'team_size']) {
    for (const r of h.match(new RegExp(`<input type="radio" name="${n}"[^>]*>`, 'g'))) assert.match(r, / required/, `el radio ${n} obligatorio lleva required`);
  }
  assert.doesNotMatch(h, /<input type="hidden"|botcheck/, 'sin ocultos ni señuelo, no salen');
  const conEnvio = lista({ ocultos: [{ nombre: 'access_key', valor: 'k' }, { nombre: 'src', valor: 'direct', id: 'src-field' }, { nombre: 'subject', valor: MALO }], senuelo: 'botcheck' });
  sinMalo(conEnvio);
  assert.match(conEnvio, /<input type="hidden" name="access_key" value="k">/);
  assert.match(conEnvio, /<input type="hidden" name="src" value="direct" id="src-field">/);
  assert.match(conEnvio, /<input type="checkbox" name="botcheck" class="formulario__senuelo" hidden tabindex="-1" autocomplete="off">/);
  assert.ok(conEnvio.indexOf('name="access_key"') > conEnvio.indexOf('<form') && conEnvio.indexOf('botcheck') < conEnvio.indexOf('</form>'), 'ocultos y señuelo, dentro del <form>');
  assert.doesNotMatch(String(formulario({ id: 'x', campos: [{ tipo: 'pildoras', id: 'p', nombre: 'p', etiqueta: 'P', opciones: [{ valor: 'a', texto: 'A' }] }], enviar: { texto: 'E', enviando: 'E…' } })), / required/, 'lo opcional no lleva required');
  assert.throws(() => lista({ estado: 'gracias' }), /no tiene «Gracias»/);
  assert.throws(() => lista({ variante: 'otra' }), /Variante desconocida/);

  const pagina = String(paginaGracias({ titulo: "You're on the list", texto: MALO, accion: enl('See the Gmail extension', '/gmail-odoo/') }));
  sinMalo(pagina);
  assert.match(pagina, /<h1 class="gracias-pagina__titulo">You&#39;re on the list<\/h1>/);
  assert.match(pagina, /<a href="\/gmail-odoo\/" class="boton boton--relleno boton--normal">See the Gmail extension<\/a>/);
});
