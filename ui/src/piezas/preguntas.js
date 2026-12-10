// Preguntas plegables (ficha 7): <details> nativo, cerrada y abierta.
import { html, cls } from '../html.js';
import { ICON } from '../icons.js';

/** preguntas({ titulo, items: [[pregunta, respuesta]], abierta }) — `abierta`: índice abierto de inicio. */
export const preguntas = ({ titulo, items, abierta = -1, fondo = 'gris' }) => html`<section class="${cls('seccion', fondo === 'gris' && 'seccion--gris')}"><div class="contenedor contenedor--texto">
${titulo ? html`<h2 class="titulo-seccion titulo-seccion--centro mv-t">${titulo}</h2>` : ''}
<div class="faq mv-b">
${items.map(([q, a], i) => html`<details class="faq__item"${i === abierta ? html` open` : ''}><summary><h3 class="faq__q">${q}</h3>${ICON.mas}</summary><p>${a}</p></details>`)}
</div>
</div></section>`;
