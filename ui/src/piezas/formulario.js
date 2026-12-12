// Formulario con validación y estados (research R13; encuesta de desinstalación: DesInicial, DesSinDatos,
// DesElegidas, DesFaltan, DesEnviando, DesErrorRed, DesGracias; fichas 34 a 38). La pieza da el marcado y
// los estilos de cada estado; interaccion.js valida al enviar (rellena el .campo__error con el data-error del
// campo, pone aria-invalid y lo quita al quedar bien) y cambia data-estado en el <form>; el envío lo hace la
// página, que escucha `formulario:valido`. Variantes de «Estados que faltaban» (aprobados el 10-dic): contacto
// (Servicios: Serv*), lista (lista de espera de Outlook: Out*) y guia («Informa de tu conector»: Con*).
import { html, raw, attrs, cls, Raw } from '../html.js';
import { boton } from './boton.js';
import { ICON } from '../icons.js';

const ESTADOS = ['faltan', 'enviando', 'error', 'gracias'];
const VARIANTES = ['encuesta', 'contacto', 'lista', 'guia'];

const CASILLA = raw('<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.3l2.9 2.9L11.5 4" pathLength="1" fill="none" stroke="currentColor" stroke-width="2"/></svg>');
const MARCA_PILDORA = raw('<svg class="formulario__marca" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.3l3.2 3.2L13 4.7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>');
const GIRO = raw('<svg class="formulario__giro" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="2"/><path d="M8 1.5a6.5 6.5 0 0 1 6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>');
const GRACIAS = raw('<svg class="formulario__gracias-icono" width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><circle class="formulario__circulo" cx="22" cy="22" r="20.5" pathLength="1" fill="none" stroke="currentColor" stroke-width="1.6"/><path class="formulario__tilde" d="M13.5 22.5l6 6 11-12" pathLength="1" fill="none" stroke="currentColor" stroke-width="2"/></svg>');

/** Mensaje de error de un campo: vacío y oculto salvo que la galería pida verlo (`visible`). */
const error = (id, texto, visible) => visible
  ? html`<p class="campo__error" id="${id}-error">${texto}</p>`
  : html`<p class="campo__error" id="${id}-error" hidden></p>`;

const obligatoria = (c) => c.obligatorio ? html` <span class="formulario__ast" aria-hidden="true">*</span>${c.textoObligatoria ? html` <span class="sr-only">${c.textoObligatoria}</span>` : ''}` : '';

function casillas(c, valores, errores) {
  const elegidos = new Set([].concat(valores[c.nombre] || []));
  const fila = (op, id) => html`<label class="formulario__opcion"><input type="checkbox" name="${c.nombre}" value="${op.valor}" id="${id}"${elegidos.has(op.valor) ? raw(' checked') : ''}><span class="formulario__casilla">${CASILLA}</span><span>${op.texto}</span></label>`;
  const otro = c.otro;
  const invalido = !!errores[c.id];
  return html`<fieldset class="formulario__grupo" id="${c.id}"${attrs({ 'aria-describedby': `${c.id}-error`, 'aria-invalid': invalido ? 'true' : null, 'data-error': c.error, 'data-obligatorio': c.obligatorio || null, hidden: c.oculto })}>
<legend class="formulario__etiqueta"><span>${c.etiqueta}</span>${obligatoria(c)}</legend>
<div class="formulario__opciones">${c.opciones.map((op, i) => fila(op, `${c.id}-${i}`))}</div>
${otro ? html`<div class="formulario__otro">${fila({ valor: otro.valor, texto: otro.texto }, `${c.id}-otro`)}
<div class="formulario__otro-campo"><input type="text" class="campo" id="${otro.id}" name="${otro.nombre || `${c.nombre}-otro`}"${attrs({ 'aria-label': otro.etiqueta, 'aria-describedby': `${otro.id}-error`, maxlength: otro.maxlength, 'data-error': otro.error, value: valores[otro.id], 'aria-invalid': errores[otro.id] ? 'true' : null })}>
${error(otro.id, otro.error, errores[otro.id])}</div></div>` : ''}
${error(c.id, c.error, invalido)}
</fieldset>`;
}

/** Atributos de un grupo de opciones (casillas, píldoras o tarjetas): obligatorio, con su error debajo. */
const grupo = (c, errores) => attrs({
  'aria-describedby': c.error ? `${c.id}-error` : null, 'aria-invalid': errores[c.id] ? 'true' : null,
  'data-error': c.error, 'data-obligatorio': c.obligatorio || null, hidden: c.oculto,
});

