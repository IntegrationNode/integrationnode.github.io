// Build de un sitio (research R9, contracts/paquete.md): páginas × idiomas → HTML estático con las URLs de
// hoy, CSS y JS del sistema con huella, scripts del sitio sin huella, imágenes, sitemap. Sin red.
//
//   await construirSitio({ raiz, baseUrl, idiomas, ... })   desde el build.js de cada sitio
//   vigilar(raiz, script)                                    modo de desarrollo (--watch)
import {
  readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync, existsSync, statSync, watch,
} from 'node:fs';
import { join, dirname, basename, extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { cargarIdioma, crearT } from './i18n.js';
import { crearImagenes } from './imagen.js';
import { documento } from './documento.js';
import { raw } from './html.js';

const UI = join(dirname(fileURLToPath(import.meta.url)), '..'); // raíz del paquete

const HUECO_HOJA = '__hoja-del-sitio__';
const huella = (buf) => createHash('sha1').update(buf).digest('hex').slice(0, 8);
const minCss = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')
  .replace(/\s*([{};,>])\s*/g, '$1').replace(/:\s+/g, ':').replace(/;}/g, '}').trim();

// El CSS del sistema en orden: tokens, base, piezas (por nombre) y movimiento al final.
export function cssDelSistema() {
  const piezas = join(UI, 'css', 'piezas');
  const deLasPiezas = existsSync(piezas)
    ? readdirSync(piezas).filter((f) => f.endsWith('.css') && !f.startsWith('_')).sort().map((f) => join(piezas, f))
    : [];
  return [join(UI, 'css', 'tokens.css'), join(UI, 'css', 'base.css'), ...deLasPiezas, join(UI, 'css', 'movimiento.css')];
}

// 1.3.0: hoja por sitio. Una pieza se usa si alguno de sus selectores empieza por clases que están todas en el HTML
// del sitio (`.seccion.planes` pide las dos); las clases de más adentro (`.plan__lista .i-check`) no cuentan, porque
// las comparten varias piezas. Tokens, base y movimiento van siempre.
const PIEZA = /[\\/]css[\\/]piezas[\\/]([^\\/]+)\.css$/;
export function arranquesDe(css) {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g)]
    .filter((m) => !m[1].trim().startsWith('@'))
    .flatMap((m) => m[1].split(','))
    .map((sel) => sel.trim().replace(/^(:is\(|:where\()/, '').match(/^((?:\.-?[_a-zA-Z][\w-]*)+)/))
    .filter(Boolean)
    .map((m) => m[1].split('.').filter(Boolean));
}
export function piezaUsada(css, clases) {
  return arranquesDe(css).some((grupo) => grupo.every((c) => clases.has(c)));
}
const clasesDelHtml = (html, clases) => {
  for (const m of html.matchAll(/\bclass="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (c) clases.add(c);
  return clases;
};

function listar(dir, ext, base = dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return listar(p, ext, base);
    return f.endsWith(ext) ? [relative(base, p).split(sep).join('/')] : [];
  });
}

// Fecha del último commit que tocó alguno de los ficheros (como generate-sitemap.js); sin git, nada.
function ultimaFecha(raiz, ficheros) {
  if (!ficheros.length) return null;
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...ficheros], { cwd: raiz, stdio: ['ignore', 'pipe', 'ignore'] });
    return out.toString().trim() || null;
  } catch { return null; }
}

const quitarExt = (ruta) => ruta.replace(/\.html$/, '');
const deCarpeta = (ruta) => ruta.replace(/(^|\/)index\.html$/, '$1');
const textoDe = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/**
 * Página de lectura sin .js propio (R4, SC-004): contenido/<ruta>.<idioma>.html → la plantilla
 * `lectura` del sitio, con el título del primer <h1> y la descripción del primer <p>.
 */
function paginasDeContenido(raiz, rutasConJs, plantillas) {
  const porRuta = new Map();
  for (const f of listar(join(raiz, 'contenido'), '.html')) {
    const m = f.match(/^(.*)\.([a-z]{2}(?:-[A-Z]{2})?)\.html$/);
    if (!m) continue;
    const ruta = `${m[1]}.html`;
    if (rutasConJs.has(ruta)) continue;
    if (!porRuta.has(ruta)) porRuta.set(ruta, []);
    porRuta.get(ruta).push(m[2]);
  }
  if (porRuta.size && !plantillas?.lectura) {
    throw new Error('[build] Hay páginas en contenido/ sin .js y el sitio no da plantillas.lectura');
  }
  return [...porRuta].map(([ruta, idiomas]) => ({
    fichero: null,
    mod: {
      ruta, idiomas, plantilla: 'lectura',
      meta: (t, ctx) => {
        const c = ctx.contenido;
        const h1 = c.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
        const p = c.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
        return { titulo: h1 ? textoDe(h1[1]) : ruta, descripcion: p ? textoDe(p[1]) : undefined };
      },
      cuerpo: (ctx) => plantillas.lectura(ctx),
    },
  }));
}

