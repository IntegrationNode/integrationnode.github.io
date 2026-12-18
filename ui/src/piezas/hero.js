// Hero de una portada (Portada elegida; ShopifyHeroB): titular, subtítulo, acciones, líneas con «·»,
// insignia y la imagen del producto en su escenario (dirección de arte por tamaño, con imagen()).
import { html, attrs } from '../html.js';
import { ICON } from '../icons.js';
import { boton, enlace, segmentos } from './boton.js';

/**
 * hero({ titulo, subtitulo, accion: { texto, href }, secundario: { texto, href }, lineas: [[partes]],
 *        insignia: { texto, href }, escenario, claseEscenario })
 * `escenario` es HTML de imagen() (o varias capas): el sistema lo coloca, el sitio decide qué imagen.
 * El botón principal marca el umbral de la barra flotante (data-umbral-barra, ficha 3).
 */
export const hero = ({ titulo, subtitulo, accion, secundario, lineas = [], insignia, escenario, claseEscenario = '' }) => html`<section class="hero">
<h1 class="hero__titulo">${titulo}</h1>
<p class="hero__sub">${subtitulo}</p>
${accion || secundario ? html`<div class="acciones hero__acciones">
${accion ? boton({ ...accion, extra: { ...accion.extra, 'data-umbral-barra': true } }) : ''}
${secundario ? enlace({ ...secundario, clase: 'acciones__enlace' }) : ''}
</div>` : ''}
<div class="lineas lineas--apiladas hero__lineas">
${lineas.map((l) => html`<p>${segmentos(l)}</p>`)}
${insignia ? html`<a class="hero__destacada" href="${insignia.href}">${ICON.sello}${insignia.texto}</a>` : ''}
</div>
${escenario ? html`<div${attrs({ class: `escenario mv-escenario ${claseEscenario}`.trim() })}>${escenario}</div>` : ''}
</section>`;

/**
 * Escenario de la portada de Gmail: la ventana de Gmail y, encima, el panel que llega (fichas 1 y 2).
 * imagen(): la función de imagen del build; src: la captura completa; alt: su texto.
 */
export function escenarioGmail({ imagen, src, alt, panelMovil = 'panel.png' }) {
  const movil = { media: '(max-width: 760px)', src: panelMovil, ancho: 320, anchos: [321] };
  return html`<div class="escenario__ventana mv-panel-movil">
${imagen({ src, ancho: 1000, anchos: [1000, 1418], alt, prioridad: true, claseImg: 'escenario__img', arte: [movil] })}
<div class="escenario__tapa" aria-hidden="true"></div>
<div class="escenario__panel mv-panel" aria-hidden="true">${imagen({ src, ancho: 1000, anchos: [1000, 1418], alt: '', prioridad: true, arte: [{ media: movil.media, vacio: true }] })}</div>
</div>`;
}

/**
 * Escenario de la portada de Shopify (ShopifyHeroB, 1.3.0): el pedido de Odoo de fondo, a 650 px, y delante el panel a
 * tamaño real (460 × 625), que llega desde 560 px (`--movimiento-panel-desde`); en móvil, el panel solo, a 320 px. La
 * tapa de la columna de Odoo (`mv-cubre`) se retira de arriba abajo cuando el panel se asienta.
 * Va con `hero({ …, escenario: escenarioShopify(…), claseEscenario: 'escenario--shopify' })`.
 * imagen(): la función de imagen del build; pedido y panel: { src, alt } de cada captura (la del panel, 920 × 1250).
 */
export function escenarioShopify({ imagen, pedido, panel }) {
  const movil = '(max-width: 760px)';
  return html`<div class="escenario-shopify">
<div class="escenario-shopify__pedido">${imagen({ src: pedido.src, ancho: 650, anchos: [650, 1300], alt: pedido.alt, prioridad: true, claseImg: 'escenario-shopify__img', arte: [{ media: movil, vacio: true }] })}</div>
<div class="escenario-shopify__marco mv-panel-movil"><div class="escenario-shopify__panel mv-panel">${imagen({ src: panel.src, ancho: 460, anchos: [320, 460, 640, 920], sizes: `${movil} 320px, 460px`, alt: panel.alt, prioridad: true })}<div class="escenario-shopify__cubre mv-cubre" aria-hidden="true"></div></div></div>
</div>`;
}
