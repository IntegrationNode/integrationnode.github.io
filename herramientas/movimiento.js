// Comprobación del movimiento del hub (spec 124, research R10): las fichas aprobadas que el arnés no mide.
//   - ficha 15 (portada): la captura de cada producto sube desde el borde de su tarjeta, 80 px, en 800 ms tras 160
//     (la segunda tarjeta tras 240), mientras la tarjeta queda quieta;
//   - ficha 16 (Outlook): al elegir una opción, el borde pasa al acento y el punto del radio crece (200 ms); la
//     píldora del tamaño del equipo se tiñe del acento;
//   - ficha 3 (Outlook): la barra flotante aparece al bajar;
//   - con «reducir movimiento», nada se desplaza; sin JavaScript, todo se ve.
// `node herramientas/movimiento.js` sirve la raíz del repo (lanzar `npm run build` antes) en http://sitio.test/, como
// el arnés. Fuera del contenedor del arnés, CHROME=<ruta de un Chromium> si Playwright no tiene el suyo.
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { join, dirname, resolve, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGEN = 'http://sitio.test';
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
  '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' };

async function contexto(navegador, opciones = {}) {
  const ctx = await navegador.newContext({ viewport: { width: 1440, height: 900 }, ...opciones });
  await ctx.route('**/*', async (ruta) => {
    const url = new URL(ruta.request().url());
    if (url.origin !== ORIGEN) return ruta.abort();
    let local = decodeURIComponent(url.pathname.slice(1));
    if (local === '' || local.endsWith('/')) local += 'index.html';
    const fichero = normalize(join(RAIZ, local));
    if (!fichero.startsWith(RAIZ)) return ruta.fulfill({ status: 403, body: '' });
    try {
      return ruta.fulfill({ body: await readFile(fichero), contentType: TIPOS[extname(local)] || 'application/octet-stream' });
    } catch { return ruta.fulfill({ status: 404, body: 'no existe' }); }
  });
  return ctx;
}

const fallos = [];
const comprobar = (condicion, mensaje) => { if (!condicion) fallos.push(mensaje); };
const ms = (v) => (typeof v === 'number' ? v : parseFloat(v) * (String(v).endsWith('ms') ? 1 : 1000));

async function ficha15(navegador) {
  const ctx = await contexto(navegador);
  const page = await ctx.newPage();
  await page.goto(`${ORIGEN}/`);
  await page.waitForTimeout(300);
  const capturas = await page.evaluate(() => [...document.querySelectorAll('.producto-hub__sube')].map((el) => {
    const a = el.getAnimations().find((x) => x.animationName === 'mv-sube');
    const k = a?.effect.getKeyframes()[0] || {};
    const t = a?.effect.getTiming() || {};
    return { hay: !!a, desde: k.translate || k.transform || null, duracion: t.duration, retraso: t.delay };
  }));
  comprobar(capturas.length === 2, `ficha 15: hay ${capturas.length} capturas de producto, no 2 (Gmail y Shopify)`);
  capturas.forEach((c, i) => {
    comprobar(c.hay, `ficha 15: la captura ${i + 1} no anima con mv-sube`);
    if (!c.hay) return;
    comprobar(/80px/.test(String(c.desde)), `ficha 15: la captura ${i + 1} sale de «${c.desde}», no de 80 px abajo`);
    comprobar(ms(c.duracion) === 800, `ficha 15: la captura ${i + 1} dura ${c.duracion} ms, no 800`);
    comprobar(ms(c.retraso) === (i === 0 ? 160 : 240), `ficha 15: la captura ${i + 1} espera ${c.retraso} ms, no ${i === 0 ? 160 : 240}`);
  });
  const quieta = await page.evaluate(() => [...document.querySelectorAll('.producto-hub')].every((t) => !t.getAnimations().length));
  comprobar(quieta, 'ficha 15: la tarjeta se mueve; solo sube la captura');
  await ctx.close();
}

