// Pasos numerados con imagen y botón (Portada elegida; en móvil pasos, imagen y botón: C5B), o en tres columnas sin
// captura (variante `columnas`, portada de Shopify, 1.3.0).
import { html, cls } from '../html.js';
import { boton } from './boton.js';

/**
 * pasos({ id, titulo, subtitulo, pasos: [[titulo, texto]], accion: { texto, href }, nota: { titulo, texto }, imagen })
 * `subtitulo` y `nota` (1.2.0): la migración de Comparativa y Alternativa («No necesitas migrar datos»); sin `accion`,
 * no hay botón.
 * pasos({ variante: 'columnas', id, titulo, subtitulo, pasos, accion, notaAccion }) (1.3.0): los pasos en tres columnas
 * numeradas con línea arriba, sin captura, y debajo el botón con una nota pequeña al lado (`notaAccion`).
 */
export const pasos = (o) => (o.variante === 'columnas' ? enColumnas(o) : conImagen(o));

const enColumnas = ({ id, titulo, subtitulo, pasos: lista, accion, notaAccion }) => html`<section class="seccion seccion--gris"${id ? html` id="${id}"` : ''}><div class="contenedor">
<h2 class="titulo-seccion titulo-seccion--izq mv-t">${titulo}</h2>
${subtitulo ? html`<p class="pasos__sub mv-t mv-d1">${subtitulo}</p>` : ''}
<ol class="pasos-columnas">${lista.map(([h, p], i) => html`<li class="${cls('mv-t', i && `mv-d${i}`)}"><span class="pasos__num" aria-hidden="true">${i + 1}</span><div><h3>${h}</h3><p>${p}</p></div></li>`)}</ol>
${accion || notaAccion ? html`<div class="pasos-columnas__pie mv-t mv-d3">${accion ? boton(accion) : ''}${notaAccion ? html`<p>${notaAccion}</p>` : ''}</div>` : ''}
</div></section>`;

const conImagen = ({ id, titulo, subtitulo, pasos: lista, accion, nota, imagen }) => html`<section class="seccion seccion--gris"${id ? html` id="${id}"` : ''}><div class="contenedor">
<h2 class="titulo-seccion titulo-seccion--izq mv-t">${titulo}</h2>
${subtitulo ? html`<p class="columnas__sub mv-t">${subtitulo}</p>` : ''}
<div class="pasos">
<div class="pasos__txt">
<ol class="pasos__lista">${lista.map(([h, p], i) => html`<li class="${cls('mv-t', i && `mv-d${i}`)}"><span class="pasos__num" aria-hidden="true">${i + 1}</span><div><h3>${h}</h3><p>${p}</p></div></li>`)}</ol>
${accion ? boton({ ...accion, clase: 'pasos__boton mv-t mv-d3' }) : ''}
${nota ? html`<div class="pasos__nota mv-t mv-d3"><h3>${nota.titulo}</h3><p>${nota.texto}</p></div>` : ''}
</div>
<div class="pasos__img">${imagen}</div>
</div>
</div></section>`;
