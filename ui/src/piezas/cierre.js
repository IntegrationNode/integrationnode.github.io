// Bloque de cierre: titular, acciones y una línea (Portada elegida).
import { html } from '../html.js';
import { boton, enlace, segmentos } from './boton.js';

/** cierre({ titulo, subtitulo, accion: { texto, href }, secundario: { texto, href }, linea: [partes] }) — `subtitulo` (1.2.0). */
export const cierre = ({ titulo, subtitulo, accion, secundario, linea }) => html`<section class="seccion seccion--centrada">
<h2 class="titulo-seccion mv-t">${titulo}</h2>
${subtitulo ? html`<p class="subtitulo-seccion mv-t">${subtitulo}</p>` : ''}
<div class="acciones cierre__acciones mv-t mv-d1">${boton(accion)}${secundario ? enlace({ ...secundario, clase: 'acciones__enlace' }) : ''}</div>
${linea ? html`<p class="lineas cierre__linea mv-t mv-d2">${segmentos(linea)}</p>` : ''}
</section>`;
