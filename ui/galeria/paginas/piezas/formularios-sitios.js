// Galería: los formularios de Servicios (hub), la lista de espera de Outlook y «Informa de tu conector» (guía de
// Shopify) en los estados de «Estados que faltaban» (Serv*, Out*, Con*): reposo, faltan, enviando, error de red y
// gracias; el foco se ve al enfocar un campo. Los mensajes de error y «Enviando…» que hoy no existen en los
// sitios son los propuestos en los tableros ([FALTA]); los datos de ejemplo son inventados, como allí. El
// «Gracias» de Outlook es su propia página: piezas/gracias.html.
import { html, raw } from '../../../src/piezas/index.js';
import { formulario } from '../../../src/piezas/formulario.js';

export const ruta = 'piezas/formularios-sitios.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · formularios de los sitios', descripcion: 'Servicios, lista de espera de Outlook e «Informa de tu conector» en sus estados.' });

const CORREO = raw('<a href="mailto:odoointegrations.team@gmail.com">odoointegrations.team@gmail.com</a>');

// [prefijo, estado, valores rellenos]
const ESTADOS = [['rep', undefined, false], ['fal', 'faltan', false], ['env', 'enviando', true], ['red', 'error', true], ['gra', 'gracias', true]];

const servicios = (p, estado, lleno) => formulario({
  id: `${p}-cf`, variante: 'contacto', graciasCentrado: true, estado,
  campos: [
    { tipo: 'texto', id: `${p}-cf-name`, nombre: 'name', etiqueta: 'Nombre', obligatorio: true, autocompletar: 'name', error: 'Escribe tu nombre.' },
    { tipo: 'texto', id: `${p}-cf-email`, nombre: 'email', etiqueta: 'Correo electrónico', obligatorio: true, tipoInput: 'email', autocompletar: 'email', error: 'Escribe un correo válido, como nombre@empresa.com.' },
    { tipo: 'area', id: `${p}-cf-need`, nombre: 'need', etiqueta: '¿Qué necesitas?', obligatorio: true, filas: 5, error: 'Cuéntanos qué necesitas.', placeholder: 'Ej.: hace dos semanas nuestros pedidos de Shopify dejaron de importarse en Odoo…' },
  ],
  enviar: { texto: 'Enviar', enviando: 'Enviando…' },
  errorRed: html`Hubo un problema al enviar tu mensaje. Escríbenos directamente a ${CORREO}.`,
  gracias: { titulo: 'Gracias — tu mensaje ha llegado', texto: html`Te respondemos en breve a la dirección que nos diste. Si es urgente, escribe a ${CORREO}.` },
  valores: lleno ? { [`${p}-cf-name`]: 'Marta Ruiz', [`${p}-cf-email`]: 'marta@tiendaverde.es', [`${p}-cf-need`]: 'Desde la semana pasada, los pedidos pagados con PayPal no se importan en Odoo.' }
    : estado === 'faltan' ? { [`${p}-cf-email`]: 'marta@tiendaverde' } : {},
  errores: estado === 'faltan' ? { [`${p}-cf-name`]: true, [`${p}-cf-email`]: true, [`${p}-cf-need`]: true } : {},
});

