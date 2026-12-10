// Pasos numerados con imagen y botón (Portada elegida; en móvil pasos, imagen y botón: C5B).
import { html, cls } from '../html.js';
import { boton } from './boton.js';

/** pasos({ id, titulo, pasos: [[titulo, texto]], accion: { texto, href }, imagen }) */
export const pasos = ({ id, titulo, pasos: lista, accion, imagen }) => html`<section class="seccion seccion--gris"${id ? html` id="${id}"` : ''}><div class="contenedor">
<h2 class="titulo-seccion titulo-seccion--izq mv-t">${titulo}</h2>
<div class="pasos">
<div class="pasos__txt">
<ol class="pasos__lista">${lista.map(([h, p], i) => html`<li class="${cls('mv-t', i && `mv-d${i}`)}"><span class="pasos__num" aria-hidden="true">${i + 1}</span><div><h3>${h}</h3><p>${p}</p></div></li>`)}</ol>
${boton({ ...accion, clase: 'pasos__boton mv-t mv-d3' })}
</div>
<div class="pasos__img">${imagen}</div>
</div>
</div></section>`;
