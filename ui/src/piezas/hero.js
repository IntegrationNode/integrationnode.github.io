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