const outlook = (p, estado, lleno) => formulario({
  id: `${p}-wl`, variante: 'lista', estado,
  campos: [
    { tipo: 'texto', id: `${p}-wl-email`, nombre: 'email', etiqueta: 'Work email', obligatorio: true, tipoInput: 'email', autocompletar: 'email', placeholder: 'you@company.com', error: 'Enter a valid work email, like you@company.com.' },
    { tipo: 'tarjetas', id: `${p}-wl-use`, nombre: 'outlook_use', etiqueta: 'How do you use Outlook?', obligatorio: true, error: 'Choose how you use Outlook.', opciones: [
      { valor: 'web', texto: 'In the browser', detalle: 'Outlook on the web, at outlook.office.com or outlook.live.com' },
      { valor: 'desktop', texto: 'Desktop app', detalle: 'Including the new Outlook for Windows and Outlook for Mac' },
      { valor: 'both', texto: 'Both' },
    ] },
    { tipo: 'pildoras', id: `${p}-wl-size`, nombre: 'team_size', etiqueta: 'How many people at your company use Outlook with Odoo?', obligatorio: true, sinMarca: true, error: 'Choose how many people.',
      opciones: [['1', 'Just me'], ['2-5', '2–5'], ['6-20', '6–20'], ['20+', 'More than 20']].map(([valor, texto]) => ({ valor, texto })) },
  ],
  enviar: { texto: 'Join the waitlist', enviando: 'Sending…' },
  errorRed: html`We couldn't add you to the list. Please try again, or write to ${CORREO}.`,
  nota: html`We'll use your email only to tell you about the Outlook version, and delete it if we don't build it. See our <a href="#">privacy policy</a>.`,
  valores: lleno ? { [`${p}-wl-email`]: 'alex@brightlane.co', outlook_use: 'web', team_size: '2-5' } : estado === 'faltan' ? { [`${p}-wl-email`]: 'alex@brightlane' } : {},
  errores: estado === 'faltan' ? { [`${p}-wl-email`]: true, [`${p}-wl-use`]: true, [`${p}-wl-size`]: true } : {},
});

const conector = (p, estado, lleno) => formulario({
  id: `${p}-rc`, variante: 'guia', estado,
  campos: [
    { tipo: 'texto', id: `${p}-rc-name`, nombre: 'name', etiqueta: 'Nombre', obligatorio: true, autocompletar: 'name', error: 'Escribe tu nombre.' },
    { tipo: 'texto', id: `${p}-rc-email`, nombre: 'email', etiqueta: 'Correo electrónico', obligatorio: true, tipoInput: 'email', autocompletar: 'email', error: 'Escribe un correo válido, como nombre@empresa.com.' },
    { tipo: 'area', id: `${p}-rc-connector`, nombre: 'connector', etiqueta: '¿Qué conector usas?', obligatorio: true, filas: 5, error: 'Cuéntanos qué conector usas.',
      pista: 'Ejemplo: un módulo a medida que hizo nuestro integrador; el id del pedido de Shopify está en x_shopify_ref…' },
  ],
  enviar: { texto: 'Enviar', enviando: 'Enviando…' },
  errorRed: html`Algo salió mal al enviar tu mensaje. Escríbenos directamente a ${CORREO}.`,
  gracias: { titulo: 'Gracias — ya lo tenemos.', texto: 'Te responderemos en breve.' },
  valores: lleno ? { [`${p}-rc-name`]: 'Marta Ruiz', [`${p}-rc-email`]: 'marta@tiendaverde.es', [`${p}-rc-connector`]: 'Un módulo de Webkul (shopify_odoo_connector) en Odoo 17, en Odoo.sh. El id del pedido va en el campo Referencia del cliente.' }
    : estado === 'faltan' ? { [`${p}-rc-email`]: 'marta@tiendaverde' } : {},
  errores: estado === 'faltan' ? { [`${p}-rc-name`]: true, [`${p}-rc-email`]: true, [`${p}-rc-connector`]: true } : {},
});

const seccion = (nombre, contenido) => html`<section class="seccion seccion--gris seccion--centrada" data-galeria="${nombre}" aria-label="${nombre}"><div class="contenedor contenedor--texto">${contenido}</div></section>`;

export const cuerpo = () => html`<main><h1 class="sr-only">Galería · formularios de los sitios</h1>
${ESTADOS.map(([p, estado, lleno]) => seccion(`Serv-${p}`, html`<h2 class="titulo-seccion">Cuéntanos qué no cuadra</h2>${servicios(p, estado, lleno)}`))}
${ESTADOS.filter(([, e]) => e !== 'gracias').map(([p, estado, lleno]) => seccion(`Out-${p}`, html`<h2 class="titulo-seccion">Join the waitlist</h2>${outlook(p, estado, lleno)}`))}
${ESTADOS.map(([p, estado, lleno]) => html`<section class="seccion" data-galeria="Con-${p}" aria-label="Con-${p}"><div class="contenedor contenedor--texto prosa"><h2>Informa de tu conector</h2></div><div class="contenedor contenedor--texto">${conector(p, estado, lleno)}</div></section>`)}
</main>`;
