// Galería: la portada de Shopify como se construirá (S37Portada y S37PortadaMovil, spec 037; hero B, planes B y
// movimiento de ShopifyMov), montada con las piezas de la 1.3.0: escenarioShopify con su tapa mv-cubre, tarjetas con
// columnas de texto, pasos en tres columnas y tablaTramos de periodo fijo. Textos de la web de hoy, en español; las
// capturas son las construidas del 18-dic (sh2-*.png de las maquetas, aquí sin el 2, como en la web).
import {
  html, cls, barraGlobal, barraProducto, barraFlotante, cabecera, hero, escenarioShopify, tarjetas, pasos, bloqueNegro,
  tablaTramos, preguntas, cierre, pie,
} from '../../src/piezas/index.js';

export const ruta = 'portada-shopify.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · portada de Shopify', descripcion: 'La portada de Shopify con las piezas de la 1.3.0.' });

const ir = (texto, href = '#') => ({ texto, href });
const PRUEBA = 'Iniciar prueba gratuita';
const PLANES = [
  ['Starter', null, 'Para una tienda Shopify sobre una instancia de Odoo', '1 instancia de Odoo + 1 tienda Shopify', '$19'],
  ['Growth', 'Más popular', 'Para varias tiendas Shopify sobre una instancia de Odoo', '1 instancia de Odoo + tiendas Shopify ilimitadas', '$39', true],
  ['Agency', null, 'Para partners y agencias que gestionan muchos clientes', 'Instancias de Odoo + tiendas Shopify ilimitadas', '$79'],
];

