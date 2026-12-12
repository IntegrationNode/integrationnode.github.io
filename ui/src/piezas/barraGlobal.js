// Barra global de IntegrationNode, la misma en los tres sitios: cerrada (Portada elegida), ☰ abierto en móvil
// con su segunda capa de idiomas (MenuGlobalMovil, MenuIdiomaMovil) y el idioma de escritorio como desplegable
// bajo «ES» (IdiomaA). Los menús son de «Estados que faltaban», aprobados el 10-dic.
import { html, raw, attrs } from '../html.js';
import { ICON } from '../icons.js';

const X = raw('<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 3.5l11 11M14.5 3.5l-11 11" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>');
const ATRAS = raw('<svg width="12" height="18" viewBox="0 0 12 18" aria-hidden="true"><path d="M9 2.5L2.5 9 9 15.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>');
const GLOBO = raw('<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2 10h16M10 2c2.4 2.3 3.6 5 3.6 8s-1.2 5.7-3.6 8c-2.4-2.3-3.6-5-3.6-8s1.2-5.7 3.6-8z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>');

const idiomas = (opciones, clase) => html`<ul class="${clase}">${opciones.map((o) => html`<li><a href="${o.href}" hreflang="${o.idioma}" lang="${o.idioma}"${attrs({ 'aria-current': o.actual ? 'true' : false })}>${o.texto}${o.actual ? ICON.check : ''}</a></li>`)}</ul>`;

/**
 * barraGlobal({ marca: { texto, href }, productos: [{ texto, href, actual }], servicios: { texto, href },
 *               idioma: { texto, etiqueta, nombre, opciones: [{ idioma, texto, href, actual }] },
 *               menu: { abrir, cerrar, volver, etiqueta } })
 * Los enlaces llegan hechos (urlDe), con el ?src= de Servicios y Outlook (research R3). `idioma.texto` es el
 * código que se ve («ES»), `idioma.etiqueta` el nombre accesible del selector («Idioma: Español») e
 * `idioma.nombre` el idioma actual escrito en su idioma («Español»), que se ve en el ☰. `menu.etiqueta`
 * nombra el diálogo («Menú») y `menu.volver` el «‹» de la capa de idiomas («Volver al menú»). Sin `idioma` (las
 * páginas que solo están en un idioma, como la lista de espera de Outlook; 1.3.0), ni el selector de escritorio,
 * ni su desplegable, ni la capa de idiomas del ☰.
 */
export function barraGlobal({ marca, productos, servicios, idioma, menu }) {
  const enlaces = [...productos, servicios];
  const cerrar = html`<button type="button" class="menu-global__boton menu-global__cerrar" commandfor="ui-menu" command="close" aria-label="${menu.cerrar}">${X}</button>`;
  return html`<nav class="nav-global" aria-label="${marca.texto}"><div class="nav-global__in">
<a class="nav-global__marca" href="${marca.href}">${marca.texto}</a>
${enlaces.map((e) => html`<a class="nav-global__enlace solo-escritorio" href="${e.href}"${attrs({ 'aria-current': e.actual ? 'page' : false })}>${e.texto}</a>`)}
${idioma ? html`<button type="button" class="nav-global__enlace nav-global__idioma solo-escritorio" popovertarget="ui-idiomas" aria-label="${idioma.etiqueta}" data-interaccion>${idioma.texto}${ICON.chevronAbajo}</button>
<div id="ui-idiomas" class="menu-idioma" popover>${idiomas(idioma.opciones, 'menu-idioma__lista')}</div>` : ''}
<button type="button" class="nav-global__menu solo-movil" commandfor="ui-menu" command="show-modal" aria-label="${menu.abrir}" data-interaccion>${ICON.menu}</button>
<dialog id="ui-menu" class="menu-global" aria-label="${menu.etiqueta || menu.abrir}">
<div class="menu-global__capa" data-panel-contenido="menu">
<div class="menu-global__cabeza"><a class="menu-global__marca" href="${marca.href}">${marca.texto}</a>${cerrar}</div>
<ul class="menu-global__lista">${enlaces.map((e) => html`<li><a href="${e.href}"${attrs({ 'aria-current': e.actual ? 'page' : false })}>${e.texto}</a></li>`)}</ul>
${idioma ? html`<div class="menu-global__idioma"><button type="button" data-panel="idiomas" aria-label="${idioma.etiqueta}">${GLOBO}<span>${idioma.nombre}</span>${ICON.chevronDer}</button></div>` : ''}
</div>
${idioma ? html`<div class="menu-global__capa" data-panel-contenido="idiomas" hidden>
<div class="menu-global__cabeza"><button type="button" class="menu-global__boton menu-global__volver" data-panel="menu" aria-label="${menu.volver}">${ATRAS}</button>${cerrar}</div>
${idiomas(idioma.opciones, 'menu-global__lista menu-global__lista--idiomas')}
</div>` : ''}
</dialog>
</div></nav>`;
}
