// La barra global y el pie del hub (spec 124, research R5–R7, contracts/pagina-hub.md), con las piezas del paquete y
// los textos de locales/. El hub no es un producto: solo barra global (Outlook añade su barra de producto en su
// página). Enlaces del propio hub, relativos; a los otros sitios, con urlDe(). Autoenlaces sin ?src=: en Outlook y su
// gracias, «Outlook» y el pie sin el enlace a Outlook; en Servicios y su gracias, «Servicios» (contrato, inv. 3).
import { html } from '@integrationnode/ui/html';
import { barraGlobal, cabecera, pie } from '@integrationnode/ui/piezas';
import { urlDe } from '@integrationnode/ui/sitios';
import { NOMBRES } from './prefijo.js';

/** El correo de contacto. En el texto, con un corte posible antes de la «@»: a 320 px se partía en «…@gmail.c» / «om». */
export const CORREO = 'odoointegrations.team@gmail.com';
export const enlaceCorreo = () => html`<a href="mailto:${CORREO}">odoointegrations.team<wbr>@gmail.com</a>`;

const TIENDAS = {
  gmail: 'https://chromewebstore.google.com/detail/hfnfieecjinfkhbhpoigfnnddpfoeomm/',
  shopify: 'https://chromewebstore.google.com/detail/chemgagmpiackpmhclekpacpfjmffbei/',
};
/** Las UTM del hub (docs/producto/utm-scheme.md): landing / web / hub, y el utm_content del botón. */
export const UTM_HUB = { source: 'landing', medium: 'web', campaign: 'hub' };

/** El enlace a la ficha de una extensión en la Chrome Web Store con las UTM del hub. */
export function tienda(producto, content, { source, medium, campaign } = UTM_HUB) {
  const q = new URLSearchParams({ utm_source: source, utm_medium: medium, utm_campaign: campaign, utm_content: content });
  return `${TIENDAS[producto]}?${q}`;
}

/** Un enlace del propio hub, relativo (/es/services/…). */
export const enlaceHub = (ruta, idioma, opciones = {}) => urlDe('hub', ruta, idioma, { ...opciones, relativa: true });

/** La página en la que se está: 'portada' | 'servicios' | 'outlook'. */
const enOutlook = (pagina) => pagina === 'outlook';

/** La barra global del hub; `producto` es la barra de producto de Outlook, si la lleva. */
export function cabeceraHub(ctx, { pagina, producto = '', flotante = '' } = {}) {
  const { t, idioma } = ctx;
  const nombre = NOMBRES[idioma];
  const global = barraGlobal({
    marca: { texto: t('nav.brandHome'), href: enlaceHub('', idioma) },
    productos: [
      // Los nombres de producto a secas (Portada elegida): son marcas, iguales en los 8 idiomas.
      { texto: 'Gmail', href: urlDe('gmail', '', idioma, { relativa: true }) },
      { texto: 'Shopify', href: urlDe('shopify', '', idioma, { relativa: true }) },
      enOutlook(pagina)
        ? { texto: t('nav.outlook'), href: urlDe('outlook', '', idioma, { relativa: true }), actual: true }
        : { texto: t('nav.outlook'), href: urlDe('outlook', '', idioma, { src: 'menu', relativa: true }) },
    ],
    servicios: pagina === 'servicios'
      ? { texto: t('nav.services'), href: enlaceHub('services/', idioma), actual: true }
      : { texto: t('nav.services'), href: enOutlook(pagina) ? enlaceHub('services/', idioma) : enlaceHub('services/', idioma, { src: 'hub' }) },
    // Sin selector en las páginas de un solo idioma (Outlook y su gracias, research R6; ui 1.3.0).
    idioma: ctx.idiomas.length < 2 ? undefined : {
      // El nombre accesible empieza por lo que se ve («ES»), como pide axe (label-content-name-mismatch).
      texto: t('nav.currentLang'), etiqueta: `${t('nav.currentLang')} · ${t('nav.langLabel', { lang: nombre })}`, nombre,
      opciones: ctx.idiomas.map((l) => ({ idioma: l, texto: NOMBRES[l], href: ctx.enlaceIdioma(l), actual: l === idioma })),
    },
    menu: { abrir: t('nav.menuOpen'), cerrar: t('nav.menuClose'), volver: t('nav.menuBack'), etiqueta: t('nav.menu') },
  });
  // «Saltar al contenido»: el primer enlace de la página, a <main id="contenido"> (lo pone el documento del paquete).
  const saltar = html`<a class="saltar" href="#contenido">${t('nav.skipToContent')}</a>`;
  return html`${saltar}${cabecera({ global, producto, flotante })}`;
}

/** El pie común (Portada elegida y tableros del hub). En Servicios, el aviso de no afiliación incluye a Emipro. */
export function pieHub(ctx, { pagina } = {}) {
  const { t, idioma } = ctx;
  const legal = pagina === 'servicios' ? t('footer.notAffiliatedServices') : t('footer.notAffiliated');
  const productos = [
    { texto: t('nav.productGmail'), href: urlDe('gmail', '', idioma, { relativa: true }) },
    { texto: t('nav.productShopify'), href: urlDe('shopify', '', idioma, { relativa: true }) },
    ...(enOutlook(pagina) ? [] : [{ texto: t('footer.outlookWaitlist'), href: urlDe('outlook', '', idioma, { src: 'home', relativa: true }) }]),
  ];
  return pie({
    marca: t('nav.brandHome'),
    // Dos líneas bajo la marca (tableros Hub, Servicios y Outlook; ui 1.3.0).
    legal: [`${t('footer.builtBy')} OdooIntegrations Team`, `${legal} ${t('footer.trademarks')}`],
    columnas: [
      { titulo: t('nav.productsLabel'), enlaces: productos },
      { titulo: t('nav.brandHome'), enlaces: [
        { texto: t('footer.consultingServices'), href: pagina === 'servicios' ? enlaceHub('services/', idioma) : enlaceHub('services/', idioma, enOutlook(pagina) ? {} : { src: 'hub' }) },
        { texto: t('footer.privacy'), href: `${urlDe('gmail', 'privacy.html', idioma, { relativa: true })}#website-forms` },
        { texto: 'odoointegrations.team@gmail.com', href: 'mailto:odoointegrations.team@gmail.com' },
      ] },
    ],
    copia: t('footer.copyright'),
  });
}
