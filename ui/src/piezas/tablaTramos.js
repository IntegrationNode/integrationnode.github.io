// Tabla de tramos con importe mensual y anual por fila, en una tarjeta blanca sobre gris.
// Dos formas, según el tablero:
//   - sin selector (Equipos, «Pagas por asiento»): las dos columnas, mensual y anual, a la vista;
//   - con selector (ShopifyPlanesB): una columna de alcance y el importe del periodo elegido; el selector
//     Mensual / Anual es solo CSS, como el de Precios (ficha 13), y el importe anual lleva su ancla. Con
//     `selector.anuncio` (1.3.0), una región `role="status"` dice el periodo elegido a los lectores de pantalla;
//   - con periodo fijo (1.3.0, los planes de la portada de Shopify): la columna de alcance y un solo importe, sin
//     selector.
// Los importes llevan el marcado de regional-pricing.js si traen `plan` y `clave` (Team de Gmail).
import { html, raw, cls } from '../html.js';
import { ICON } from '../icons.js';
import { boton, enlace, segmentos } from './boton.js';
import { dinero } from './precios.js';

/** Importe { importe, per, plan, clave, ancla, anterior } con su ancla oculta si es de regional-pricing.js. */
function cifra(p, { grande = false } = {}) {
  const d = dinero(p.importe);
  const num = p.plan
    ? html`<span data-plan="${p.plan}" data-price="${p.clave}">${d.num}</span>`
    : html`${d.num}`;
  const ancla = p.plan
    ? html`<s class="price-anchor tramos__ancla"${raw(' hidden')}><span class="sr-only">${p.anterior}</span><span class="anchor-currency">${d.pre}</span><span data-plan="${p.plan}" data-anchor="${p.clave}">${d.num}</span>${d.post}</s>`
    : p.ancla ? html`<s class="price-anchor tramos__ancla"><span class="sr-only">${p.anterior}</span>${p.ancla}</s>` : '';
  return html`<span class="tramos__importe">${ancla}<b class="${cls('tramos__cifra', grande && 'tramos__cifra--grande')}">${d.pre}${num}${d.post}<span class="tramos__unidad"> ${p.per}</span></b></span>`;
}

/** Cabecera de columna: texto, vacía (solo `etiquetaNombre` para el lector) o { mensual, anual } con el selector. */
const columna = (c, etiquetaNombre) => {
  if (!c) return etiquetaNombre ? html`<span class="sr-only">${etiquetaNombre}</span>` : '';
  if (typeof c === 'string') return c;
  return html`<span class="relevo"><span class="relevo__mensual">${c.mensual}</span><span class="relevo__anual">${c.anual}</span></span>`;
};

/** Título de nivel `n` (h2 bajo un h1, h3 bajo un h2) con la clase de los nombres de los tramos. */
const titulo = (n, contenido) => html`${raw(`<h${n} class="tramos__h3">`)}${contenido}${raw(`</h${n}>`)}`;

const nombreTramo = (t, conSelector, n) => conSelector
  ? html`<div class="tramos__nombre" role="rowheader">${titulo(n, html`${t.nombre}${t.insignia ? html`<span class="tramos__insignia">${t.insignia}</span>` : ''}`)}${t.descripcion ? html`<p class="tramos__descripcion">${t.descripcion}</p>` : ''}</div>`
  : html`<span class="tramos__nombre" role="rowheader"><span class="tramos__h3">${t.nombre}</span>${t.nota ? html`<span class="tramos__nota">${t.nota}</span>` : ''}</span>`;

/**
 * tablaTramos({ id, titulo, nivel = 2, subtitulo, etiqueta, columnas: [texto | { mensual, anual }…], etiquetaNombre,
 *   selector: { leyenda, mensual, anual, inicial: 'mensual' | 'anual' },
 *   tramos: [{ nombre, nota, insignia, descripcion, alcance, destacado,
 *              mensual: { importe, per, plan, clave, anterior }, anual: { …, ancla }, extraAnual }],
 *   lineas: [texto…], accion: { texto, href, extra }, notaAccion,
 *   incluye: { titulo, texto, items }, enlaces: [{ texto, href }] })
 * Sin `selector`, las columnas son nombre, mensual y anual; con él, nombre, alcance e importe. Una columna
 * vacía lleva `etiquetaNombre` solo para el lector de pantalla.
 * 1.3.0:
 *   - `selector.anuncio: { mensual, anual }`: lo que se anuncia al elegir cada periodo (región `role="status"`, que el
 *     CSS cambia como las cifras; sin él, no hay región);
 *   - `periodo: 'mensual' | 'anual'` sin `selector`: nombre, alcance y el importe de ese periodo (planes de la portada),
 *     con la acción dentro de la tarjeta, como con selector;
 *   - `notaTarjeta`: nota pequeña bajo la tarjeta; `frase`: una línea al final, texto o HTML (raw) con sus enlaces
 *     («¿Tienes dudas sobre los planes? Ver precios o contáctanos»).
 */
