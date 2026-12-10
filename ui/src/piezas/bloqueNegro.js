// Bloque negro de texto centrado («Tus datos» B de la portada elegida).
import { html } from '../html.js';
import { enlace } from './boton.js';

/** bloqueNegro({ titulo, texto, enlace: { texto, href } }) */
export const bloqueNegro = ({ titulo, texto, enlace: e }) => html`<section class="seccion seccion--negra seccion--centrada"><div class="contenedor contenedor--texto">
<h2 class="titulo-seccion negro__titulo mv-t">${titulo}</h2>
<p class="texto-grande negro__texto mv-t mv-d1">${texto}</p>
${e ? html`<p class="negro__enlace mv-t mv-d2">${enlace({ ...e, clase: 'enlace--sobre-negro' })}</p>` : ''}
</div></section>`;
