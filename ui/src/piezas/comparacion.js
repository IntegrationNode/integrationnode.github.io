// Comparativa y Alternativa de Gmail («Comparativa y Alternativa», 1.2.0, spec 123): las dos tarjetas que se
// comparan y el bloque negro de dos columnas («¿Funciona el plugin en Odoo self-hosted?»).
import { html } from '../html.js';
import { ICON } from '../icons.js';
import { boton, enlace } from './boton.js';

const NO = html`<svg class="i-no" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M5 5l8 8M13 5l-8 8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;

/**
 * tarjetasComparacion({ tarjetas: [{ titulo, texto, accion | enlace, subtitulo, items: [{ si, texto }], destacada }],
 *   etiquetas: { si, no } })
 * La tarjeta destacada (la extensión) lleva las marcas en el color de acento; `accion` es un botón y `enlace` un enlace.
 */
export const tarjetasComparacion = ({ tarjetas, etiquetas }) => html`<section class="seccion seccion--arriba"><div class="contenedor contenedor--precios">
<div class="comparacion">${tarjetas.map((c) => html`<div class="${c.destacada ? 'comparacion__tarjeta comparacion__tarjeta--destacada mv-b' : 'comparacion__tarjeta mv-b mv-d1'}">
<h2 class="comparacion__titulo">${c.titulo}</h2>
<p class="comparacion__texto">${c.texto}</p>
<div>${c.accion ? boton(c.accion) : enlace({ ...c.enlace, clase: 'comparacion__enlace' })}</div>
<h3 class="comparacion__sub">${c.subtitulo}</h3>
<ul class="comparacion__lista">${c.items.map((i) => html`<li>${i.si ? ICON.check : NO}<span class="sr-only">${i.si ? etiquetas.si : etiquetas.no}: </span><span>${i.texto}</span></li>`)}</ul>
</div>`)}</div>
</div></section>`;

/**
 * negroDosColumnas({ titulo, texto, izquierda: { titulo, pasos }, derecha: { titulo, frase }, nota })
 * El único momento negro de las comparativas: los pasos del plugin oficial frente a una frase.
 */
export const negroDosColumnas = ({ titulo, texto, izquierda, derecha, nota }) => html`<section class="seccion seccion--negra"><div class="contenedor contenedor--precios">
<div class="contenedor--texto negro-dos__cabeza"><h2 class="titulo-seccion negro__titulo mv-t">${titulo}</h2>
<p class="texto-grande negro__texto mv-t mv-d1">${texto}</p></div>
<div class="negro-dos mv-b">
<div class="negro-dos__col"><h3>${izquierda.titulo}</h3><ol>${izquierda.pasos.map((p, i) => html`<li><span aria-hidden="true">${i + 1}</span><span>${p}</span></li>`)}</ol></div>
<div class="negro-dos__col"><h3>${derecha.titulo}</h3><p class="negro-dos__frase">${derecha.frase}</p></div>
</div>
${nota ? html`<p class="negro-dos__nota">${nota}</p>` : ''}
</div></section>`;
