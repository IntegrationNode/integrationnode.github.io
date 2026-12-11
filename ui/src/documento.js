// El documento HTML completo de una página: <head> con SEO, idiomas, recursos y la cabecera del sitio, y el
// cuerpo que devuelven sus piezas. contracts/paquete.md y contracts/piezas.md (pieza `documento`).
import { html, raw, attrs } from './html.js';

// JSON-LD dentro de <script>: JSON.stringify y «<» escapado, para que un texto con </script> no cierre el
// bloque. Interpolado con html`` saldría con &quot; y roto sin ningún error.
export const jsonLd = (obj) => raw(JSON.stringify(obj).replace(/</g, '\\u003c'));

// El respaldo del movimiento solo se descarga sin disparadores de desplazamiento (R7).
const cargaRespaldo = (src) => raw(`<script>if(!(window.CSS&&CSS.supports('animation-trigger: --t play-forwards')&&CSS.supports('timeline-trigger: --t view()'))){var s=document.createElement('script');s.src=${JSON.stringify(src)};document.head.appendChild(s)}</script>`);

// Sin JavaScript no hay script de precios que los enseñe: el <noscript> deja ver el precio escrito en el HTML (1.2.0).
// Si el script no llega (bloqueado, caído, con error), a los 4 s el CSS los enseña igual con el precio del HTML.
const ESTILO_PRECIOS = raw('<style id="regional-pricing-hide">[data-plan][data-price], [data-plan][data-anchor] { opacity: 0; animation: ui-precio-visible 0s 4s forwards; } @keyframes ui-precio-visible { to { opacity: 1; } }</style>\n<noscript><style>[data-plan][data-price], [data-plan][data-anchor] { opacity: 1 !important; }</style></noscript>');

const metas = (prefijo, atributo, o = {}) => Object.entries(o).filter(([, v]) => v != null)
  .map(([k, v]) => html`<meta${attrs({ [atributo]: `${prefijo}:${k}`, content: v })}>`);

/**
 * documento({ idioma, pagina, meta, alternos, xDefault, canonical, indexar, cabecera, precios,
 *             recursos: { css, fuente, movimiento, interaccion }, scripts, interaccion, cuerpo })
 * meta: { titulo, descripcion, robots, og, twitter, article, jsonld: [objetos] }; `robots` (1.2.0), si viene, es la
 * única etiqueta robots de la página (en lugar del noindex de `indexar: false`).
 */
/** El primer <main> sin id recibe id="contenido": el destino del enlace «Saltar al contenido» de cada sitio (1.2.0). */
const conDestino = (cuerpo) => raw(String(cuerpo).replace(/<main(?![^>]*\sid=)/, '<main id="contenido"'));

export function documento(o) {
  const m = o.meta || {};
  return html`<!DOCTYPE html>
<html lang="${o.idioma}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${m.titulo}</title>
${m.descripcion ? html`<meta name="description" content="${m.descripcion}">` : ''}
${m.robots ? html`<meta name="robots" content="${m.robots}">` : o.indexar === false ? raw('<meta name="robots" content="noindex">') : ''}
<link rel="canonical" href="${o.canonical}">
${(o.alternos || []).map((a) => html`<link rel="alternate" hreflang="${a.idioma}" href="${a.url}">`)}
${o.xDefault ? html`<link rel="alternate" hreflang="x-default" href="${o.xDefault}">` : ''}
${metas('og', 'property', m.og)}
${metas('twitter', 'name', m.twitter)}
${metas('article', 'property', m.article)}
${(m.jsonld || []).map((j) => html`<script type="application/ld+json">${jsonLd(j)}</script>`)}
${raw(o.cabecera || '')}
${o.precios ? ESTILO_PRECIOS : ''}
<link rel="stylesheet" href="${o.recursos.css}">
${o.precargarFuente === false ? '' : html`<link rel="preload" href="${o.recursos.fuente}" as="font" type="font/woff2" crossorigin>`}
${cargaRespaldo(o.recursos.movimiento)}
${o.interaccion ? html`<script defer src="${o.recursos.interaccion}"></script>` : ''}
${(o.scripts || []).map((s) => html`<script defer src="${s}"></script>`)}
</head>
<body data-pagina="${o.pagina}">
${conDestino(o.cuerpo)}
</body>
</html>
`;
}
