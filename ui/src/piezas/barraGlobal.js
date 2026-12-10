// Barra global de IntegrationNode, la misma en los tres sitios. Estado cerrado (Portada elegida). Los menús
// abiertos (☰ en móvil e idioma) se terminan de dibujar con «Estados que faltaban» (tasks Phase 8).
import { html, attrs, cls } from '../html.js';
import { ICON } from '../icons.js';

/**
 * barraGlobal({ marca: { texto, href }, productos: [{ texto, href, actual }], servicios: { texto, href },
 *               idioma: { texto, etiqueta, opciones: [{ idioma, texto, href, actual }] },
 *               menu: { abrir, cerrar } })
 * Los enlaces llegan hechos (urlDe), con el ?src= de Servicios y Outlook (research R3).
 */
export function barraGlobal({ marca, productos, servicios, idioma, menu }) {
  const enlaces = [...productos, servicios];
  return html`<nav class="nav-global" aria-label="${marca.texto}"><div class="nav-global__in">
<a class="nav-global__marca" href="${marca.href}">${marca.texto}</a>
${enlaces.map((e) => html`<a class="nav-global__enlace solo-escritorio" href="${e.href}"${attrs({ 'aria-current': e.actual ? 'page' : false })}>${e.texto}</a>`)}
<button type="button" class="nav-global__enlace nav-global__idioma solo-escritorio" popovertarget="ui-idiomas" aria-label="${idioma.etiqueta}">${idioma.texto}${ICON.chevronAbajo}</button>
<div id="ui-idiomas" class="menu-idioma" popover><ul>${idioma.opciones.map((o) => html`<li><a href="${o.href}" hreflang="${o.idioma}" lang="${o.idioma}"${attrs({ 'aria-current': o.actual ? 'true' : false })}>${o.texto}</a></li>`)}</ul></div>
<button type="button" class="nav-global__menu solo-movil" commandfor="ui-menu" command="show-modal" aria-label="${menu.abrir}" data-interaccion>${ICON.menu}</button>
<dialog id="ui-menu" class="menu-global" aria-label="${menu.abrir}">
<button type="button" class="menu-global__cerrar" commandfor="ui-menu" command="close" aria-label="${menu.cerrar}">×</button>
<ul>${enlaces.map((e) => html`<li><a href="${e.href}">${e.texto}</a></li>`)}</ul>
<ul class="menu-global__idiomas">${idioma.opciones.map((o) => html`<li><a href="${o.href}" hreflang="${o.idioma}" lang="${o.idioma}" class="${cls(o.actual && 'actual')}">${o.texto}</a></li>`)}</ul>
</dialog>
</div></nav>`;
}