export function tablaTramos(o) {
  const { id = 'tramos', selector } = o;
  const con = !!selector;
  const fijo = !con && ['mensual', 'anual'].includes(o.periodo) ? o.periodo : null;
  const alcance = con || !!fijo;
  const anualInicial = selector?.inicial === 'anual';
  const n = o.nivel === 1 ? 2 : 3;
  const sub = o.subtitulo ? html`<p class="tramos__subtitulo">${o.subtitulo}</p>` : '';
  const cabeza = o.nivel === 1
    ? html`<div class="tramos__cabeza"><h1 class="tramos__titular">${o.titulo}</h1>${sub}</div>`
    : html`${o.titulo ? html`<h2 class="titulo-seccion titulo-seccion--centro">${o.titulo}</h2>` : ''}${sub}`;
  const filas = o.tramos.map((t) => html`<div class="${cls('tramos__fila', t.destacado && 'tramos__fila--destacada')}" role="row">
${nombreTramo(t, alcance, n)}
${fijo
    ? html`<p class="tramos__alcance" role="cell">${t.alcance}</p>
<div class="tramos__precio" role="cell"><div class="cifra-fila">${cifra(t[fijo], { grande: true })}</div>${fijo === 'anual' && t.extraAnual ? html`<p class="tramos__extra">${t.extraAnual}</p>` : ''}</div>`
    : con
    ? html`<p class="tramos__alcance" role="cell">${t.alcance}</p>
<div class="tramos__precio" role="cell"><div class="relevo"><div class="relevo__mensual"><div class="cifra-fila">${cifra(t.mensual, { grande: true })}</div></div><div class="relevo__anual"><div class="cifra-fila">${cifra(t.anual, { grande: true })}</div>${t.extraAnual ? html`<p class="tramos__extra">${t.extraAnual}</p>` : ''}</div></div></div>`
    : html`<span class="tramos__celda" role="cell">${cifra(t.mensual)}</span><span class="tramos__celda" role="cell">${cifra(t.anual)}</span>`}
</div>`);

  return html`<section class="${cls('seccion seccion--gris tramos', alcance ? 'tramos--periodo' : 'tramos--doble', fijo && 'tramos--fijo')}" id="${id}"><div class="contenedor contenedor--precios">
${cabeza}
${con ? html`<div class="periodo-caja"><fieldset class="periodo"><legend class="sr-only">${selector.leyenda}</legend>
<input type="radio" name="${id}-periodo" id="${id}-m" value="mensual"${anualInicial ? '' : raw(' checked')}><label for="${id}-m">${selector.mensual}</label>
<input type="radio" name="${id}-periodo" id="${id}-a" value="anual"${anualInicial ? raw(' checked') : ''}><label for="${id}-a">${selector.anual}</label>
<span class="periodo__pastilla" aria-hidden="true"></span></fieldset>${selector.anuncio ? html`<p class="sr-only tramos__anuncio" role="status" aria-live="polite"><span class="tramos__anuncio-mensual">${selector.anuncio.mensual}</span><span class="tramos__anuncio-anual">${selector.anuncio.anual}</span></p>` : ''}</div>` : ''}
<div class="tramos__tarjeta mv-b"><div role="table" aria-label="${o.etiqueta}">
<div class="tramos__fila tramos__fila--cabeza" role="row">${o.columnas.map((c) => html`<span role="columnheader">${columna(c, o.etiquetaNombre)}</span>`)}</div>
${filas}
</div>
${o.lineas?.length ? html`<p class="lineas lineas--apiladas tramos__lineas">${segmentos(o.lineas)}</p>` : ''}
${alcance && o.accion ? html`<div class="tramos__pie">${boton({ ...o.accion, clase: 'boton--nowrap' })}${o.notaAccion ? html`<p class="tramos__nota-accion">${o.notaAccion}</p>` : ''}</div>` : ''}
</div>${o.notaTarjeta ? html`
<p class="tramos__nota-tarjeta">${o.notaTarjeta}</p>` : ''}
${!alcance && o.accion ? html`<div class="tramos__accion">${boton({ ...o.accion, clase: 'boton--nowrap' })}</div>` : ''}
${o.incluye ? html`<div class="tramos__incluye mv-b mv-d1"><div>${titulo(n, o.incluye.titulo)}<p class="tramos__incluye-texto">${o.incluye.texto}</p></div>
<ul class="tramos__lista">${o.incluye.items.map((i) => html`<li>${ICON.check}<span>${i}</span></li>`)}</ul></div>` : ''}
${o.enlaces?.length ? html`<p class="planes__enlaces tramos__enlaces">${o.enlaces.map((e) => enlace(e))}</p>` : ''}${o.frase ? html`
<p class="tramos__frase mv-t mv-d2">${o.frase}</p>` : ''}
</div></section>`;
}
