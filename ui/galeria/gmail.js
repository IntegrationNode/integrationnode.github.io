// Lo común de las páginas de Gmail en la galería: cabecera, pie y enlaces (como lo hará la spec 122/123).
import { barraGlobal, barraProducto, barraFlotante, cabecera, pie } from '../src/piezas/index.js';
import { urlDe } from '../src/sitios.js';

export const CWS = 'https://chromewebstore.google.com/detail/odoo-integration-for-gmail/';
const NOMBRES = { es: 'Español', de: 'Deutsch', en: 'English' };

export function cabeceraGmail(ctx, { flotante = true } = {}) {
  const { t, idioma } = ctx;
  const global = barraGlobal({
    marca: { texto: t('nav.brand'), href: urlDe('hub', '', idioma) },
    productos: [
      { texto: t('nav.gmail'), href: urlDe('gmail', '', idioma), actual: true },
      { texto: t('nav.shopify'), href: urlDe('shopify', '', idioma) },
      { texto: t('nav.outlook'), href: urlDe('outlook', '', idioma, { src: 'menu' }) },
    ],
    servicios: { texto: t('nav.services'), href: urlDe('hub', 'services/', idioma, { src: 'gmail' }) },
    idioma: { texto: t('nav.lang'), etiqueta: NOMBRES[idioma], opciones: ctx.idiomas.map((l) => ({ idioma: l, texto: NOMBRES[l], href: ctx.enlaceIdioma(l), actual: l === idioma })) },
    menu: { abrir: t('nav.menuOpen'), cerrar: t('nav.menuOpen') },
  });
  const producto = barraProducto({
    nombre: t('nav.product'), href: ctx.enlace('portada.html'), etiquetaSecciones: t('nav.sections'),
    secciones: [
      { texto: t('nav.features'), href: '#funciones' }, { texto: t('nav.pricing'), href: '#precios' },
      { texto: t('nav.guide'), href: urlDe('gmail', 'user-guide.html', idioma) }, { texto: t('nav.blog'), href: urlDe('gmail', 'blog.html', idioma) },
    ],
    accion: { texto: t('nav.install'), href: CWS },
  });
  const barra = flotante ? barraFlotante({ nombre: t('nav.product'), href: '#', secundario: { texto: t('nav.pricing'), href: '#precios' }, accion: { texto: t('nav.install'), href: CWS } }) : '';
  return cabecera({ global, producto, flotante: barra });
}

export function pieGmail({ t, idioma }) {
  return pie({
    marca: t('nav.brand'), legal: t('footer.legal'), copia: t('footer.copy'),
    columnas: [
      { titulo: t('footer.products'), enlaces: [{ texto: t('footer.gmail'), href: urlDe('gmail', '', idioma) }, { texto: t('footer.shopify'), href: urlDe('shopify', '', idioma) }, { texto: t('footer.outlook'), href: urlDe('outlook', '', idioma, { src: 'home' }) }] },
      { titulo: t('footer.gmailCol'), enlaces: [{ texto: t('footer.pricing'), href: urlDe('gmail', 'pricing.html', idioma) }, { texto: t('footer.guide'), href: urlDe('gmail', 'user-guide.html', idioma) }, { texto: t('footer.changelog'), href: urlDe('gmail', 'changelog.html', idioma) }] },
      { titulo: t('footer.brandCol'), enlaces: [{ texto: t('footer.compare'), href: urlDe('gmail', 'comparison.html', idioma) }, { texto: t('footer.blog'), href: urlDe('gmail', 'blog.html', idioma) }, { texto: t('footer.privacy'), href: urlDe('gmail', 'privacy.html', idioma) }] },
    ],
  });
}