// lastmod de una página (1.1.0): el commit más reciente entre la página y sus comunes (los del sitio y los
// suyos); si la página aún no tiene commit (o no hay git), la fecha de hoy en UTC.
function lastmodDe(raiz, ficheros, comunes) {
  const propia = ultimaFecha(raiz, ficheros);
  if (!propia) return new Date().toISOString().slice(0, 10);
  const deComunes = ultimaFecha(raiz, comunes);
  return deComunes && deComunes > propia ? deComunes : propia;
}

/**
 * construirSitio({ raiz, salida = 'dist', baseUrl, idiomas, idiomaPorDefecto = 'en', css, scripts, cabecera,
 *                  variables, plantillas, documento, comunes, avisar })
 * Páginas: <raiz>/paginas/**\/*.js con export ruta, meta(t, ctx), cuerpo(ctx) y opcionales plantilla,
 * idiomas, indexar, scripts, precios, prioridad, frecuencia, sistema, comunes.
 *
 * documento (1.1.0): función del sitio que arma el HTML completo de sus páginas; recibe lo mismo que el
 * documento del paquete más ctx y mod. Una página con `export const sistema = true` usa el del paquete. Los
 * recursos del sistema (assets/ui/) solo se escriben si alguna página usa el documento del paquete.
 * comunes (1.1.0): rutas cuyo último commit también cuenta para el lastmod de cada página.
 * cabecera (1.2.0): una cadena para todas las páginas o una función (datos) => string que recibe lo mismo que el
 * documento (idioma, pagina, meta, canonical…) más ctx y mod: lo propio de cada página en el <head>.
 * piezasCss (1.3.0): 'todas' (por defecto) o 'usadas': la hoja del sitio solo lleva las piezas cuyas clases salen en
 * el HTML de sus páginas (sigue siendo una hoja). `piezasCssSiempre`, los nombres de las piezas que entran aunque no
 * salgan (las que pinta entera un script del sitio, como `tiraOferta`).
 */
