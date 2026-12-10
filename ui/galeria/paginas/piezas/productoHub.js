// Galería: productos del hub con el titular de la marca (HubTitA + HubProdB; HubMovil en móvil).
import { html } from '../../../src/piezas/index.js';
import { productosHub } from '../../../src/piezas/productoHub.js';

export const ruta = 'piezas/productoHub.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · productoHub', descripcion: 'Productos del hub en rejilla de dos y Outlook en tira.' });

export const cuerpo = ({ imagen }) => html`<main data-galeria="HubTitA">${productosHub({
  titular: { titulo: 'Conecta las herramientas con las que trabaja tu negocio', texto: 'IntegrationNode crea integraciones que ponen tus datos donde realmente trabajas.' },
  productos: [
    {
      titulo: 'Integración con Gmail', texto: 'Convierte Gmail en un espacio de trabajo de Odoo: consulta y gestiona tus datos de Odoo junto a la bandeja de entrada.',
      accion: { texto: 'Instalar gratis', href: '#' }, enlace: { texto: 'Más información', href: '#' },
      imagen: imagen({ src: 'panel.png', ancho: 320, alt: 'El panel de Odoo en Gmail: contacto, oportunidades y tareas', claseImg: 'producto-hub__captura' }),
    },
    {
      titulo: 'Integración con Shopify', texto: 'Abre cualquier pedido y comprueba al instante si Odoo y Shopify coinciden — campo a campo, con un veredicto claro.',
      accion: { texto: 'Obtener extensión', href: '#' }, enlace: { texto: 'Más información', href: '#' },
      imagen: imagen({ src: 'shopify-panel.png', ancho: 440, alt: 'El panel de comparación en un pedido: importes, facturación y estado en Shopify y en Odoo', claseImg: 'producto-hub__captura' }),
    },
  ],
  tira: { titulo: '¿Usas Outlook con Odoo?', texto: 'Estamos evaluando una versión para Outlook de nuestra extensión de Gmail. Cuéntanos cómo usa Outlook tu equipo.', accion: { texto: 'Apúntate a la lista', href: '#' } },
})}</main>`;