export function cuerpo({ imagen }) {
  const captura = (src, alt) => imagen({ src, ancho: 360, alt, claseImg: cls('captura', 'mv-c mv-d2') });
  return html`${cabecera({
    flotante: barraFlotante({ nombre: 'Integración con Shopify', href: '#', secundario: ir('Precios', '#precios'), accion: ir('Obtener extensión') }),
    global: barraGlobal({
      marca: ir('IntegrationNode'), productos: [ir('Gmail'), { ...ir('Shopify'), actual: true }, ir('Outlook')], servicios: ir('Servicios'),
      menu: { abrir: 'Abrir el menú', cerrar: 'Cerrar el menú', volver: 'Volver al menú', etiqueta: 'Menú' },
    }),
    producto: barraProducto({
      nombre: 'Integración con Shopify', href: '#', etiquetaSecciones: 'Secciones',
      secciones: [ir('Funciones', '#funciones'), ir('Precios', '#precios'), ir('Guía de usuario'), ir('Blog')],
      accion: { texto: 'Obtener extensión', corto: 'Obtener', href: '#' },
    }),
  })}
<main>
<div data-galeria="ShopifyHeroB">${hero({
    titulo: 'Detecta discrepancias entre pedidos de Odoo y Shopify de un vistazo',
    subtitulo: 'Abre cualquier pedido y comprueba al instante si Odoo y Shopify coinciden — campo a campo, con un veredicto claro y un desglose de discrepancias. Solo lectura, sin configuración.',
    accion: ir('Obtener extensión'), secundario: ir('Saber más', '#funciones'),
    lineas: [['Odoo 14 – 19+ · Community y Enterprise', 'Online (*.odoo.com) · Odoo.sh'], ['Prueba gratuita de 14 días', 'Sin tarjeta de crédito para comenzar']],
    escenario: escenarioShopify({
      imagen,
      pedido: { src: 'sh-pedido.png', alt: 'Un pedido de venta en Odoo: cliente y líneas del pedido' },
      panel: { src: 'sh-panel.png', alt: 'El panel Odoo ⇄ Shopify sobre el pedido: importes, facturación y entrega en Shopify y en Odoo, con una línea marcada como discrepancia' },
    }),
    claseEscenario: 'escenario--shopify',
  })}</div>
<div data-galeria="ShopifyFunciones">${tarjetas({
    id: 'funciones', titulo: 'Funciones principales',
    ancha: { titulo: 'Veredicto instantáneo del pedido', texto: 'Abre un pedido en Odoo o Shopify y el panel aparece con un veredicto global — coincidencia o discrepancia — antes de que termines de leer la página.', imagen: captura('sh-shopify.png', 'El panel de comparación abierto desde un pedido de Shopify: importes, facturación y estado, con cada valor de Odoo marcado') },
    medias: [
      { titulo: 'Desglose campo a campo', texto: 'Totales, impuestos, cantidades, líneas de pedido y direcciones comparados uno a uno, con cada discrepancia identificada y explicada.', imagen: captura('sh-desglose.png', 'Facturación y entrega línea a línea en Shopify y en Odoo; la última línea de entrega no coincide') },
      { titulo: 'Veredicto basado en lo facturado', texto: 'Compara el pedido actual de Shopify contra el importe neto facturado de Odoo (facturas menos reembolsos) — no el pedido de venta congelado — para que las facturas parciales y los reembolsos no provoquen falsas alarmas.', imagen: captura('sh-facturado.png', 'El aviso «Este pedido se facturó» y los importes de Shopify frente a lo facturado en Odoo') },
    ],
    columnas: [
      ['Reembolsos y devoluciones en contexto', 'Los reembolsos, devoluciones y ediciones de pedido se muestran como contexto, nunca como discrepancias. Ves por qué difieren los números, no solo que difieren.'],
      ['Cero configuración', 'Detecta automáticamente tu instancia y base de datos de Odoo desde tu sesión activa. Sin instancias que registrar, sin claves API, sin página de opciones.'],
    ],
  })}</div>
<div data-galeria="ShopifyPasos">${pasos({
    variante: 'columnas', id: 'pasos', titulo: 'Cómo funciona',
    subtitulo: 'Listo en menos de un minuto — sin código, sin clave API, sin configuración',
    pasos: [
      ['Instala', 'Añade la extensión desde Chrome Web Store con un clic'],
      ['Abre un pedido', 'Abre cualquier pedido en Odoo o Shopify. Ya has iniciado sesión, así que no hay nada que configurar.'],
      ['Interpreta el veredicto', 'El panel aparece con un veredicto de coincidencia o discrepancia y un desglose campo a campo'],
    ],
    accion: ir(PRUEBA),
    notaAccion: 'Usa tu sesión existente de Odoo para detectar la instancia automáticamente. Si alguna vez caduca, la extensión te pide que vuelvas a iniciar sesión en Odoo — nada más que gestionar.',
  })}</div>
${bloqueNegro({ titulo: 'Solo lectura y seguro', texto: 'La extensión nunca crea, edita ni elimina nada en Odoo ni en Shopify. Solo lee — seguro en producción desde el primer día.', enlace: ir('Política de privacidad') })}
<div data-galeria="ShopifyPlanesPortada">${tablaTramos({
    id: 'precios', titulo: 'Precios sencillos', subtitulo: 'Empieza con una prueba gratuita de 14 días. Sin tarjeta de crédito para comenzar.',
    periodo: 'mensual', etiqueta: 'Planes según el alcance: instancias de Odoo y tiendas Shopify', etiquetaNombre: 'Plan',
    columnas: ['', 'Alcance', 'Mensual'],
    tramos: PLANES.map(([nombre, insignia, descripcion, alcance, importe, destacado]) => ({ nombre, insignia, descripcion, alcance, destacado, mensual: { importe, per: '/mes' } })),
    accion: ir(PRUEBA),
    notaTarjeta: 'Todos los planes desbloquean la extensión completa y cubren a todo tu equipo — sin límite por usuario. Los planes solo se diferencian por el alcance: cuántas instancias de Odoo y tiendas Shopify cubren.',
    frase: html`¿Tienes dudas sobre los planes? <a href="#">Ver precios</a> o <a href="#">contáctanos</a>`,
  })}</div>
${preguntas({ titulo: 'Preguntas frecuentes', items: [
    ['¿Qué hace Odoo–Shopify Order Check?', 'Cuando abres un pedido en Odoo o Shopify, la extensión compara ambos sistemas campo a campo — totales, impuestos, cantidades, líneas de pedido y direcciones — y muestra un veredicto global de coincidencia o discrepancia con un desglose de las diferencias.'],
    ['¿Modifica algo en Odoo o Shopify?', 'No. La extensión es estrictamente de solo lectura. Nunca crea, edita ni elimina datos en ninguno de los sistemas — solo lee, por lo que es seguro usarla en producción.'],
    ['¿Necesito configurar algo?', 'No. La extensión detecta automáticamente tu instancia y base de datos de Odoo desde tu sesión activa. No hay instancias que registrar, ni claves API, ni página de opciones.'],
    ['¿Hay una prueba gratuita?', 'Sí. Cada instalación incluye una prueba gratuita de 14 días con toda la funcionalidad.'],
  ] })}
${cierre({ titulo: '¿Listo para dejar de perseguir discrepancias en pedidos?', subtitulo: 'Inicia tu prueba gratuita de 14 días y ve Odoo y Shopify lado a lado. Elige Starter, Growth o Agency cuando estés listo.', accion: ir(PRUEBA), secundario: ir('Ver precios', '#precios') })}
</main>
${pie({
    marca: 'IntegrationNode',
    legal: ['Creado por OdooIntegrations Team', 'No afiliado con Odoo S.A. ni con Shopify Inc. Odoo es una marca registrada de Odoo S.A.; Shopify es una marca registrada de Shopify Inc.'],
    columnas: [
      { titulo: 'Productos', enlaces: [ir('Integración con Gmail'), ir('Integración con Shopify'), ir('Outlook (lista de espera)')] },
      { titulo: 'Shopify', enlaces: [ir('Precios'), ir('Guía de usuario'), ir('Blog'), ir('Historial de cambios'), ir('Política de privacidad'), ir('Soporte')] },
      { titulo: 'IntegrationNode', enlaces: [ir('Servicios de consultoría')] },
    ],
    copia: '© 2026 IntegrationNode',
  })}`;
}
