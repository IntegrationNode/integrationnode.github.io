// Artículo (LecturaArticuloB: capturas a 920 px sobre un texto de 690). El contenido es un fragmento HTML del
// propio sitio (contenido/<ruta>.<idioma>.html, research R4), que la página pasa ya envuelto con raw().
// Con `visor`, cada captura de una <figure> se envuelve en un botón para el visor (ficha 33): el script
// (interaccion.js) clona la imagen dentro del <dialog>, calcula la escala de entrada y lo cierra.
import { html, raw } from '../html.js';
import { salidaLectura } from './salidaLectura.js';

const CHEV_IZQ = raw('<svg class="i-chev-izq" width="8" height="12" viewBox="0 0 8 12" aria-hidden="true"><path d="M6.5 1.5L2 6l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>');

/** Envuelve la imagen (o <picture>) de cada <figure> en el botón del visor, salvo si ya lo está. */
export const capturasAmpliables = (fragmento) => raw(String(fragmento).replace(
  /(<figure\b[^>]*>\s*)(<picture\b[\s\S]*?<\/picture>|<img\b[^>]*>)/g,
  '$1<button type="button" class="captura-ampliable" data-visor>$2</button>',
));

/**
 * lecturaArticulo({ volver: { texto, href }, titulo, fecha, firma, contenido, visor: { etiqueta }, salida })
 * `contenido` es Raw (raw(ctx.contenido)); `visor.etiqueta`, el nombre accesible del diálogo. Sin `fecha` ni `firma`
 * (el historial, la privacidad) no hay línea de fecha.
 */
export function lecturaArticulo({ volver, titulo, fecha, firma, contenido, visor, salida }) {
  return html`<main><article class="lectura-articulo"${visor ? raw(' data-interaccion') : ''}>
${volver ? html`<a href="${volver.href}" class="enlace lectura__volver">${CHEV_IZQ}${volver.texto}</a>` : ''}
<h1 class="lectura-articulo__titulo">${titulo}</h1>
${fecha || firma ? html`<p class="lectura-articulo__meta">${[fecha, firma].filter(Boolean).join(' · ')}</p>` : ''}
<div class="prosa lectura-articulo__prosa">${visor ? capturasAmpliables(contenido) : contenido}</div>
</article>
${salida ? salidaLectura({ ...salida, estrecha: true }) : ''}
${visor ? html`<dialog class="visor" data-visor-dialogo aria-label="${visor.etiqueta}"></dialog>` : ''}
</main>`;
}
