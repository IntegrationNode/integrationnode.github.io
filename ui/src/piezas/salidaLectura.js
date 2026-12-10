// Salida de las páginas de lectura: titular pequeño, texto y acciones, alineada a la izquierda sobre gris
// (LecturaBlogB y LecturaArticuloB). La comparten lecturaIndice, lecturaArticulo y lecturaGuia.
import { html, cls } from '../html.js';
import { boton, enlace } from './boton.js';

/** salidaLectura({ titulo, texto, accion: { texto, href }, secundario: { texto, href }, estrecha }) */
export const salidaLectura = ({ titulo, texto, accion, secundario, estrecha }) => html`<section class="salida-lectura"><div class="${cls('salida-lectura__caja', estrecha && 'salida-lectura__caja--estrecha')}">
<h2 class="salida-lectura__titulo">${titulo}</h2>
${texto ? html`<p class="salida-lectura__texto">${texto}</p>` : ''}
<div class="salida-lectura__acciones">${accion ? boton(accion) : ''}${secundario ? enlace({ ...secundario, clase: 'acciones__enlace' }) : ''}</div>
</div></section>`;
