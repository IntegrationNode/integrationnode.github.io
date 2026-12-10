// Galería: la página a la que lleva la lista de espera de Outlook al enviar (OutGracias, OutGraciasMovil).
import { paginaGracias } from '../../../src/piezas/formulario.js';

export const ruta = 'piezas/gracias.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · página de gracias', descripcion: 'La página «You\'re on the list» de la lista de espera de Outlook.' });

export const cuerpo = () => paginaGracias({
  titulo: "You're on the list",
  texto: "Thanks. We'll email you when there's an Outlook version to try. If someone on your team uses Gmail, our Gmail extension already works today.",
  accion: { texto: 'See the Gmail extension', href: '#' },
});