async function outlook(navegador) {
  const ctx = await contexto(navegador);
  const page = await ctx.newPage();
  await page.goto(`${ORIGEN}/outlook-odoo/`);
  await page.waitForTimeout(300);
  // Ficha 16: la opción elegida.
  const tarjeta = page.locator('.formulario__tarjeta').first();
  if (await tarjeta.count()) {
    await tarjeta.click();
    const radio = await page.locator('.formulario__tarjeta').first().evaluate((el) => {
      const r = el.querySelector('.formulario__radio');
      const s = getComputedStyle(r || el);
      return { borde: getComputedStyle(el).borderColor, transicion: s.transitionDuration, animaciones: r ? r.getAnimations().length : 0 };
    });
    await page.waitForTimeout(400);
    const elegido = await page.locator('.formulario__tarjeta').first().evaluate((el) => getComputedStyle(el).borderColor);
    comprobar(elegido !== radio.borde || /99, 102, 241|79, 70, 229|acento/.test(elegido), 'ficha 16: el borde de la opción elegida no cambia');
    comprobar(radio.animaciones > 0 || /0\.2s/.test(radio.transicion), `ficha 16: el punto del radio no crece en 200 ms (transición «${radio.transicion}»)`);
  } else {
    fallos.push('ficha 16: Outlook no tiene opciones en tarjeta (.formulario__tarjeta)');
  }
  const pildora = page.locator('.formulario__pildora, .formulario__opcion--pildora').first();
  if (await pildora.count()) {
    await pildora.click();
    await page.waitForTimeout(400);
    const fondo = await pildora.evaluate((el) => getComputedStyle(el).backgroundColor);
    comprobar(/rgba\([^)]*0\.06\)/.test(fondo), `ficha 16: la píldora elegida no lleva el tinte del 6 % (${fondo})`);
  } else {
    fallos.push('ficha 16: Outlook no tiene píldoras para el tamaño del equipo');
  }
  // Ficha 3: la barra flotante aparece al bajar.
  const barra = page.locator('.barra-flotante');
  if (await barra.count()) {
    await page.mouse.wheel(0, 2000);
    await page.waitForTimeout(800);
    const visible = await barra.evaluate((el) => getComputedStyle(el).visibility !== 'hidden' && parseFloat(getComputedStyle(el).opacity) > 0.9);
    comprobar(visible, 'ficha 3: la barra flotante de Outlook no aparece al bajar');
  } else {
    fallos.push('ficha 3: Outlook no tiene barra flotante');
  }
  await ctx.close();
}

/** Con «reducir movimiento» o sin JavaScript, todo lo animable se ve y nada queda desplazado. */
async function todoVisible(navegador, nombre, opciones) {
  for (const ruta of ['/', '/services/', '/outlook-odoo/', '/es/']) {
    const ctx = await contexto(navegador, opciones);
    const page = await ctx.newPage();
    await page.goto(`${ORIGEN}${ruta}`);
    // Bajando por pasos, como una persona: un salto de golpe deja sin pasar por la pantalla (y sin arrancar) lo de en medio.
    const alto = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < alto; y += 400) { await page.mouse.wheel(0, 400); await page.waitForTimeout(80); }
    await page.waitForTimeout(opciones.javaScriptEnabled === false ? 4500 : 1500);
    const ocultos = await page.evaluate(() => [...document.querySelectorAll('[class*="mv-"]')]
      .filter((el) => el.offsetParent !== null && !el.closest('.barra-flotante'))
      .filter((el) => { const s = getComputedStyle(el); return parseFloat(s.opacity) < 0.99 || (s.translate && s.translate !== 'none' && s.translate !== '0px'); })
      .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`).slice(0, 5));
    comprobar(!ocultos.length, `${nombre} ${ruta}: quedan ocultos o desplazados: ${ocultos.join(', ')}`);
    await ctx.close();
  }
}

const navegador = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
try {
  await ficha15(navegador);
  await outlook(navegador);
  await todoVisible(navegador, 'reducir movimiento', { reducedMotion: 'reduce' });
  await todoVisible(navegador, 'sin JavaScript', { javaScriptEnabled: false });
} finally {
  await navegador.close();
}
console.log(fallos.length ? `FALLA (${fallos.length}):\n- ${fallos.join('\n- ')}` : 'PASA: fichas 3, 15 y 16, «reducir movimiento» y sin JavaScript');
process.exit(fallos.length ? 1 : 0);
