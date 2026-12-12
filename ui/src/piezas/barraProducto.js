// Barra de producto (normal) y su versión flotante (ficha 3). Contrato de offers-web.js: el contenedor de
// los enlaces lleva `nav-links` y el botón principal `btn-primary` (lee su texto para la franja de oferta).
import { html, attrs, cls } from '../html.js';
import { ICON } from '../icons.js';
import { boton } from './boton.js';

/**
 * barraProducto({ nombre, href, secciones: [{ texto, href, actual }], accion: { texto, corto, href }, etiquetaSecciones,
 *                 idSecciones = 'ui-secciones' })
 * El ⌄ de secciones en móvil solo está en la barra normal (la flotante no lo lleva): abre un panel bajo la
 * barra (MenuSeccionesMovil). En móvil el botón usa el texto corto (BarraA, aprobada el 10-dic): el largo va
 * en un <span> que el CSS oculta y el corto en `data-corto`, pintado con ::after. Así `textContent` del botón
 * (lo que lee offers-web.js) es solo el largo y el nombre accesible es lo que se ve en cada tamaño.
 * `idSecciones` solo cambia si una página lleva varias barras (la galería). Sin `secciones` (Outlook, 1.3.0), ni
 * enlaces, ni el ⌄ de móvil, ni su panel.
 */
export function barraProducto({ nombre, href, secciones = [], accion, etiquetaSecciones, idSecciones = 'ui-secciones' }) {
  return html`<nav class="nav-producto" aria-label="${nombre}"><div class="nav-producto__in nav-links">
<a class="nav-producto__nombre" href="${href}">${nombre}</a>
${secciones.length ? html`${secciones.map((s) => html`<a class="${cls('nav-producto__enlace solo-escritorio', s.actual && 'actual')}" href="${s.href}"${attrs({ 'aria-current': s.actual ? 'page' : false })}>${s.texto}</a>`)}
<button type="button" class="nav-producto__secciones solo-movil" popovertarget="${idSecciones}" aria-label="${etiquetaSecciones}" data-interaccion>${ICON.chevronAbajo}</button>
<div id="${idSecciones}" class="menu-secciones" popover><ul>${secciones.map((s) => html`<li><a href="${s.href}"${attrs({ 'aria-current': s.actual ? 'page' : false })}>${s.texto}</a></li>`)}</ul></div>` : ''}
${accionBarra(accion)}
</div></nav>`;
}

function accionBarra({ texto, corto, href }) {
  if (!corto) return boton({ texto, href, tamano: 'pequeno', clase: 'boton--nowrap btn-primary' });
  return boton({ texto: html`<span class="boton__largo">${texto}</span>`, href, tamano: 'pequeno', clase: 'boton--nowrap btn-primary boton--corto', extra: { 'data-corto': corto } });
}

/** Barra flotante: aparece al bajar, cuando el botón principal del hero (data-umbral-barra) sale de la vista. */
export function barraFlotante({ nombre, href, secundario, accion }) {
  return html`<div class="barra-flotante mv-barra">
<a class="barra-flotante__nombre" href="${href}">${nombre}</a>
${secundario ? boton({ ...secundario, variante: 'tinta', tamano: 'pequeno', clase: 'solo-escritorio' }) : ''}
${accion.corto ? accionBarra(accion) : boton({ ...accion, tamano: 'pequeno', clase: 'boton--nowrap' })}
</div>`;
}

/** Cabecera de una página: flotante (si la hay), barra global y barra de producto (si la hay). */
export const cabecera = ({ global, producto, flotante }) => html`<header class="cabecera">
${flotante || ''}${global}${producto || ''}
</header>`;
