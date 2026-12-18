// Servir la web al navegador del arnés sin servidor ni red (spec 125, research R3 y R4): la raíz del repo (o la
// referencia de rendimiento) en su ruta del dominio (`base`), como en producción (spec 124: el hub; el arnés es el de
// la web de Gmail, spec 125; en el paquete desde la spec 037 de la web de Shopify).
import { readFile } from 'node:fs/promises';
import { statSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, extname, normalize } from 'node:path';
import { test as base, expect } from './pw.js';
import { RAIZ, ORIGEN, BASE, CONFIG } from './paginas.js';

// Un fallo del propio arnés (la página no carga, una petición imposible): el resumen lo separa de un fallo de la web.
export class ErrorArnes extends Error {
  constructor(mensaje) { super(`[ARNÉS] ${mensaje}`); }
}

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm', '.xml': 'application/xml', '.ico': 'image/x-icon',
};

// Lo que cambia sin que nadie toque la web (cifras, precios, ofertas), con un contenido fijo: `datosFijos` del sitio.
// Una clave con «://» es una URL de fuera y casa por prefijo (p. ej. la API de ParityDeals de la web de Gmail); otra,
// una ruta del sitio. En el hub, nada.
export const DATOS_FIJOS = CONFIG.datosFijos;
const FIJOS_DE_FUERA = Object.entries(DATOS_FIJOS).filter(([k]) => k.includes('://'));
// La fecha fija de las páginas que dependen del día (`ahora`); null, el reloj de verdad.
export const AHORA = CONFIG.ahora == null ? null : new Date(CONFIG.ahora);

/**
 * servir(context, { raiz, latencia, bajada, videos }): todo lo de http://sitio.test<base> desde `raiz`;
 * los datos fijos de fuera con su contenido; lo demás (GA4, Ahrefs, la tienda…) cortado. Para el rendimiento, `latencia` en ms por
 * petición y `bajada` en bytes por segundo, compartida entre las descargas en curso (sin ella, una imagen pesada no
 * costaría nada). Sin `videos`, los vídeos no se sirven y se ve siempre su póster (los del carrusel arrancan solos en
 * móvil).
 */
export async function servir(context, { raiz = RAIZ, latencia = 0, bajada = 0, videos = false } = {}) {
  // Un enlace compartido: cada descarga espera a que acaben las que van por delante (aproximación de un ancho fijo).
  let libreEn = 0;
  const transferir = async (bytes) => {
    if (!bajada) return;
    const ahora = Date.now();
    const inicio = Math.max(ahora, libreEn);
    libreEn = inicio + (bytes / bajada) * 1000;
    await new Promise((ok) => setTimeout(ok, libreEn - ahora));
  };
  const fuera = [];
  await context.route('**/*', async (ruta) => {
    const url = new URL(ruta.request().url());
    const fijo = FIJOS_DE_FUERA.find(([k]) => `${url.origin}${url.pathname}`.startsWith(k));
    if (fijo) return ruta.fulfill({ json: fijo[1] });
    if (url.origin !== ORIGEN || !url.pathname.startsWith(BASE)) { fuera.push(url.origin + url.pathname); return ruta.abort(); }
    let local = decodeURIComponent(url.pathname.slice(BASE.length));
    if (local === '' || local.endsWith('/')) local += 'index.html';
    if (latencia) await new Promise((ok) => setTimeout(ok, latencia));
    if (DATOS_FIJOS[local]) return ruta.fulfill({ json: DATOS_FIJOS[local] });
    const ext = extname(local);
    if (!videos && (ext === '.mp4' || ext === '.webm')) return ruta.abort();
    const fichero = normalize(join(raiz, local));
    if (!fichero.startsWith(raiz)) return ruta.fulfill({ status: 403, body: '' });
    // El turno en el enlace se reserva al pedir (con el tamaño del fichero), no al terminar de leerlo del disco: si no,
    // el orden de las descargas cambia de una carga a otra y el LCP con él.
    let bytes;
    try { bytes = bajada ? bytesTransferidos(fichero, ext) : statSync(fichero).size; } catch { return ruta.fulfill({ status: 404, body: 'no existe' }); }
    const [cuerpo] = await Promise.all([readFile(fichero), transferir(bytes)]);
    try {
      return ruta.fulfill({ body: cuerpo, contentType: TIPOS[ext] || 'application/octet-stream' });
    } catch {
      return ruta.fulfill({ status: 404, body: 'no existe' });
    }
  });
  return { fuera };
}

