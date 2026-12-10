// Reseñas con cifras (Portada elegida). Contrato de social-proof.js: .social-proof, #cws-user-count y
// #cws-country-count con «—» inicial (lo que queda si falla la descarga), y #cws-countries-stat con
// style="display:none", que es lo que el script deshace (style.display = ''): con `hidden` no aparecería.
import { html, raw } from '../html.js';
import { ICON } from '../icons.js';
import { cls } from '../html.js';

/**
 * resenas({ titulo, cifras: { usuarios, union, paises, fin }, etiquetaEstrellas, citas: [{ texto, autor, fecha }] })
 * cifras compone «<n> usuarios en <n> países.»: usuarios = 'usuarios', union = 'en', paises = 'países', fin = '.'
 * cifras.valores ({ usuarios, paises }) solo en la galería: en producción las pone social-proof.js.
 */
export const resenas = ({ titulo, cifras, etiquetaEstrellas, citas }) => html`<section class="seccion"><div class="contenedor">
<h2 class="titulo-seccion titulo-seccion--centro mv-t">${titulo}</h2>
${cifras ? html`<p class="resenas__datos social-proof mv-t mv-d1"><span id="cws-user-count">${cifras.valores?.usuarios ?? raw('&mdash;')}</span> ${cifras.usuarios}${raw(cifras.valores ? '<span id="cws-countries-stat">' : '<span id="cws-countries-stat" style="display:none">')} ${cifras.union} <span id="cws-country-count">${cifras.valores?.paises ?? raw('&mdash;')}</span> ${cifras.paises}${raw('</span>')}${cifras.fin}</p>` : ''}
<div class="resenas">${citas.map((c, i) => html`<figure class="${cls('resena mv-b', i && `mv-d${i}`)}">
<div class="resena__estrellas" role="img" aria-label="${etiquetaEstrellas}">${Array(5).fill(ICON.estrella)}</div>
<blockquote>${c.texto}</blockquote><figcaption>${c.autor}, ${c.fecha}</figcaption></figure>`)}</div>
</div></section>`;
