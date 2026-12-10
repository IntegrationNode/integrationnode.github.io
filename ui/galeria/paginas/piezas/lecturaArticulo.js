// Galería: artículo con capturas a 920 px y visor (LecturaArticuloB, LecturaArticuloMovil). El fragmento es el
// principio del artículo del tablero (contenido/piezas/lecturaArticulo.es.html); sus capturas pasan por imagen().
import { html, raw } from '../../../src/piezas/index.js';
import { lecturaArticulo } from '../../../src/piezas/lecturaArticulo.js';

export const ruta = 'piezas/lecturaArticulo.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · lecturaArticulo', descripcion: 'Artículo con capturas a 920 px y visor.' });

export function cuerpo({ contenido, imagen }) {
  const fragmento = contenido.replace(/<img src="([^"]+)" alt="([^"]*)">/g, (m, src, alt) => String(imagen({ src, alt, ancho: 920 })));
  return html`<div data-galeria="LecturaArticuloB">${lecturaArticulo({
    volver: { texto: 'Volver al Blog', href: '#' },
    titulo: 'Cómo crear una API Key en Odoo (Todas las versiones)',
    fecha: '21 de Marzo, 2026', firma: 'OdooIntegrations Team',
    contenido: raw(fragmento),
    visor: { etiqueta: 'Captura ampliada' },
    salida: {
      titulo: '¿Listo para conectar?',
      texto: 'Instala la extensión y conéctala con tu sesión de Odoo en segundos. Para añadir tu clave, pégala en Configuración → Conexión → Clave API (opcional), o en Opciones avanzadas al conectar.',
      accion: { texto: 'Obtener la Extensión', href: '#' }, secundario: { texto: 'Volver al Blog', href: '#' },
    },
  })}</div>`;
}
