// Tabla de la Comparativa (Comparativa B, TablaMovilB, MovCabeceraB): grupos con su título, «—» gris para lo
// que no hay, etiqueta «Plus»; en móvil cada fila se reorganiza (el nombre arriba, las dos respuestas debajo).
// La cabecera se pega bajo la barra flotante y, pegada, dice el grupo que pasa por debajo (ficha 14): un
// <tbody> por grupo (g1…g8) y, en la primera celda de la cabecera, los nombres de los grupos apilados.
import { html } from '../html.js';

const MAX_GRUPOS = 8; // las líneas de tiempo --g1…--g8 de tablaComparativa.css

const SI = html`<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 9.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;
const NO = html`<svg class="comparativa__no" width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path d="M2 9.5h12" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;

function celda(v, etiquetas) {
  if (v === true) return html`<span class="comparativa__v">${SI}<span class="sr-only">${etiquetas.si}</span></span>`;
  if (v === false || v == null) return html`<span class="comparativa__v">${NO}<span class="sr-only">${etiquetas.no}</span></span>`;
  if (typeof v === 'string') return v;
  // { si: true, texto, etiqueta }: marca con un texto o con la etiqueta en píldora («Plus»).
  return html`<span class="comparativa__v">${v.si === false ? NO : SI}<span>${v.texto || ''}${v.etiqueta ? html`<span class="comparativa__etiqueta">${v.etiqueta}</span>` : ''}${!v.texto && !v.etiqueta ? html`<span class="sr-only">${v.si === false ? etiquetas.no : etiquetas.si}</span>` : ''}</span></span>`;
}

/**
 * tablaComparativa({ id, titulo, etiquetaColumna, columnas: [texto, texto], etiquetas: { si, no },
 *   grupos: [{ titulo, filas: [{ texto, valores: [valor, valor] }] }] })
 * valor: true (sí), false (no), un texto, o { si, texto, etiqueta }.
 */
export function tablaComparativa({ id, titulo, etiquetaColumna, columnas, etiquetas, grupos }) {
  if (grupos.length > MAX_GRUPOS) throw new Error(`[tablaComparativa] Como mucho ${MAX_GRUPOS} grupos (hay ${grupos.length})`);
  const n = columnas.length + 1;
  return html`<section class="seccion comparativa"${id ? html` id="${id}"` : ''}><div class="contenedor">
<h2 class="titulo-seccion titulo-seccion--izq mv-t">${titulo}</h2>
<div class="comparativa__caja">
<table class="comparativa__tabla">
<colgroup><col class="comparativa__c1">${columnas.map(() => html`<col>`)}</colgroup>
<thead><tr><th class="comparativa__cab" scope="col"><div class="comparativa__cab-in"><span class="comparativa__pila"><span class="comparativa__car">${etiquetaColumna}</span>${grupos.map((g, i) => html`<span class="comparativa__g g${i + 1}" aria-hidden="true">${g.titulo}</span>`)}</span></div></th>${columnas.map((c) => html`<th scope="col"><div class="comparativa__cab-in">${c}</div></th>`)}</tr></thead>
${grupos.map((g, i) => html`<tbody class="g${i + 1}">
<tr class="comparativa__grupo"><th colspan="${n}" scope="colgroup">${g.titulo}</th></tr>
${g.filas.map((f) => html`<tr class="comparativa__fila"><th scope="row">${f.texto}</th>${f.valores.map((v) => html`<td>${celda(v, etiquetas)}</td>`)}</tr>`)}
</tbody>`)}
</table>
</div>
</div></section>`;
}
