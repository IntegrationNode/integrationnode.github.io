// Inventario de lo que no se ve y no puede cambiar al pasar el hub al build propio y al diseño nuevo (spec 124,
// research R1 y R7): el <head> de cada página e idioma, los destinos de sus enlaces (con su ?src=) y los campos de
// sus formularios. `node herramientas/inventario.js [ref]` lo saca de `ref` (por defecto `origin/main`, antes de migrar) con
// `git archive` y lo escribe en test/inventario/; test/hub.test.js lo vuelve a sacar del build y lo compara.
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { leer, buscar, attr, recorrer } from './comparar/normalizar.js';

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const DIR = join(RAIZ, 'test', 'inventario');
export const ORIGEN = 'https://integrationnode.com';
export const IDIOMAS_CARPETA = ['es', 'fr', 'de', 'it', 'pt', 'nl', 'pl'];
// Las 26 páginas del hub (research R1): tres rutas en los 8 idiomas y dos solo en inglés.
export const RUTAS = {
  'index.html': 'todos',
  'services/index.html': 'todos',
  'services/thanks/index.html': 'todos',
  'outlook-odoo/index.html': 'en',
  'outlook-odoo/thanks/index.html': 'en',
};
export const ficherosDe = () => Object.entries(RUTAS).flatMap(([ruta, idiomas]) => [
  ['en', ruta],
  ...(idiomas === 'todos' ? IDIOMAS_CARPETA.map((l) => [l, `${l}/${ruta}`]) : []),
].map(([idioma, fichero]) => ({ ruta, idioma, fichero })));

const texto = (n) => [...recorrer(n)].filter((x) => x.nodeName === '#text').map((x) => x.value).join('').trim();
const ordenado = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const urlDePagina = (fichero) => `${ORIGEN}/${fichero.replace(/index\.html$/, '')}`;

/** El <head> que importa de una página. */
export function cabeza(html) {
  const doc = leer(html);
  const metas = buscar(doc, (n) => n.tagName === 'meta');
  const grupo = (prefijo, clave) => ordenado(Object.fromEntries(metas
    .filter((m) => (attr(m, clave) || '').startsWith(`${prefijo}:`))
    .map((m) => [attr(m, clave), attr(m, 'content')])));
  const meta = (nombre) => metas.find((m) => attr(m, 'name') === nombre)?.attrs.find((a) => a.name === 'content')?.value ?? null;
  const enlaces = buscar(doc, (n) => n.tagName === 'link');
  const scripts = buscar(doc, (n) => n.tagName === 'script');
  const ga4 = scripts.map((s) => attr(s, 'src') || '').find((s) => s.includes('googletagmanager.com/gtag/js'));
  return {
    titulo: texto(buscar(doc, (n) => n.tagName === 'title')[0] || { childNodes: [] }) || null,
    descripcion: meta('description'),
    robots: meta('robots'),
    canonical: attr(enlaces.find((l) => attr(l, 'rel') === 'canonical') || {}, 'href') ?? null,
    hreflang: ordenado(Object.fromEntries(enlaces.filter((l) => attr(l, 'rel') === 'alternate' && attr(l, 'hreflang'))
      .map((l) => [attr(l, 'hreflang'), attr(l, 'href')]))),
    og: grupo('og', 'property'),
    twitter: grupo('twitter', 'name'),
    ga4: ga4 ? new URL(ga4).searchParams.get('id') : null,
    ahrefs: scripts.some((s) => (attr(s, 'src') || '').includes('analytics.ahrefs.com')),
  };
}

/**
 * Los destinos de los enlaces de una página, sin repetir y ordenados: las del dominio como ruta y consulta (absolutas
 * y relativas dan lo mismo), las de fuera como host y ruta; de las tiendas, también sus UTM. Los anclas de la propia
 * página (#…) y los mailto: no cuentan.
 */
