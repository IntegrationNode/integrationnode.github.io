// Botón en píldora (fichas 8 y 9), enlace con «›» (ficha 10) y frases con «·». contracts/piezas.md.
import { html, raw, attrs, cls } from '../html.js';
import { ICON } from '../icons.js';

/**
 * boton({ href, texto, variante: 'relleno' | 'linea' | 'tinta', tamano: 'normal' | 'pequeno', clase, extra })
 * Con href es un enlace; sin href, un <button> (tipo `submit` si se pide).
 */
export function boton({ href, texto, variante = 'relleno', tamano = 'normal', clase, extra = {}, tipo = 'button' }) {
  const c = cls('boton', `boton--${variante}`, `boton--${tamano}`, clase);
  return href
    ? html`<a href="${href}" class="${c}"${attrs(extra)}>${texto}</a>`
    : html`<button type="${tipo}" class="${c}"${attrs(extra)}>${texto}</button>`;
}

/** Enlace de texto con «›». */
export const enlace = ({ href, texto, clase, extra = {} }) =>
  html`<a href="${href}" class="${cls('enlace', clase)}"${attrs(extra)}>${texto}${ICON.chevronDer}</a>`;

/** Frases que en escritorio van en una línea separadas por «·» y en móvil una por línea. */
export const segmentos = (partes) => raw(partes.map((p, i) => String(i < partes.length - 1
  ? html`<span class="seg">${p}<span class="punto">&nbsp;·</span></span> `
  : html`<span class="seg">${p}</span>`)).join(''));
