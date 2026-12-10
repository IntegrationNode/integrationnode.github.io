// Formulario con validación y estados (research R13; encuesta de desinstalación: DesInicial, DesSinDatos,
// DesElegidas, DesFaltan, DesEnviando, DesErrorRed, DesGracias; fichas 34 a 38). La pieza da el marcado y
// los estilos de cada estado; interaccion.js valida al enviar (rellena el .campo__error con el data-error del
// campo, pone aria-invalid y lo quita al quedar bien) y cambia data-estado en el <form>; el envío lo hace la
// página, que escucha `formulario:valido`. Los estados de Servicios, Outlook y Shopify esperan aprobación.
import { html, raw, attrs, cls } from '../html.js';

const ESTADOS = ['faltan', 'enviando', 'error', 'gracias'];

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

function pildoras(c, valores) {
  return html`<fieldset class="formulario__grupo" id="${c.id}"${attrs({ hidden: c.oculto })}>
<legend class="formulario__etiqueta">${c.etiqueta}${obligatoria(c)}</legend>
<div class="formulario__pildoras">${c.opciones.map((op, i) => html`<label class="formulario__pildora"><input type="radio" name="${c.nombre}" value="${op.valor}" id="${c.id}-${i}"${valores[c.nombre] === op.valor ? raw(' checked') : ''}>${MARCA_PILDORA}<span>${op.texto}</span></label>`)}</div>
</fieldset>`;
}

function texto(c, valores, errores) {
  const comun = {
    id: c.id, name: c.nombre, required: !!c.obligatorio, maxlength: c.maxlength, placeholder: c.placeholder,
    'aria-describedby': c.error ? `${c.id}-error` : null, 'aria-invalid': errores[c.id] ? 'true' : null, 'data-error': c.error,
  };
  const control = c.tipo === 'area'
    ? html`<textarea class="campo campo--area"${attrs(comun)}>${valores[c.id] || ''}</textarea>`
    : html`<input type="text" class="${cls('campo', c.corto && 'campo--corto')}"${attrs({ ...comun, value: valores[c.id] })}>`;
  return html`<div class="formulario__campo"${attrs({ hidden: c.oculto })}>
<label for="${c.id}" class="formulario__etiqueta"><span>${c.etiqueta}</span>${obligatoria(c)}</label>
${control}
${c.error ? error(c.id, c.error, errores[c.id]) : ''}
</div>`;
}

const CAMPOS = { casillas, pildoras, texto, area: texto };

/**
 * formulario({ id, accion, metodo = 'post', intro,
 *   campos: [
 *     { tipo: 'casillas', id, nombre, etiqueta, obligatorio, textoObligatoria, error, oculto,
 *       opciones: [{ valor, texto }], otro: { valor, texto, id, nombre, etiqueta, error, maxlength } },
 *     { tipo: 'texto' | 'area', id, nombre, etiqueta, obligatorio, error, placeholder, maxlength, corto, oculto },
 *     { tipo: 'pildoras', id, nombre, etiqueta, opciones, oculto } ],
 *   enviar: { texto, enviando }, errorRed, gracias,
 *   estado, valores, errores })
 * Textos ya traducidos. `estado` ('faltan' | 'enviando' | 'error' | 'gracias'), `valores` ({ nombre o id:
 * valor }) y `errores` ({ id: true }) solo sirven para pintar un estado fijo (galería): en el sitio los pone
 * interaccion.js. `oculto` deja un campo con `hidden` (las preguntas que la encuesta solo enseña sin datos
 * de la extensión).
 */
export function formulario(o) {
  const { id, estado, valores = {}, errores = {} } = o;
  if (estado && !ESTADOS.includes(estado)) throw new Error(`[formulario] Estado desconocido «${estado}»`);
  return html`<div class="formulario">
${o.intro ? html`<p class="formulario__intro">${o.intro}</p>` : ''}
<form class="formulario__form" id="${id}" novalidate data-interaccion data-formulario${attrs({ action: o.accion, method: o.accion ? o.metodo || 'post' : null, 'data-estado': estado })}>
${o.campos.map((c) => CAMPOS[c.tipo](c, valores, errores))}
<div class="formulario__envio">
<button type="submit" class="boton boton--relleno boton--normal formulario__enviar"${estado === 'enviando' ? raw(' disabled') : ''}><span class="formulario__enviar-texto">${o.enviar.texto}</span><span class="formulario__enviando">${GIRO}<span>${o.enviar.enviando}</span></span></button>
<p class="formulario__red" role="status" aria-live="polite"${estado === 'error' ? '' : raw(' hidden')}>${o.errorRed}</p>
</div>
</form>
<div class="formulario__gracias" role="status"${estado === 'gracias' ? '' : raw(' hidden')}>${GRACIAS}<p class="formulario__gracias-texto">${o.gracias}</p></div>
</div>`;
}
