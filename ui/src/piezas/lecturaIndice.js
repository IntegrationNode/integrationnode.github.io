// Índice del blog con el último artículo destacado (LecturaBlogB, LecturaBlogBMovil). El texto no se mueve
// (las páginas de leer no animan el contenido: mov-leer/movimiento-paginas.md).
import { html } from '../html.js';
import { enlace } from './boton.js';
import { salidaLectura } from './salidaLectura.js';

/**
 * lecturaIndice({ titulo, subtitulo, leer,
 *   destacado: { titulo, href, fecha, entradilla, imagen },
 *   articulos: [{ titulo, href, fecha, entradilla }], salida })
 * `leer` es el texto del enlace de cada artículo («Leer artículo»); `imagen`, HTML de imagen() (560 px).
 */
export function lecturaIndice({ titulo, subtitulo, leer, destacado, articulos = [], salida }) {
  return html`<main class="lectura-indice">
<section class="lectura-indice__cabeza"><h1 class="lectura__h1">${titulo}</h1>${subtitulo ? html`<p class="lectura-indice__subtitulo">${subtitulo}</p>` : ''}</section>
<section class="lectura-indice__lista"><div class="lectura-indice__marco">
${destacado ? html`<article class="lectura-destacado">
<div class="lectura-destacado__texto"><h2 class="lectura-destacado__titulo"><a href="${destacado.href}">${destacado.titulo}</a></h2>
<p class="lectura__fecha">${destacado.fecha}</p>
<p class="lectura-destacado__entradilla">${destacado.entradilla}</p>
<p class="lectura-destacado__leer">${enlace({ texto: leer, href: destacado.href })}</p></div>
<div class="lectura-destacado__imagen">${destacado.imagen}</div>
</article>` : ''}
${articulos.map((a) => html`<article class="lectura-fila">
<p class="lectura-fila__fecha">${a.fecha}</p>
<div class="lectura-fila__texto"><h2 class="lectura-fila__titulo"><a href="${a.href}">${a.titulo}</a></h2>
<p class="lectura-fila__entradilla">${a.entradilla}</p>
<p class="lectura-fila__leer">${enlace({ texto: leer, href: a.href })}</p></div>
</article>`)}
</div></section>
${salida ? salidaLectura(salida) : ''}
</main>`;
}
