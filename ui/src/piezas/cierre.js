// Bloque de cierre: titular, acciones y una línea (Portada elegida).
import { html } from '../html.js';
import { boton, enlace, segmentos } from './boton.js';

/** cierre({ titulo, accion: { texto, href }, secundario: { texto, href }, linea: [partes] }) */
export const cierre = ({ titulo, accion, secundario, linea }) => html`<section class="seccion seccion--centrada">
<h2 class="titulo-seccion mv-t">${titulo}</h2>
<div class="acciones cierre__acciones mv-t mv-d1">${boton(accion)}${secundario ? enlace({ ...secundario, clase: 'acciones__enlace' }) : ''}</div>
${linea ? html`<p class="lineas cierre__linea mv-t mv-d2">${segmentos(linea)}</p>` : ''}
</section>`;
