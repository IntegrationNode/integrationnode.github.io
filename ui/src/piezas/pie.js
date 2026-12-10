// Pie común de los tres sitios (Portada elegida). Los enlaces llegan hechos: los de Servicios y Outlook
// con su ?src= (research R3).
import { html } from '../html.js';

/** pie({ marca, legal, columnas: [{ titulo, enlaces: [{ texto, href }] }], copia }) */
export const pie = ({ marca, legal, columnas, copia }) => html`<footer class="pie"><div class="pie__in">
<div class="pie__marca"><div class="pie__nombre">${marca}</div><p>${legal}</p></div>
${columnas.map((c) => html`<div class="pie__col"><span class="pie__titulo">${c.titulo}</span>
${c.enlaces.map((e) => html`<a href="${e.href}">${e.texto}</a>`)}</div>`)}
</div><p class="pie__copy">${copia}</p></footer>`;
