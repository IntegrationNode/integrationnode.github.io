// Guía de usuario con índice lateral fijo (LecturaGuiaA, movimiento B: fichas 30 a 32) y «Navegación rápida»
// plegada y fija en móvil (LecturaGuiaMovil). El contenido es un fragmento HTML del sitio (R4) con un id en
// cada sección enlazada. El script (interaccion.js) marca la sección actual: pone aria-current="location" en
// su enlace y --fila (0…n) en el <nav>, y cierra «Navegación rápida» al elegir una entrada.
import { html, raw } from '../html.js';
import { ICON } from '../icons.js';
import { salidaLectura } from './salidaLectura.js';

/**
 * lecturaGuia({ titulo, subtitulo, indice: { titulo, entradas: [{ texto, href }], actual }, contenido, salida })
 * `actual` (opcional, número) marca una entrada de partida (la galería; en el sitio lo hace el script).
 */
export function lecturaGuia({ titulo, subtitulo, indice, contenido, salida }) {
  const { actual } = indice;
  const enlaces = (cls) => indice.entradas.map((e, i) => html`<li><a href="${e.href}"${i === actual ? raw(' aria-current="location"') : ''}>${e.texto}</a></li>`);
  return html`<main class="lectura-guia-pagina"><details class="navegacion-rapida solo-movil" data-navegacion data-interaccion>
<summary>${indice.titulo}<span class="navegacion-rapida__flecha">${ICON.chevronAbajo}</span></summary>
<ul class="navegacion-rapida__lista">${enlaces()}</ul>
</details>
<div class="lectura-guia"><div class="lectura-guia__rejilla">
<div></div>
<header class="lectura-guia__cabeza"><h1 class="lectura__h1">${titulo}</h1>${subtitulo ? html`<p class="lectura-guia__subtitulo">${subtitulo}</p>` : ''}</header>
<nav class="indice solo-escritorio" data-indice data-interaccion aria-labelledby="indice-titulo"${actual != null ? raw(` style="--fila: ${Number(actual)}"`) : ''}>
<p class="indice__titulo" id="indice-titulo">${indice.titulo}</p>
<div class="indice__lista"><span class="indice__marca" aria-hidden="true"></span><ul>${enlaces()}</ul></div>
</nav>
<div class="prosa prosa--guia">${contenido}</div>
</div></div>
${salida ? salidaLectura(salida) : ''}
</main>`;
}
