// Tarjetas grises de contenido: una ancha y dos medias, con capturas flotando (Portada elegida, D4A).
// La captura de tareas conserva su proporción y se recorta abajo con un desvanecido (FR-007).
import { html, cls } from '../html.js';

/**
 * tarjetas({ id, titulo, ancha: { titulo, texto, imagen }, medias: [{ titulo, texto, imagen, sangra }] })
 * `imagen` es HTML de imagen() con claseImg 'captura' (y 'captura--sangra' si sangra).
 */
export const tarjetas = ({ id, titulo, ancha, medias }) => html`<section class="seccion funciones"${id ? html` id="${id}"` : ''}>
<h2 class="titulo-seccion titulo-seccion--izq mv-t">${titulo}</h2>
<div class="tiles">
${ancha ? html`<div class="tile tile--ancha mv-b"><div class="tile__texto"><h3 class="tile__h3 tile__h3--grande">${ancha.titulo}</h3><p>${ancha.texto}</p></div>
${ancha.imagen}</div>` : ''}
${medias.map((m, i) => html`<div class="${cls('tile mv-b', i && `mv-d${i}`)}"><h3 class="tile__h3">${m.titulo}</h3><p>${m.texto}</p>
<div class="${cls('tile__img', m.sangra && 'tile__img--sangra')}">${m.imagen}</div></div>`)}
</div>
</section>`;
