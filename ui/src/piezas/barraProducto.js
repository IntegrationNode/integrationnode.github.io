// Barra de producto (normal) y su versión flotante (ficha 3). Contrato de offers-web.js: el contenedor de
// los enlaces lleva `nav-links` y el botón principal `btn-primary` (lee su texto para la franja de oferta).
import { html, attrs, cls } from '../html.js';
import { ICON } from '../icons.js';
import { boton } from './boton.js';

/**
 * barraProducto({ nombre, href, secciones: [{ texto, href, actual }], accion: { texto, href }, etiquetaSecciones })
 * El ⌄ de secciones en móvil solo está en la barra normal (la flotante no lo lleva).
 */
export function barraProducto({ nombre, href, secciones, accion, etiquetaSecciones }) {
  return html`<nav class="nav-producto" aria-label="${nombre}"><div class="nav-producto__in nav-links">
<a class="nav-producto__nombre" href="${href}">${nombre}</a>
${secciones.map((s) => html`<a class="${cls('nav-producto__enlace solo-escritorio', s.actual && 'actual')}" href="${s.href}"${attrs({ 'aria-current': s.actual ? 'page' : false })}>${s.texto}</a>`)}
<button type="button" class="nav-producto__secciones solo-movil" popovertarget="ui-secciones" aria-label="${etiquetaSecciones}" data-interaccion>${ICON.chevronAbajo}</button>
<div id="ui-secciones" class="menu-secciones" popover><ul>${secciones.map((s) => html`<li><a href="${s.href}">${s.texto}</a></li>`)}</ul></div>
${boton({ ...accion, tamano: 'pequeno', clase: 'boton--nowrap btn-primary' })}
</div></nav>`;
}

/** Barra flotante: aparece al bajar, cuando el botón principal del hero (data-umbral-barra) sale de la vista. */
export function barraFlotante({ nombre, href, secundario, accion }) {
  return html`<div class="barra-flotante mv-barra">
<a class="barra-flotante__nombre" href="${href}">${nombre}</a>
${secundario ? boton({ ...secundario, variante: 'tinta', tamano: 'pequeno', clase: 'solo-escritorio' }) : ''}
${boton({ ...accion, tamano: 'pequeno', clase: 'boton--nowrap' })}
</div>`;
}

/** Cabecera de una página: flotante (si la hay), barra global y barra de producto (si la hay). */
export const cabecera = ({ global, producto, flotante }) => html`<header class="cabecera">
${flotante || ''}${global}${producto || ''}
</header>`;
