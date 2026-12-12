// Servicio estrella de la página de Servicios del hub (tableros Servicios y ServiciosMovil; 1.3.0, spec 124).
import { html } from '../html.js';
import { boton, enlace } from './boton.js';

/**
 * servicioDestacado({ id, titulo, texto, accion: { texto, href }, incluye: [[titulo, texto]],
 *   otros: [{ titulo, texto, enlace: { texto, href } }] })
 * La tarjeta gris con el servicio estrella: el problema y el botón a la izquierda y lo que incluye, en filas con su
 * línea, a la derecha. Debajo, las ofertas menores en dos columnas con su línea y un enlace cada una.
 */
export const servicioDestacado = ({ id, titulo, texto, accion, incluye, otros = [] }) => html`<section class="seccion"${id ? html` id="${id}"` : ''}><div class="contenedor">
<div class="servicio mv-b">
<div class="servicio__problema"><h2 class="titulo-seccion titulo-seccion--izq">${titulo}</h2>
<p class="servicio__texto">${texto}</p>
<div class="servicio__accion">${boton(accion)}</div></div>
<div class="servicio__incluye">${incluye.map(([t, x]) => html`<div class="servicio__fila"><h3>${t}</h3><p>${x}</p></div>`)}</div>
</div>
${otros.length ? html`<div class="servicio__otros mv-b">${otros.map((o) => html`<div class="servicio__otro"><h3>${o.titulo}</h3><p>${o.texto}</p>${o.enlace ? html`<p class="servicio__enlace">${enlace(o.enlace)}</p>` : ''}</div>`)}</div>` : ''}
</div></section>`;
