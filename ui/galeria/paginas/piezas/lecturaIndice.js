// Galería: índice del blog con el último artículo destacado (LecturaBlogB, LecturaBlogBMovil).
import { html } from '../../../src/piezas/index.js';
import { lecturaIndice } from '../../../src/piezas/lecturaIndice.js';

export const ruta = 'piezas/lecturaIndice.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · lecturaIndice', descripcion: 'Índice del blog con el artículo destacado.' });

export const cuerpo = ({ imagen }) => html`<div data-galeria="LecturaBlogB">${lecturaIndice({
  titulo: 'Blog', subtitulo: 'Consejos y tutoriales para integrar Odoo con Gmail', leer: 'Leer artículo',
  destacado: {
    titulo: 'Gestionar contactos en Odoo: la guía práctica', href: '#', fecha: 'Junio de 2026',
    entradilla: 'Empresas vs. individuos, fusión de duplicados, etiquetas, chatter y buenas prácticas: la guía completa para tener contactos de Odoo limpios y útiles.',
    imagen: imagen({ src: '18-contacts-liste.png', ancho: 560, alt: 'La lista de contactos de Odoo' }),
  },
  articulos: [
    { titulo: 'Cómo crear una API Key en Odoo (Todas las versiones)', href: '#', fecha: 'Marzo 2026', entradilla: 'Guía paso a paso para crear API keys en Odoo 14 a 19. Conoce las diferencias entre versiones, incluyendo la opción crítica "Persistent Key" en Odoo 18+.' },
    { titulo: 'Integración Odoo y Gmail: Cómo usar tu dominio personal sin crear caos en tu bandeja', href: '#', fecha: 'Enero 2025', entradilla: 'Si eres usuario de Odoo, probablemente te has hecho esta pregunta: "¿Cómo puedo enviar correos desde Odoo y que el cliente vea que soy yo (nombre@miempresa.com) y no un bot genérico?"' },
  ],
  salida: { titulo: 'Prueba Integración de Odoo para Gmail', texto: 'Conecta tu Gmail a Odoo en segundos', accion: { texto: 'Obtener Extensión', href: '#' } },
})}</div>`;
