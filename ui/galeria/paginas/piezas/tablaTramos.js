// Galería: tabla de tramos en sus tres formas: Planes para equipos («Pagas por asiento», Equipos), los planes de
// Shopify con el selector Mensual / Anual (ShopifyPlanesB en Anual, ShopifyPlanesBMovil en Mensual; con la región que
// anuncia el periodo, 1.3.0) y los de la portada de Shopify, de periodo fijo (S37Portada, 1.3.0).
import { html } from '../../../src/piezas/index.js';
import { tablaTramos } from '../../../src/piezas/tablaTramos.js';

export const ruta = 'piezas/tablaTramos.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · tablaTramos', descripcion: 'Tramos de Team (Gmail) y planes de Shopify con importe mensual y anual, y de periodo fijo.' });

const team = (clave, importe) => ({ importe, plan: 'team', clave, anterior: 'Precio anterior' });
const shopify = (nombre, insignia, descripcion, alcance, m, a, ancla, destacado) => ({
  nombre, insignia, descripcion, alcance, destacado,
  mensual: { importe: m, per: '/mes' }, anual: { importe: a, per: '/año', ancla, anterior: 'Precio anterior' }, extraAnual: '2 meses gratis',
});

const shopifyPlanes = (inicial) => tablaTramos({
  id: `planes-${inicial}`, nivel: 1, titulo: 'Precios simples y transparentes',
  subtitulo: 'Empieza con una prueba gratuita de 14 días — funcionalidad completa, sin tarjeta de crédito. Elige el plan que encaje con tu configuración de Odoo y Shopify.',
  selector: { leyenda: 'Periodo de facturación', mensual: 'Mensual', anual: 'Anual · 2 meses gratis', inicial, anuncio: { mensual: 'Precios mensuales', anual: 'Precios anuales, 2 meses gratis' } },
  etiqueta: 'Planes según el alcance: instancias de Odoo y tiendas Shopify', etiquetaNombre: 'Plan',
  columnas: ['', 'Alcance', { mensual: 'Mensual', anual: 'Anual' }],
  tramos: [
    shopify('Starter', null, 'Para una tienda Shopify sobre una instancia de Odoo', '1 instancia de Odoo + 1 tienda Shopify', '$19', '$190', '$228'),
    shopify('Growth', 'Más popular', 'Para varias tiendas Shopify sobre una instancia de Odoo', '1 instancia de Odoo + tiendas Shopify ilimitadas', '$39', '$390', '$468', true),
    shopify('Agency', null, 'Para partners y agencias que gestionan muchos clientes', 'Instancias de Odoo + tiendas Shopify ilimitadas', '$79', '$790', '$948'),
  ],
  accion: { texto: 'Iniciar prueba gratuita', href: '#' }, notaAccion: 'Prueba gratuita de 14 días',
  incluye: {
    titulo: 'Qué incluye:',
    texto: 'Todos los planes desbloquean la extensión completa y cubren a todo tu equipo — sin límite por usuario. Los planes solo se diferencian por el alcance: cuántas instancias de Odoo y tiendas Shopify cubren.',
    items: ['Comparación campo a campo (totales, impuestos, cantidades, líneas, direcciones)', 'Veredicto global de coincidencia o discrepancia', 'Veredicto basado en el importe neto facturado', 'Reembolsos, devoluciones y ediciones mostrados en contexto', 'Autodetección de instancia sin configuración', 'Solo lectura — nunca escribe en Odoo ni en Shopify', 'Detección de pedidos cancelados', 'Para toda la empresa (cubre a todo tu equipo)'],
  },
  enlaces: [{ texto: 'Ver comparación completa', href: '#' }],
});

export const cuerpo = () => html`<main>
<div data-galeria="Equipos">${tablaTramos({
  id: 'team-pricing', titulo: 'Pagas por asiento',
  subtitulo: 'Un asiento es una persona del equipo con Plus. El tamaño del equipo decide el precio de todos sus asientos.',
  etiqueta: 'Precio por asiento según el tamaño del equipo',
  columnas: ['Tamaño del equipo', 'Mensual, por asiento', 'Anual, por asiento · 20 % menos'],
  tramos: [
    { nombre: '3 – 4 asientos', mensual: { ...team('t1m', '$19'), per: '/mes' }, anual: { ...team('t1a', '$182,40'), per: '/año' } },
    { nombre: '5 – 9 asientos', nota: '20 % menos', mensual: { ...team('t2m', '$15,20'), per: '/mes' }, anual: { ...team('t2a', '$145,92'), per: '/año' } },
    { nombre: '10 o más', nota: '28 % menos', mensual: { ...team('t3m', '$13,68'), per: '/mes' }, anual: { ...team('t3a', '$131,33'), per: '/año' } },
  ],
  lineas: ['Impuestos no incluidos', 'Mínimo 3 asientos', 'Pagas los asientos que compras, aunque alguno quede libre', 'Con 5 asientos pagas lo mismo que con 4'],
  accion: { texto: 'Prueba gratis 14 días', href: '#', extra: { 'data-team-checkout': true } },
})}</div>
<div data-galeria="ShopifyPlanesB">${shopifyPlanes('anual')}</div>
<div data-galeria="ShopifyPlanesBMovil">${shopifyPlanes('mensual')}</div>
<div data-galeria="ShopifyPlanesPortada">${tablaTramos({
  id: 'planes-portada', titulo: 'Precios sencillos', subtitulo: 'Empieza con una prueba gratuita de 14 días. Sin tarjeta de crédito para comenzar.',
  periodo: 'mensual', etiqueta: 'Planes según el alcance: instancias de Odoo y tiendas Shopify', etiquetaNombre: 'Plan',
  columnas: ['', 'Alcance', 'Mensual'],
  tramos: [
    shopify('Starter', null, 'Para una tienda Shopify sobre una instancia de Odoo', '1 instancia de Odoo + 1 tienda Shopify', '$19', '$190', '$228'),
    shopify('Growth', 'Más popular', 'Para varias tiendas Shopify sobre una instancia de Odoo', '1 instancia de Odoo + tiendas Shopify ilimitadas', '$39', '$390', '$468', true),
    shopify('Agency', null, 'Para partners y agencias que gestionan muchos clientes', 'Instancias de Odoo + tiendas Shopify ilimitadas', '$79', '$790', '$948'),
  ],
  accion: { texto: 'Iniciar prueba gratuita', href: '#' },
  notaTarjeta: 'Todos los planes desbloquean la extensión completa y cubren a todo tu equipo — sin límite por usuario. Los planes solo se diferencian por el alcance: cuántas instancias de Odoo y tiendas Shopify cubren.',
  frase: html`¿Tienes dudas sobre los planes? <a href="#">Ver precios</a> o <a href="#">contáctanos</a>`,
})}</div>
</main>`;
