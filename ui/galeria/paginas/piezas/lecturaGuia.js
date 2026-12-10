// Galería: guía con el índice lateral fijo y su marca (LecturaGuiaA, ficha 30) y «Navegación rápida» en móvil
// (LecturaGuiaMovil; abierta, LecturaGuiaMovilIndice). Fragmento: contenido/piezas/lecturaGuia.es.html.
import { html, raw } from '../../../src/piezas/index.js';
import { lecturaGuia } from '../../../src/piezas/lecturaGuia.js';

export const ruta = 'piezas/lecturaGuia.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · lecturaGuia', descripcion: 'Guía de usuario con índice lateral y navegación rápida.' });

const ENTRADAS = [['installation', 'Instalación'], ['configuration', 'Configuración'], ['features', 'Resumen de Funciones'], ['subscription', 'Suscripción'], ['team', 'Plan de equipo'], ['email-logging', 'Registro de Emails'], ['record-menu', 'Acciones de registro'], ['autolog', 'Registro automático'], ['related-contacts', 'Contactos relacionados'], ['recent-activities', 'Mensajes en Odoo'], ['opportunities', 'Oportunidades'], ['quotations', 'Presupuestos'], ['sales-orders', 'Pedidos de venta'], ['tasks-tickets', 'Tareas y Tickets'], ['financial', 'Información financiera'], ['notifications', 'Avisos de Odoo'], ['multi-company', 'Multi-compañía'], ['troubleshooting', 'Solución de Problemas'], ['faq', 'Preguntas Frecuentes']];

export const cuerpo = ({ contenido }) => html`<div data-galeria="LecturaGuiaA">${lecturaGuia({
  titulo: 'Guía de Usuario',
  subtitulo: 'Todo lo que necesitas saber para sacar el máximo partido a Integración de Odoo para Gmail',
  indice: { titulo: 'Navegación Rápida', entradas: ENTRADAS.map(([id, texto]) => ({ texto, href: `#${id}` })), actual: 0 },
  contenido: raw(contenido),
  salida: { titulo: 'Tu Odoo, junto a cada correo.', accion: { texto: 'Instalar gratis', href: '#' }, secundario: { texto: 'Ver los precios', href: '#' } },
})}</div>`;
