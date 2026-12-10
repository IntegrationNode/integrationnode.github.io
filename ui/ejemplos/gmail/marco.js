// Barra global y pie de los ejemplos, con las piezas del paquete (como harán el hub y Gmail).
import { barraGlobal, barraProducto, cabecera, pie } from '@integrationnode/ui/piezas';
import { urlDe } from '@integrationnode/ui/sitios';

const NOMBRES = { en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français' };

export function marco(ctx, { sitio, producto }) {
  const { t, idioma } = ctx;
  const src = sitio === 'hub' ? 'hub' : 'gmail';
  const global = barraGlobal({
    marca: { texto: 'IntegrationNode', href: urlDe('hub', '', idioma) },
    productos: [
      { texto: 'Gmail', href: urlDe('gmail', '', idioma), actual: sitio === 'gmail' },
      { texto: 'Shopify', href: urlDe('shopify', '', idioma), actual: sitio === 'shopify' },
      { texto: 'Outlook', href: urlDe('outlook', '', idioma, { src: 'menu' }) },
    ],
    servicios: { texto: t('nav.servicios'), href: urlDe('hub', 'services/', idioma, { src }) },
    idioma: { texto: idioma.toUpperCase(), etiqueta: `${t('nav.idioma')}: ${NOMBRES[idioma]}`, nombre: NOMBRES[idioma], opciones: ctx.idiomas.map((l) => ({ idioma: l, texto: NOMBRES[l], href: ctx.enlaceIdioma(l), actual: l === idioma })) },
    menu: { abrir: t('nav.abrir'), cerrar: t('nav.cerrar'), volver: t('nav.volver'), etiqueta: t('nav.menu') },
  });
  const barra = producto ? barraProducto({ ...producto, etiquetaSecciones: t('nav.secciones') }) : '';
  const p = pie({
    marca: 'IntegrationNode', legal: t('pie.legal'), copia: '© 2026 IntegrationNode',
    columnas: [{ titulo: t('pie.productos'), enlaces: [{ texto: 'Gmail', href: urlDe('gmail', '', idioma) }, { texto: 'Outlook', href: urlDe('outlook', '', idioma, { src: 'home' }) }] }],
  });
  return { cabecera: cabecera({ global, producto: barra }), pie: p };
}
