// Galería: tabla de la Comparativa (Comparativa B; en móvil, reorganizada: TablaMovilB) con la cabecera pegada
// (ficha 14: se ve al desplazar). Textos copiados del tablero.
import { html } from '../../../src/piezas/index.js';
import { tablaComparativa } from '../../../src/piezas/tablaComparativa.js';
import datos from '../../datos/comparativa.es.json' with { type: 'json' };

export const ruta = 'piezas/tablaComparativa.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · tablaComparativa', descripcion: 'Tabla de la Comparativa en escritorio y móvil, con la cabecera pegada.' });

export const cuerpo = () => html`<main><h1 class="sr-only">Galería · tablaComparativa</h1><div data-galeria="Comparativa">${tablaComparativa({
  titulo: datos.titulo, etiquetaColumna: datos.cab[0], columnas: datos.cab.slice(1),
  etiquetas: { si: 'Sí', no: 'No' }, grupos: datos.grupos,
})}</div></main>`;
