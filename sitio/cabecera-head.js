// Lo propio del hub en el <head> (spec 124, research R3): la `cabecera` que recibe construirSitio (GA4, el favicon y
// lo que añada la página con su `cabecera`) y `metaDe`, el ayudante de meta() con los og:* y twitter:* de hoy.
// No se copia el de Gmail: aquel pone robots «index, follow» por defecto (taparía el noindex de las gracias), carga
// Ahrefs (el hub no lo tiene) y usa la imagen OG de Gmail.
import { html, raw } from '@integrationnode/ui/html';
import { prefijo } from './prefijo.js';

const SITE_NAME = 'IntegrationNode';
const OG_IMAGE = 'https://integrationnode.com/favicon.png';

const MEDICION = raw(`<script async src="https://www.googletagmanager.com/gtag/js?id=G-0YPS5MV3D6"></script>
<script>window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', 'G-0YPS5MV3D6');</script>`);

/** La cabecera del sitio para construirSitio: (datos) => cadena. */
export function cabeceraSitio({ ctx, mod }) {
  const propia = typeof mod.cabecera === 'function' ? mod.cabecera(ctx) : mod.cabecera || '';
  return String(html`${MEDICION}
<meta name="color-scheme" content="light">
<link rel="icon" type="image/png" href="${prefijo(ctx)}favicon.png">
${raw(String(propia))}`);
}

/**
 * metaDe(ctx, mod, textos): el meta() de una página del hub. `textos`: { titulo, descripcion, ogTitulo,
 * ogDescripcion }. Las páginas que no se indexan (las de gracias) no llevan og:* ni twitter:*, como hoy; el robots
 * lo pone el documento del paquete con `indexar = false`.
 */
export function metaDe(ctx, mod, textos) {
  const compartir = mod.indexar === false ? {} : {
    og: {
      type: 'website', url: ctx.url, title: textos.ogTitulo || textos.titulo, description: textos.ogDescripcion || textos.descripcion,
      image: OG_IMAGE, site_name: SITE_NAME,
    },
    twitter: { card: 'summary' },
  };
  return { titulo: textos.titulo, descripcion: textos.descripcion, ...compartir };
}