function pildoras(c, valores, errores) {
  return html`<fieldset class="formulario__grupo" id="${c.id}"${grupo(c, errores)}>
<legend class="formulario__etiqueta">${c.etiqueta}${obligatoria(c)}</legend>
<div class="formulario__pildoras">${c.opciones.map((op, i) => html`<label class="formulario__pildora"><input type="radio" name="${c.nombre}" value="${op.valor}" id="${c.id}-${i}"${c.obligatorio ? raw(' required') : ''}${valores[c.nombre] === op.valor ? raw(' checked') : ''}>${c.sinMarca ? '' : MARCA_PILDORA}<span>${op.texto}</span></label>`)}</div>
${c.error ? error(c.id, c.error, errores[c.id]) : ''}
</fieldset>`;
}

/** Una respuesta entre tarjetas con título y explicación (lista de espera de Outlook: «How do you use Outlook?»). */
function tarjetas(c, valores, errores) {
  return html`<fieldset class="formulario__grupo" id="${c.id}"${grupo(c, errores)}>
<legend class="formulario__etiqueta">${c.etiqueta}${obligatoria(c)}</legend>
<div class="formulario__opciones">${c.opciones.map((op, i) => html`<label class="formulario__tarjeta"><input type="radio" name="${c.nombre}" value="${op.valor}" id="${c.id}-${i}"${c.obligatorio ? raw(' required') : ''}${valores[c.nombre] === op.valor ? raw(' checked') : ''}><span class="formulario__radio" aria-hidden="true"></span><span class="formulario__tarjeta-texto">${op.texto}${op.detalle ? html`<small>${op.detalle}</small>` : ''}</span></label>`)}</div>
${c.error ? error(c.id, c.error, errores[c.id]) : ''}
</fieldset>`;
}

function texto(c, valores, errores) {
  // El error va primero en aria-describedby: interaccion.js escribe en el primer id.
  const describe = [c.error && `${c.id}-error`, c.pista && `${c.id}-pista`].filter(Boolean).join(' ');
  const comun = {
    id: c.id, name: c.nombre, required: !!c.obligatorio, maxlength: c.maxlength, placeholder: c.placeholder, autocomplete: c.autocompletar,
    'aria-describedby': describe || null, 'aria-invalid': errores[c.id] ? 'true' : null, 'data-error': c.error,
  };
  const control = c.tipo === 'area'
    ? html`<textarea class="campo campo--area"${attrs({ ...comun, rows: c.filas })}>${valores[c.id] || ''}</textarea>`
    : html`<input type="${c.tipoInput || 'text'}" class="${cls('campo', c.corto && 'campo--corto')}"${attrs({ ...comun, value: valores[c.id] })}>`;
  return html`<div class="formulario__campo"${attrs({ hidden: c.oculto })}>
<label for="${c.id}" class="formulario__etiqueta"><span>${c.etiqueta}</span>${obligatoria(c)}</label>
${control}
${c.error ? error(c.id, c.error, errores[c.id]) : ''}
${c.pista ? html`<p class="formulario__pista" id="${c.id}-pista">${c.pista}</p>` : ''}
</div>`;
}

const CAMPOS = { casillas, pildoras, tarjetas, texto, area: texto };

/**
 * formulario({ id, variante = 'encuesta', accion, metodo = 'post', intro, ocultos: [{ nombre, valor, id }], senuelo,
 *   campos: [
 *     { tipo: 'casillas', id, nombre, etiqueta, obligatorio, textoObligatoria, error, oculto,
 *       opciones: [{ valor, texto }], otro: { valor, texto, id, nombre, etiqueta, error, maxlength } },
 *     { tipo: 'texto' | 'area', id, nombre, etiqueta, obligatorio, error, pista, placeholder, maxlength, corto,
 *       tipoInput: 'text' | 'email', autocompletar, filas, oculto },
 *     { tipo: 'pildoras', id, nombre, etiqueta, opciones, obligatorio, error, sinMarca, oculto },
 *     { tipo: 'tarjetas', id, nombre, etiqueta, opciones: [{ valor, texto, detalle }], obligatorio, error } ],
 *   enviar: { texto, enviando }, errorRed, nota,
 *   gracias: texto | { titulo, texto }, graciasCentrado,
 *   estado, valores, errores })
 * `variante`: 'encuesta' (desinstalación: etiquetas de 21 px y asterisco en lo obligatorio), 'contacto'
 * (Servicios: etiquetas de 14 px), 'lista' (Outlook: de 17 px y más aire) o 'guia' (dentro de una guía: de
 * 17 px). Sin `gracias`, el formulario no trae su «Gracias»: la página lleva a otra (la lista de espera de
 * Outlook va a /outlook-odoo/thanks/, la conversión de la spec 104). `errorRed` y `nota` pueden llegar como
 * HTML (raw) para llevar un enlace.
 * Textos ya traducidos. `estado` ('faltan' | 'enviando' | 'error' | 'gracias'), `valores` ({ nombre o id:
 * valor }) y `errores` ({ id: true }) solo sirven para pintar un estado fijo (galería): en el sitio los pone
 * interaccion.js. `oculto` deja un campo con `hidden` (las preguntas que la encuesta solo enseña sin datos
 * de la extensión).
 * `ocultos` son los <input type="hidden"> que el envío necesita también sin JavaScript (Web3Forms: access_key,
 * subject, redirect, src, from_name) y `senuelo`, el nombre de la casilla oculta que delata a los robots
 * (`botcheck`, 1.3.0). Lo obligatorio lleva `required`, también los radios de píldoras y tarjetas, y el <form> no
 * trae `novalidate`: sin JavaScript valida el navegador; con él, interaccion.js lo pone al arrancar (1.3.0).
 */