// Lo que viaja por la red (spec 123): GitHub Pages sirve comprimidos con gzip el HTML, el CSS, el JS y el JSON, así
// que el ancho de banda simulado se gasta en su tamaño comprimido, no en el del disco; las imágenes y las fuentes ya
// van comprimidas y cuentan tal cual. Sin esto, la simulación castigaba de más una hoja de estilos más grande.
const COMPRIMIDOS = new Set(['.html', '.css', '.js', '.json', '.svg', '.xml']);
const comprimidos = new Map();
function bytesTransferidos(fichero, ext) {
  if (!COMPRIMIDOS.has(ext)) return statSync(fichero).size;
  const clave = `${fichero}:${statSync(fichero).mtimeMs}`;
  if (!comprimidos.has(clave)) comprimidos.set(clave, gzipSync(readFileSync(fichero), { level: 9 }).length);
  return comprimidos.get(clave);
}

/** abrir(page, url): navega y falla como error del arnés si la página no carga. */
export async function abrir(page, url) {
  if (AHORA) await page.clock.setFixedTime(AHORA);
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  let respuesta;
  try {
    respuesta = await page.goto(url, { waitUntil: 'load' });
  } catch (e) {
    throw new ErrorArnes(`no se pudo abrir ${url}: ${e.message}`);
  }
  if (!respuesta || respuesta.status() !== 200) throw new ErrorArnes(`${url} respondió ${respuesta && respuesta.status()}`);
  await page.waitForLoadState('networkidle').catch(() => {});
  return { errores };
}

/**
 * preparar(page): la página en un estado que no depende del momento: imágenes perezosas cargadas, fuentes
 * listas, un recorrido de arriba abajo para que salten los observadores (contador, apariciones), y vuelta arriba.
 */
export async function preparar(page) {
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
    document.querySelectorAll('video').forEach((v) => { v.pause(); v.removeAttribute('autoplay'); });
    const alto = () => document.documentElement.scrollHeight;
    for (let y = 0; y < alto(); y += Math.max(200, innerHeight / 2)) {
      window.scrollTo(0, y);
      await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    }
    window.scrollTo(0, alto());
    await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((ok) => { i.onload = ok; i.onerror = ok; })));
    await document.fonts.ready;
    window.scrollTo(0, 0);
    // Lo que se desplaza por dentro (el índice de la guía) vuelve a su principio: si no, su posición depende del
    // recorrido y la captura cambia de una carga a otra.
    for (const el of document.querySelectorAll('*')) if (el.scrollTop || el.scrollLeft) { el.scrollTop = 0; el.scrollLeft = 0; }
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  });
  // El contador de usuarios se anima 1,5 s al entrar en pantalla.
  await page.waitForTimeout(1800);
  await page.evaluate(() => document.querySelectorAll('video').forEach((v) => v.pause()));
}

/**
 * fijarParaCaptura(page): solo para la capa visual. Con la página arriba del todo, un elemento `position: sticky` está
 * en su sitio normal, pero Chromium lo pinta en una capa aparte y, en posiciones con decimales, la captura de página
 * entera lo redondea distinto de una carga a otra (medido: el índice de la guía, 1 px en 4 de cada 5 cargas, con la
 * disposición idéntica al milésimo). Pasarlo a `relative` se ve igual y quita esa capa.
 */
export async function fijarParaCaptura(page) {
  await page.evaluate(async () => {
    for (const el of document.querySelectorAll('*')) if (getComputedStyle(el).position === 'sticky') el.style.setProperty('position', 'relative', 'important');
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  });
}

// Fixture: cada prueba recibe el contexto ya servido desde la raíz del repo.
export const test = base.extend({
  servido: [async ({ context }, use) => { await use(await servir(context)); }, { auto: true }],
});
export { expect };
