// Pie común de los tres sitios (Portada elegida). Los enlaces llegan hechos: los de Servicios y Outlook
// con su ?src= (research R3).
import { html } from '../html.js';

/** pieMinimo({ marca, legal, enlaces: [{ texto, href }], copia }): el pie de la encuesta (Des*), sin columnas (1.2.0). */
export const pieMinimo = ({ marca, legal, enlaces = [], copia }) => html`<footer class="pie pie--minimo"><div class="pie__in">
<div class="pie__marca"><div class="pie__nombre">${marca}</div><p>${legal}</p></div>
<div class="pie__linea">${enlaces.map((e) => html`<a href="${e.href}">${e.texto}</a>`)}<span>${copia}</span></div>
</div></footer>`;

/**
 * pie({ marca, legal, columnas: [{ titulo, enlaces: [{ texto, href }] }], copia })
 * `legal` es un texto o, en el hub (1.3.0), una lista de líneas («Desarrollado por…» y el aviso de marcas), cada
 * una en su párrafo, en un bloque más ancho (tableros Hub, Servicios y Outlook).
 */
export const pie = ({ marca, legal, columnas, copia }) => html`<footer class="pie"><div class="pie__in">
${Array.isArray(legal)
    ? html`<div class="pie__marca pie__marca--lineas"><div class="pie__nombre">${marca}</div>${legal.map((l) => html`<p>${l}</p>`)}</div>`
    : html`<div class="pie__marca"><div class="pie__nombre">${marca}</div><p>${legal}</p></div>`}
${columnas.map((c) => html`<div class="pie__col"><span class="pie__titulo">${c.titulo}</span>
${c.enlaces.map((e) => html`<a href="${e.href}">${e.texto}</a>`)}</div>`)}
</div><p class="pie__copy">${copia}</p></footer>`;