export function destinos(html, fichero) {
  const base = urlDePagina(fichero);
  const set = new Set();
  for (const a of buscar(leer(html), (n) => n.tagName === 'a')) {
    const href = attr(a, 'href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:')) continue;
    let u;
    try { u = new URL(href, base); } catch { continue; }
    if (u.origin === ORIGEN) {
      if (u.pathname === new URL(base).pathname && !u.search) continue; // enlace a sí misma sin consulta
      set.add(`${u.pathname}${u.search}`);
    } else if (u.hostname === 'chromewebstore.google.com') {
      const q = u.searchParams;
      set.add(`${u.hostname}${u.pathname} ${['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map((k) => q.get(k) ?? '-').join('/')}`);
    } else {
      set.add(`${u.hostname}${u.pathname}`);
    }
  }
  return [...set].sort();
}

/** Los formularios: destino, método y campos (nombre, tipo, valor de los ocultos y de las opciones). */
export function formularios(html) {
  return buscar(leer(html), (n) => n.tagName === 'form').map((f) => ({
    action: attr(f, 'action') ?? null,
    method: (attr(f, 'method') || 'get').toLowerCase(),
    campos: buscar(f, (n) => ['input', 'textarea', 'select'].includes(n.tagName) && attr(n, 'name'))
      .map((n) => {
        const tipo = n.tagName === 'input' ? (attr(n, 'type') || 'text') : n.tagName;
        const conValor = ['hidden', 'radio', 'checkbox'].includes(tipo);
        return `${attr(n, 'name')} ${tipo}${conValor ? `=${attr(n, 'value') ?? ''}` : ''}`;
      })
      .sort(),
  }));
}

/** El inventario de una ruta: por idioma, su <head>, sus destinos y sus formularios. */
export function inventarioDe(raiz, ruta) {
  const idiomas = {};
  for (const { idioma, fichero } of ficherosDe().filter((f) => f.ruta === ruta)) {
    const html = readFileSync(join(raiz, fichero), 'utf8');
    idiomas[idioma] = { head: cabeza(html), destinos: destinos(html, fichero), formularios: formularios(html) };
  }
  return { ruta, idiomas: ordenado(idiomas), destinosNuevos: [], destinosRetirados: [], cambiosBuscados: {} };
}

export const ficheroDe = (ruta) => join(DIR, `${ruta.replace(/\/?index\.html$/, '').replace(/\//g, '__') || 'portada'}.json`);

/** El sitemap sin lastmod: cada <loc> con sus alternativas. */
export function sitemap(raiz) {
  const xml = readFileSync(join(raiz, 'sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, u]) => ({
    loc: u.match(/<loc>([^<]+)<\/loc>/)[1],
    alternos: [...u.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(([, l, h]) => `${l} ${h}`).sort(),
  })).sort((a, b) => a.loc.localeCompare(b.loc));
}

/** Una copia de `ref` en una carpeta temporal (git archive): el inventario se saca de lo publicado en esa versión. */
function extraer(ref) {
  const dir = mkdtempSync(join(tmpdir(), 'hub-inventario-'));
  execFileSync('sh', ['-c', `git archive ${ref} | tar -x -C '${dir}'`], { cwd: RAIZ });
  return dir;
}

export function grabar(ref = 'origin/main') {
  const raiz = extraer(ref);
  try {
    mkdirSync(DIR, { recursive: true });
    for (const ruta of Object.keys(RUTAS)) {
      const f = ficheroDe(ruta);
      // Lo anotado a mano (destinos nuevos o retirados, cambios buscados) se conserva al volver a grabar.
      const antes = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
      const nuevo = inventarioDe(raiz, ruta);
      if (antes) Object.assign(nuevo, { destinosNuevos: antes.destinosNuevos, destinosRetirados: antes.destinosRetirados, cambiosBuscados: antes.cambiosBuscados });
      writeFileSync(f, `${JSON.stringify(nuevo, null, 2)}\n`);
    }
    const ref7 = execFileSync('git', ['rev-parse', '--short', ref], { cwd: RAIZ }).toString().trim();
    writeFileSync(join(DIR, '_sitio.json'), `${JSON.stringify({ ref: ref7, paginas: ficherosDe().length, sitemap: sitemap(raiz) }, null, 2)}\n`);
    return { rutas: Object.keys(RUTAS).length, paginas: ficherosDe().length, ref: ref7 };
  } finally {
    rmSync(raiz, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = grabar(process.argv[2] || 'origin/main');
  console.log(`[inventario] ${r.paginas} páginas (${r.rutas} rutas) de ${r.ref} en ${relative(RAIZ, DIR)}/`);
}