export function formulario(o) {
  const { id, estado, variante = 'encuesta', valores = {}, errores = {} } = o;
  if (estado && !ESTADOS.includes(estado)) throw new Error(`[formulario] Estado desconocido «${estado}»`);
  if (!VARIANTES.includes(variante)) throw new Error(`[formulario] Variante desconocida «${variante}»`);
  if (estado === 'gracias' && !o.gracias) throw new Error(`[formulario] «${id}» no tiene «Gracias»: lleva a otra página`);
  const gracias = typeof o.gracias === 'object' && !(o.gracias instanceof Raw) ? o.gracias : { titulo: o.gracias };
  return html`<div class="${cls('formulario', `formulario--${variante}`)}">
${o.intro ? html`<p class="formulario__intro">${o.intro}</p>` : ''}
<form class="formulario__form" id="${id}" data-interaccion data-formulario${attrs({ action: o.accion, method: o.accion ? o.metodo || 'post' : null, 'data-estado': estado, 'data-gracias': o.gracias ? `${id}-gracias` : null })}>
${(o.ocultos || []).map((c) => html`<input type="hidden"${attrs({ name: c.nombre, value: c.valor, id: c.id })}>
`)}${o.senuelo ? html`<input type="checkbox" name="${o.senuelo}" class="formulario__senuelo" hidden tabindex="-1" autocomplete="off">
` : ''}${o.campos.map((c) => CAMPOS[c.tipo](c, valores, errores))}
<div class="formulario__envio">
<button type="submit" class="boton boton--relleno boton--normal formulario__enviar"${estado === 'enviando' ? raw(' disabled') : ''}><span class="formulario__enviar-texto">${o.enviar.texto}</span><span class="formulario__enviando">${GIRO}<span>${o.enviar.enviando}</span></span></button>
<p class="formulario__red" role="status" aria-live="polite"${estado === 'error' ? '' : raw(' hidden')}><span>${o.errorRed}</span></p>
${o.nota ? html`<p class="formulario__nota">${o.nota}</p>` : ''}
</div>
</form>
${o.gracias ? html`<div class="${cls('formulario__gracias', o.graciasCentrado && 'formulario__gracias--centro')}" id="${id}-gracias" role="status"${estado === 'gracias' ? '' : raw(' hidden')}>${GRACIAS}<div class="formulario__gracias-textos"><p class="formulario__gracias-texto">${gracias.titulo}</p>${gracias.texto ? html`<p class="formulario__gracias-detalle">${gracias.texto}</p>` : ''}</div></div>` : ''}
</div>`;
}

/**
 * paginaGracias({ titulo, texto, accion: { texto, href } }): la página a la que lleva un formulario sin
 * «Gracias» propio (OutGracias: «You're on the list»). El círculo y la marca se dibujan al cargar.
 */
export const paginaGracias = ({ titulo, texto, accion }) => html`<main class="gracias-pagina"><div class="gracias-pagina__in">
${GRACIAS}
<h1 class="gracias-pagina__titulo">${titulo}</h1>
${texto ? html`<p class="gracias-pagina__texto">${texto}</p>` : ''}
${accion ? html`<div class="gracias-pagina__accion">${boton(accion)}</div>` : ''}
</div></main>`;

/**
 * paginaEncuesta({ titulo, aviso, formulario }): el <main> de la encuesta de desinstalación (DesInicial y los demás
 * Des*): el título, el aviso de recargar Gmail con su icono y el formulario (la pieza `formulario`, variante
 * `encuesta`) sobre un texto de 690 px (1.2.0).
 */
export const paginaEncuesta = ({ titulo, aviso, formulario: f }) => html`<main class="pagina-encuesta"><div class="pagina-encuesta__in">
<h1 class="pagina-encuesta__titulo">${titulo}</h1>
${aviso ? html`<p class="pagina-encuesta__aviso">${ICON.recargar}<span>${aviso}</span></p>` : ''}
${f}
</div></main>`;