export async function construirSitio(config) {
  const t0 = performance.now();
  const {
    raiz, baseUrl, idiomas, idiomaPorDefecto = 'en', salida = 'dist', css = [], scripts = [], cabecera = '',
    variables = {}, plantillas = {}, avisar = console.warn, documento: documentoDelSitio = null, comunes = [],
    piezasCss = 'todas', piezasCssSiempre = [],
  } = config;
  if (!['todas', 'usadas'].includes(piezasCss)) throw new Error(`[build] piezasCss: «${piezasCss}» no es 'todas' ni 'usadas'`);
  if (!idiomas?.includes(idiomaPorDefecto)) throw new Error(`[build] idiomas no incluye el idioma por defecto «${idiomaPorDefecto}»`);

  // La salida nunca es la raíz del sitio ni una carpeta que la contenga: solo se borra la salida.
  const dirRaiz = resolve(raiz);
  const dist = resolve(dirRaiz, salida);
  if (dist === dirRaiz || dirRaiz.startsWith(dist + sep)) {
    throw new Error(`[build] La salida «${salida}» es la raíz del sitio o la contiene: elige otra carpeta (p. ej. dist)`);
  }
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });

  const url = new URL(baseUrl);
  const camino = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
  const origen = url.origin;

  // Páginas: las de paginas/ y las de lectura que solo tienen contenido/.
  const conJs = [];
  for (const f of listar(join(dirRaiz, 'paginas'), '.js').sort()) {
    const fichero = join(dirRaiz, 'paginas', f);
    conJs.push({ fichero, mod: await import(`${pathToFileURL(fichero).href}?v=${Date.now()}`) });
  }
  const paginas = [...conJs, ...paginasDeContenido(dirRaiz, new Set(conJs.map((p) => p.mod.ruta)), plantillas)];
  const usaSistema = (mod) => !documentoDelSitio || mod.sistema === true;

  // Recursos del sistema, con huella, en assets/ui/: solo si alguna página usa el documento del paquete.
  const recursos = {};
  const fuentes = {};
  let hojaDelSitio = null;
  const pendientes = []; // con piezasCss 'usadas': [fichero, html] hasta saber la hoja
  if (paginas.some(({ mod }) => usaSistema(mod))) {
    mkdirSync(join(dist, 'assets', 'ui'), { recursive: true });
    const emitir = (clave, nombre, contenido) => {
      const h = `${basename(nombre, extname(nombre))}.${huella(contenido)}${extname(nombre)}`;
      writeFileSync(join(dist, 'assets', 'ui', h), contenido);
      recursos[clave] = `${camino}assets/ui/${h}`;
    };
    for (const f of ['inter-latin.woff2', 'inter-latin-ext.woff2']) {
      emitir(f, f, readFileSync(join(UI, 'fuentes', f)));
      fuentes[f] = recursos[f];
    }
    // Las rutas de las fuentes dentro del CSS se resuelven aquí: el CSS va con huella y en otra carpeta.
    hojaDelSitio = (clases) => {
      const ficheros = cssDelSistema().filter((f) => {
        const pieza = f.match(PIEZA);
        return !pieza || !clases || piezasCssSiempre.includes(pieza[1]) || piezaUsada(readFileSync(f, 'utf8'), clases);
      });
      const cssTexto = [...ficheros, ...css.map((f) => join(dirRaiz, f))]
        .map((f) => readFileSync(f, 'utf8')).join('\n')
        .replace(/url\((['"]?)\.\.\/fuentes\/([\w.-]+)\1\)/g, (m, q, f) => (fuentes[f] ? `url('${fuentes[f]}')` : m));
      emitir('css', 'sitio.css', minCss(cssTexto));
    };
    // Con 'usadas', la hoja se escribe al final, cuando se sabe qué clases salen; hasta entonces, un hueco.
    if (piezasCss === 'usadas') recursos.css = HUECO_HOJA;
    else hojaDelSitio(null);
    emitir('movimiento', 'movimiento.js', readFileSync(join(UI, 'js', 'movimiento.js')));
    emitir('interaccion', 'interaccion.js', readFileSync(join(UI, 'js', 'interaccion.js')));
  }

  // Scripts del sitio: a la raíz de la salida con su nombre de hoy y sin huella (offers-web.js resuelve
  // offers/v1.json desde su propia URL; social-proof.js calcula su prefijo ../).
  for (const s of scripts) {
    mkdirSync(dirname(join(dist, s)), { recursive: true });
    copyFileSync(join(dirRaiz, s), join(dist, s));
  }

  const imagenes = await crearImagenes({
    origen: join(dirRaiz, 'imagenes'), salida: join(dist, 'img'), cache: join(dirRaiz, '.cache', 'img'), base: camino, avisar,
  });
  const dicc = Object.fromEntries(idiomas.map((l) => [l, cargarIdioma(join(dirRaiz, 'locales'), l)]));

  const enlace = (lang, ruta) => `${camino}${lang === idiomaPorDefecto ? '' : `${lang}/`}${ruta}`;
  const absoluta = (lang, ruta) => `${origen}${enlace(lang, deCarpeta(ruta))}`;
  const entradasSitemap = [];

  for (const { fichero, mod } of paginas) {
    const { ruta } = mod;
    if (!ruta || !/\.html$/.test(ruta)) throw new Error(`[build] ${fichero}: «ruta» debe acabar en .html (index.html para una carpeta)`);
    const langs = (mod.idiomas || idiomas).filter((l) => idiomas.includes(l));
    const alternos = langs.map((l) => ({ idioma: l, url: absoluta(l, ruta) }));
    const xDefault = langs.includes(idiomaPorDefecto) ? absoluta(idiomaPorDefecto, ruta) : alternos[0].url;
    const pagina = quitarExt(ruta);

    for (const lang of langs) {
      const t = crearT(dicc[lang], lang, ruta, variables[lang] || {});
      const contenidoFich = join(dirRaiz, 'contenido', `${pagina}.${lang}.html`);
      const ctx = {
        idioma: lang, idiomas: langs, idiomaPorDefecto, ruta, pagina, t, alternos,
        url: absoluta(lang, ruta),
        enlace: (r, l = lang) => enlace(l, deCarpeta(r)),
        enlaceIdioma: (l) => enlace(l, deCarpeta(ruta)),
        imagen: imagenes.imagen,
        contenido: existsSync(contenidoFich) ? readFileSync(contenidoFich, 'utf8') : null,
        config,
      };
      const meta = mod.meta(t, ctx);
      const cuerpo = String(mod.cuerpo(ctx));
      const out = join(dist, lang === idiomaPorDefecto ? '' : lang, ruta);
      mkdirSync(dirname(out), { recursive: true });
      const datos = {
        idioma: lang, pagina, meta, alternos, xDefault,
        canonical: absoluta(lang, ruta),
        indexar: mod.indexar !== false,
        precios: !!mod.precios,
        recursos: { css: recursos.css, fuente: fuentes['inter-latin.woff2'], movimiento: recursos.movimiento, interaccion: recursos.interaccion },
        interaccion: cuerpo.includes('data-interaccion'),
        // 1.2.0: una página cuyo LCP es texto puede no precargar la fuente, para que no le quite ancho de banda a la hoja.
        precargarFuente: mod.precargarFuente !== false,
        cuerpo: raw(cuerpo),
      };
      datos.cabecera = typeof cabecera === 'function' ? String(cabecera({ ...datos, ctx, mod }) ?? '') : cabecera;
      const html = usaSistema(mod)
        ? documento({
          ...datos,
          scripts: (mod.scripts || []).map((s) => {
            if (!scripts.includes(s)) throw new Error(`[build] ${ruta}: el script «${s}» no está en los scripts del sitio`);
            return `${camino}${s}`;
          }),
        })
        // Con el documento del sitio, la página declara y escribe sus scripts.
        : documentoDelSitio({ ...datos, scripts: mod.scripts || [], ctx, mod });
      if (recursos.css === HUECO_HOJA) pendientes.push([out, String(html)]);
      else writeFileSync(out, String(html));
    }

    if (mod.indexar !== false) {
      const ficheros = [fichero, ...langs.map((l) => join(dirRaiz, 'contenido', `${pagina}.${l}.html`))]
        .filter((f) => f && existsSync(f));
      entradasSitemap.push({
        alternos, xDefault, prioridad: mod.prioridad, frecuencia: mod.frecuencia,
        lastmod: lastmodDe(dirRaiz, ficheros, [...comunes, ...(mod.comunes || [])]),
      });
    }
  }

  if (pendientes.length) {
    const clases = new Set();
    for (const [, html] of pendientes) clasesDelHtml(html, clases);
    hojaDelSitio(clases);
    for (const [out, html] of pendientes) writeFileSync(out, html.split(HUECO_HOJA).join(recursos.css));
  }

  writeFileSync(join(dist, 'sitemap.xml'), sitemap(entradasSitemap));
  const img = await imagenes.flush();
  return { ms: Math.round(performance.now() - t0), paginas: paginas.length, idiomas: idiomas.length, salida: dist, ...img };
}

function sitemap(entradas) {
  const e = (s) => s.replace(/&/g, '&amp;');
  const cuerpo = entradas.flatMap((p) => p.alternos.map((a) => [
    '  <url>',
    `    <loc>${e(a.url)}</loc>`,
    ...p.alternos.map((b) => `    <xhtml:link rel="alternate" hreflang="${b.idioma}" href="${e(b.url)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${e(p.xDefault)}"/>`,
    p.lastmod ? `    <lastmod>${p.lastmod}</lastmod>` : null,
    p.frecuencia ? `    <changefreq>${p.frecuencia}</changefreq>` : null,
    p.prioridad ? `    <priority>${p.prioridad}</priority>` : null,
    '  </url>',
  ].filter(Boolean).join('\n'))).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${cuerpo}\n</urlset>\n`;
}

/**
 * Modo de desarrollo (FR-018): vigila el sitio y el paquete y vuelve a lanzar el build del sitio en un
 * proceso nuevo (así las páginas se importan de nuevo sin trucos de caché). No sirve nada.
 * ignorar (1.1.0): (rutaRelativa) => boolean, llamada en cada cambio del sitio: lo ignorado no relanza el
 * build (p. ej. lo que el propio build publica fuera de dist/). Devuelve una función para parar.
 */
export function vigilar(raiz, script, { alTerminar, ignorar } = {}) {
  let cola = null;
  let enMarcha = false;
  let otra = false;
  const lanzar = () => {
    if (enMarcha) { otra = true; return; }
    enMarcha = true;
    const p = spawn(process.execPath, [script], { stdio: 'inherit' });
    p.on('exit', (codigo) => {
      enMarcha = false;
      alTerminar?.(codigo);
      if (otra) { otra = false; lanzar(); }
    });
  };
  const alCambiar = (delSitio) => (_, f) => {
    if (!f || /(^|[/\\])(dist|\.cache|node_modules|\.git)([/\\]|$)/.test(f)) return;
    if (delSitio && ignorar?.(f.split(sep).join('/'))) return;
    clearTimeout(cola);
    cola = setTimeout(lanzar, 80);
  };
  const vigilantes = [[raiz, true], [UI, false]].map(([dir, delSitio]) => watch(dir, { recursive: true }, alCambiar(delSitio)));
  console.log(`[dev] Vigilando ${relative(process.cwd(), raiz) || '.'} y @integrationnode/ui`);
  lanzar();
  return () => { clearTimeout(cola); vigilantes.forEach((w) => w.close()); };
}
