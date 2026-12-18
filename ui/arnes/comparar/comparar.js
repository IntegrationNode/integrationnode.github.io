// Comparar lo que construye el hub con lo publicado (spec 124, research R3). Del de la web de Gmail (spec 122) solo
// hace falta la comparación del sitemap, que usa el arnés (`raizAlDia`): las mismas URLs, alternativas, prioridad y
// frecuencia, y un lastmod válido. Lanzado a mano desde la raíz de un sitio, la hace contra el sitemap de su
// referencia (`referencia` de arnes.config.js) o de la rama que se le pase. En el paquete desde la spec 037 de Shopify.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITIO, cargarConfig } from '../config.js';

// Sitemap: conjunto de entradas por loc (alternativas, prioridad como texto, frecuencia); lastmod aparte.
export function entradasSitemap(xml) {
  const m = new Map();
  for (const [, cuerpo] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = cuerpo.match(/<loc>([^<]*)<\/loc>/)?.[1]?.trim();
    const alt = [...cuerpo.matchAll(/hreflang="([^"]+)"\s+href="([^"]+)"/g)].map(([, l, h]) => `${l}=${h}`).sort().join(' ');
    m.set(loc, {
      alt,
      prioridad: cuerpo.match(/<priority>([^<]*)<\/priority>/)?.[1]?.trim() ?? null,
      frecuencia: cuerpo.match(/<changefreq>([^<]*)<\/changefreq>/)?.[1]?.trim() ?? null,
      lastmod: cuerpo.match(/<lastmod>([^<]*)<\/lastmod>/)?.[1]?.trim() ?? null,
    });
  }
  return m;
}

/** Errores entre dos sitemaps; `ignorar` (['prioridad', 'frecuencia', 'alt']) son los cambios buscados del hub. */
export function compararSitemap(xmlViejo, xmlNuevo, { ignorar = [] } = {}) {
  const v = entradasSitemap(xmlViejo);
  const n = entradasSitemap(xmlNuevo);
  const errores = [];
  const lastmods = [];
  for (const loc of v.keys()) if (!n.has(loc)) errores.push(`falta ${loc}`);
  for (const [loc, e] of n) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.lastmod || '')) errores.push(`${loc}: sin lastmod válido (${e.lastmod})`);
    const a = v.get(loc);
    if (!a) { errores.push(`sobra ${loc}`); continue; }
    for (const k of ['alt', 'prioridad', 'frecuencia']) if (!ignorar.includes(k) && a[k] !== e[k]) errores.push(`${loc}: ${k} «${a[k]}» → «${e[k]}»`);
    if (a.lastmod !== e.lastmod) lastmods.push(`${loc}: ${a.lastmod} → ${e.lastmod}`);
  }
  return { errores, lastmods };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const raiz = SITIO;
  const ref = process.argv[2] || (await cargarConfig(raiz)).referencia;
  const viejo = execFileSync('git', ['show', `${ref}:sitemap.xml`], { cwd: raiz }).toString();
  const { errores, lastmods } = compararSitemap(viejo, readFileSync(join(raiz, 'sitemap.xml'), 'utf8'), { ignorar: ['prioridad'] });
  console.log(errores.length ? errores.join('\n') : `sitemap igual que ${ref} (salvo lastmod: ${lastmods.length} cambios)`);
  process.exit(errores.length ? 1 : 0);
}
