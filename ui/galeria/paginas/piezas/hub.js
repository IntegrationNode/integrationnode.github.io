// Galería: lo que el hub necesita de la 1.3.0 (spec 124), con los textos de sus tableros. La barra global sin
// selector de idioma y la barra de producto sin secciones (Outlook y OutlookMovil), las tres promesas de Outlook sin
// título y con su párrafo, el servicio estrella de Servicios (Servicios y ServiciosMovil) y el pie de dos líneas
// tras el bloque negro (Hub y HubMovil).
import { html, barraGlobal, barraProducto, cabecera, columnas, servicioDestacado, bloqueNegro, pie } from '../../../src/piezas/index.js';

export const ruta = 'piezas/hub.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · piezas del hub', descripcion: 'Barras sin idioma ni secciones, columnas sin título, servicio estrella y pie de dos líneas.' });

const ir = (texto) => ({ texto, href: '#' });

export const cuerpo = () => html`${cabecera({
  global: barraGlobal({
    marca: ir('IntegrationNode'), productos: [ir('Gmail'), ir('Shopify'), { ...ir('Outlook'), actual: true }], servicios: ir('Services'),
    menu: { abrir: 'Open menu', cerrar: 'Close menu', volver: 'Back to menu', etiqueta: 'Menu' },
  }),
  producto: barraProducto({ nombre: 'Outlook', href: '#', accion: ir('Join the waitlist') }),
})}
<main>
<h1 class="sr-only">Galería · piezas del hub</h1>
<div data-galeria="OutlookPuntos" lang="en">${columnas({
  items: [
    ['Connect with just your Odoo URL', 'No module to install in Odoo. Works the way our Gmail extension does today.'],
    ['Your Odoo records next to each email', 'Contacts, opportunities, tasks and tickets for the sender, without leaving Outlook.'],
    ['Log emails to Odoo in one click', 'Save the email to the contact or the record it belongs to, with its attachments.'],
  ],
  parrafo: 'Looking for an Odoo Outlook integration, an Odoo Outlook plugin alternative, or is your Odoo Outlook add-in not working for you? Tell us how your team uses Outlook. Your answers decide what we build.',
})}</div>
<div data-galeria="ServiciosSalud">${servicioDestacado({
  id: 'health-check', titulo: 'Shopify–Odoo Health Check',
  texto: '¿Pedidos que no se importan, stock que se desvía, facturas que no cuadran con tus ventas de Shopify? Cuando el conector y tus procesos no coinciden, cada semana suma trabajo manual de conciliación, y nadie te sabe decir exactamente por qué.',
  accion: ir('Solicitar la revisión'),
  incluye: [
    ['Auditoría de sincronización', 'Dónde y por qué se desvían pedidos, stock y facturación entre Shopify y Odoo.'],
    ['Sesiones de ajuste del conector', 'Estados de pedido, mapeo de campos e importaciones fallidas en conectores como Emipro, corregidos contigo sobre tu instancia.'],
    ['Recibes', 'Un informe escrito de discrepancias, un plan de corrección priorizado y sesiones de configuración prácticas.'],
  ],
  otros: [
    { titulo: 'Segunda opinión / auditoría de procesos de ecommerce en Odoo', texto: 'Una revisión independiente antes de comprometerte con un proyecto, o cuando uno no va como esperabas.', enlace: ir('Escríbenos') },
    { titulo: '¿Trabajas desde Gmail?', texto: 'También asesoramos en flujos correo→Odoo (CRM y soporte desde la bandeja de entrada).', enlace: ir('Pregúntanos') },
  ],
})}</div>
${bloqueNegro({ titulo: '¿Necesitas que Shopify y Odoo cuadren?', texto: 'Consultoría de alcance cerrado por el equipo que desarrolla estos productos: auditorías y sesiones de trabajo, en inglés y español.', enlace: ir('Saber más') })}
</main>
${pie({
  marca: 'IntegrationNode',
  legal: ['Desarrollado por OdooIntegrations Team', 'No afiliado con Odoo S.A., Google LLC, Shopify Inc. ni Microsoft Corporation. Odoo es una marca registrada de Odoo S.A.; Gmail es una marca de Google LLC; Shopify es una marca de Shopify Inc.; Outlook es una marca de Microsoft Corporation.'],
  columnas: [
    { titulo: 'Productos', enlaces: [ir('Integración con Gmail'), ir('Integración con Shopify'), ir('Outlook (lista de espera)')] },
    { titulo: 'IntegrationNode', enlaces: [ir('Servicios de consultoría'), ir('Privacidad'), ir('odoointegrations.team@gmail.com')] },
  ],
  copia: '© 2026 IntegrationNode',
})}`;
