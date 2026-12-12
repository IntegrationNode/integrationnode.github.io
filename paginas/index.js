// Portada del hub (tableros Hub y HubMovil, spec 124): el titular de la marca (HubTitA), Gmail y Shopify en una rejilla
// de dos con la captura de su panel (HubProdB) y la tira de Outlook, Servicios en el bloque negro y el pie común.
import { html } from '@integrationnode/ui/html';
import { productosHub, bloqueNegro } from '@integrationnode/ui/piezas';
import { urlDe } from '@integrationnode/ui/sitios';
import { cabeceraHub, pieHub, tienda, enlaceHub } from '../sitio/marco.js';
import { metaDe } from '../sitio/cabecera-head.js';

export const ruta = 'index.html';
export const sistema = true;
export const prioridad = '1.0';
// Sin precargar Inter (ui 1.2.0): así la captura de Gmail, que en móvil es lo más grande al cargar, no espera detrás de
// la letra; el titular se pinta antes con «Inter Respaldo» (SC-005: LCP de 500 a 484 ms en el móvil lento del arnés).
export const precargarFuente = false;

export const meta = (t, ctx) => metaDe(ctx, {}, {
  titulo: t('meta.index.title'), descripcion: t('meta.index.description'),
  ogTitulo: t('meta.index.ogTitle'), ogDescripcion: t('meta.index.ogDescription'),
});

export function cuerpo(ctx) {
  const { t, idioma, imagen } = ctx;
  // En móvil, la captura de Gmail se ve al cargar y es lo más grande de la pantalla (el LCP): sin carga diferida y con
  // prioridad. La de Shopify queda bajo el pliegue.
  const captura = (src, ancho, alt, prioridad = false) => imagen({ src, ancho, alt, prioridad, claseImg: 'producto-hub__captura' });
  return html`${cabeceraHub(ctx, { pagina: 'portada' })}
<main>${productosHub({
    titular: { titulo: t('hero.title'), texto: t('hero.subtitle') },
    productos: [
      {
        titulo: t('nav.productGmail'), texto: t('products.gmailDesc'),
        accion: { texto: t('nav.install'), href: tienda('gmail', 'hub_gmail') },
        enlace: { texto: t('products.learnMore'), href: urlDe('gmail', '', idioma, { relativa: true }) },
        imagen: captura('panel-gmail.png', 320, t('products.gmailAlt'), true),
      },
      {
        titulo: t('nav.productShopify'), texto: t('products.shopifyDesc'),
        accion: { texto: t('products.getExtension'), href: tienda('shopify', 'hub_shopify') },
        enlace: { texto: t('products.learnMore'), href: urlDe('shopify', '', idioma, { relativa: true }) },
        imagen: captura('panel-shopify.png', 440, t('products.shopifyAlt')),
      },
    ],
    tira: { titulo: t('outlook.title'), texto: t('outlook.desc'), accion: { texto: t('outlook.cta'), href: urlDe('outlook', '', idioma, { src: 'home', relativa: true }) } },
  })}
${bloqueNegro({ titulo: t('consulting.title'), texto: t('consulting.desc'), enlace: { texto: t('consulting.cta'), href: enlaceHub('services/', idioma, { src: 'hub' }) } })}</main>
${pieHub(ctx, { pagina: 'portada' })}`;
}
