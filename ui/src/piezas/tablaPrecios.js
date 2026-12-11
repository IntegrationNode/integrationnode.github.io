// Tabla de funciones de Precios: Gratis y Plus en dos columnas, Team en una nota (TablaB y TablaBMovil).
// Los importes de la cabecera llevan el marcado de regional-pricing.js si se dan `plan` y `clave`.
import { html } from '../html.js';
import { enlace } from './boton.js';
import { dinero } from './precios.js';

const SI = (etiqueta) => html`<span class="tabla-precios__si" role="img" aria-label="${etiqueta}"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 9.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></span>`;
const NO = (etiqueta) => html`<span class="tabla-precios__no" role="img" aria-label="${etiqueta}"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10" stroke="currentColor" stroke-width="1.6"/></svg></span>`;

/** Importe con el marcado que rellena regional-pricing.js («$19» → $<span data-plan data-price>19</span>). */
export function importe({ importe: texto, plan, clave, formato = 'text' }) {
  if (!plan) return html`${texto}`;
  const d = dinero(texto);
  return html`${d.pre}<span data-plan="${plan}" data-price="${clave}" data-price-format="${formato}">${d.num}</span>${d.post}`;
}

function valor(v, columna, etiquetas) {
  if (v === true) return SI(etiquetas.si);
  if (v === false || v == null) return NO(etiquetas.no);
  return html`<span class="${columna.destacado ? 'tabla-precios__texto tabla-precios__texto--fuerte' : 'tabla-precios__texto'}">${v}</span>`;
}

/**
 * tablaPrecios({ id, titulo, etiquetaFuncion, etiquetas: { si, no },
 *   columnas: [{ nombre, precio: { importe, per, plan, clave }, destacado }],
 *   grupos: [{ titulo, filas: [{ texto, valores: [true | false | 'texto', …] }] }],
 *   nota: { texto, enlace: { texto, href } } })
 * Un valor true es «incluido», false «no incluido» y un texto se escribe (en negrita en la columna destacada).
 */
export function tablaPrecios({ id, titulo, etiquetaFuncion, etiquetas, columnas, grupos, nota }) {
  const n = columnas.length + 1;
  return html`<section class="seccion tabla-precios-seccion"${id ? html` id="${id}"` : ''}><div class="contenedor contenedor--precios">
<h2 class="titulo-seccion titulo-seccion--centro" id="${id || 'tabla-precios'}-titulo">${titulo}</h2>
<table class="tabla-precios" aria-labelledby="${id || 'tabla-precios'}-titulo">
<thead><tr><th scope="col" class="tabla-precios__esquina"><span class="sr-only">${etiquetaFuncion}</span></th>${columnas.map((c) => html`<th scope="col" class="tabla-precios__plan"><span class="tabla-precios__nombre">${c.nombre}</span>${c.precio ? html`<span class="${c.destacado ? 'tabla-precios__precio tabla-precios__precio--destacado' : 'tabla-precios__precio'}">${importe(c.precio)}${c.precio.per ? html` ${c.precio.per}` : ''}</span>` : ''}</th>`)}</tr></thead>
${grupos.map((g) => html`<tbody>
<tr><th scope="rowgroup" colspan="${n}" class="tabla-precios__grupo">${g.titulo}</th></tr>
${g.filas.map((f) => html`<tr><th scope="row">${f.texto}</th>${columnas.map((c, i) => html`<td>${valor(f.valores[i], c, etiquetas)}</td>`)}</tr>`)}
</tbody>`)}
</table>
${nota ? html`<p class="tabla-precios__nota">${nota.texto}${nota.enlace ? html` ${enlace({ ...nota.enlace, clase: 'tabla-precios__enlace' })}` : ''}</p>` : ''}
</div></section>`;
}
