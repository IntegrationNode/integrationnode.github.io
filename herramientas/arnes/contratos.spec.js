// Capa de contratos del hub (spec 124, contracts/formularios-y-medicion.md): lo que no se ve en una captura y no
// puede cambiar al migrar: lo que los formularios de Servicios y de Outlook envían a Web3Forms, adónde llevan, los
// eventos de GA4 (waitlist_error) y el ?src= que se conserva al cambiar de idioma. Web3Forms y gtag se simulan en la
// frontera. Compara con lo grabado de main en test/inventario/contratos/ (`check:design -- inventario`, con
// ARNES_GRABAR). Los campos se buscan por su `name`, que es lo que no cambia entre la página de main y la nueva.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect, abrir } from './sitio.js';
import { REPO, urlDe } from './paginas.js';

const DIR = join(REPO, 'test', 'inventario', 'contratos');
const grabando = !!process.env.ARNES_GRABAR;
const solo = process.env.ARNES_SOLO;
const PRUEBA = 'spec104-test@integrationnode.com';

const SERVICIOS = 'services/index.html';
const OUTLOOK = 'outlook-odoo/index.html';
const CASOS = [
  { nombre: 'servicios-es-correcto', ruta: SERVICIOS, idioma: 'es', src: 'gmail', respuesta: 'ok' },
  { nombre: 'servicios-en-error-http', ruta: SERVICIOS, idioma: 'en', src: 'shopify', respuesta: 'http' },
  { nombre: 'servicios-de-sin-red', ruta: SERVICIOS, idioma: 'de', respuesta: 'red' },
  { nombre: 'servicios-pl-sin-js', ruta: SERVICIOS, idioma: 'pl', src: 'gmail', sinJs: true },
  { nombre: 'outlook-correcto', ruta: OUTLOOK, src: 'home', respuesta: 'ok' },
  { nombre: 'outlook-error-http', ruta: OUTLOOK, src: 'cws', respuesta: 'http' },
  { nombre: 'outlook-sin-red-src-desconocido', ruta: OUTLOOK, src: 'otro', respuesta: 'red' },
  { nombre: 'outlook-tiempo-agotado', ruta: OUTLOOK, src: 'menu', respuesta: 'colgada' },
  { nombre: 'outlook-sin-js', ruta: OUTLOOK, src: 'forum', sinJs: true },
];

/** Los campos de un cuerpo multipart o urlencoded, como «nombre=valor» ordenados. */
function campos(peticion) {
  const cuerpo = peticion.postData() || '';
  const tipo = peticion.headers()['content-type'] || '';
  if (tipo.includes('application/x-www-form-urlencoded')) return [...new URLSearchParams(cuerpo)].map(([k, v]) => `${k}=${v}`).sort();
  return [...cuerpo.matchAll(/name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g)].map(([, k, v]) => `${k}=${v}`).sort();
}

const eventos = (page) => page.evaluate(() => (window.dataLayer || []).map((a) => Array.from(a))
  .filter((a) => a[0] === 'event').map(([, nombre, parametros]) => ({ nombre, parametros: parametros || {} })));

/** Lo que se ve del formulario tras el envío, en la página de main (ids de entonces) y en la nueva (piezas). */
const estado = (page) => page.evaluate(() => {
  const visible = (sel) => [...document.querySelectorAll(sel)].some((e) => !e.hidden && !e.closest('[hidden]'));
  const boton = document.querySelector('form button[type="submit"]');
  const correo = document.querySelector('input[name="email"]');
  return {
    error: visible('#cf-error, #wl-error, .formulario__red'),
    gracias: visible('#cf-success, .formulario__gracias'),
    botonActivo: boton ? !boton.disabled : null,
    correoConservado: correo ? correo.value !== '' : null,
  };
});

/** Los idiomas cuyo enlace a Servicios conserva el ?src= (el selector de idioma de la página). */
const idiomasConSrc = (page, src) => page.evaluate((s) => [...new Set([...document.querySelectorAll('a[href]')]
  .map((a) => new URL(a.getAttribute('href'), location.href))
  .filter((u) => /^\/([a-z]{2}\/)?services\/$/.test(u.pathname) && u.searchParams.get('src') === s)
  .map((u) => (u.pathname.split('/')[1] === 'services' ? 'en' : u.pathname.split('/')[1])))].sort(), src);

async function rellenar(page, ruta) {
  await page.locator('input[name="email"]').fill(PRUEBA);
  if (ruta === SERVICIOS) {
    await page.locator('input[name="name"]').fill('Prueba del arnés');
    await page.locator('textarea[name="need"]').fill('Prueba automática de la spec 124: no responder.');
  } else {
    await page.locator('input[name="outlook_use"][value="browser"]').check({ force: true });
    await page.locator('input[name="team_size"][value="2-5"]').check({ force: true });
  }
}

for (const caso of CASOS.filter((c) => !solo || c.ruta === solo)) {
  test.describe(() => {
    if (caso.sinJs) test.use({ javaScriptEnabled: false });
    test(`contratos ${caso.nombre}`, async ({ page, context }) => {
      const envios = [];
      let colgada = null;
      await context.route('**/*', async (ruta) => {
        const url = new URL(ruta.request().url());
        if (url.hostname !== 'api.web3forms.com') return ruta.fallback();
        envios.push({ metodo: ruta.request().method(), campos: campos(ruta.request()) });
        if (caso.sinJs) return ruta.fulfill({ status: 200, contentType: 'text/html', body: '<p>web3forms</p>' });
        if (caso.respuesta === 'red') return ruta.abort();
        if (caso.respuesta === 'http') return ruta.fulfill({ status: 500, json: { success: false, message: 'error' } });
        if (caso.respuesta === 'colgada') { colgada = ruta; return undefined; }
        return ruta.fulfill({ status: 200, json: { success: true, message: 'ok' } });
      });
      if (caso.respuesta === 'colgada') await page.clock.install();
      if (!caso.sinJs) await context.addInitScript(() => { window.dataLayer = window.dataLayer || []; });
      const url = `${urlDe(caso.ruta, caso.idioma || 'en')}${caso.src ? `?src=${caso.src}` : ''}`;
      await abrir(page, url);
      await page.waitForTimeout(caso.sinJs ? 300 : 800);
      const r = {};
      if (caso.ruta === SERVICIOS && !caso.sinJs) r.idiomasConSrc = await idiomasConSrc(page, caso.src || 'ninguno');
      await rellenar(page, caso.ruta);
      await page.locator('form button[type="submit"]').click();
      if (caso.respuesta === 'colgada') await page.clock.runFor(15500);
      await page.waitForTimeout(1500);
      r.envios = envios;
      const destino = new URL(page.url());
      r.destino = `${destino.hostname === 'api.web3forms.com' ? destino.hostname : ''}${destino.pathname}${destino.search}`;
      if (!caso.sinJs) {
        if (!r.destino.includes('/thanks/')) r.estado = await estado(page);
        r.eventos = (await eventos(page)).filter((e) => e.nombre !== 'page_view');
      }
      if (colgada) await colgada.abort().catch(() => {});
      const fichero = join(DIR, `${caso.nombre}.json`);
      if (grabando) {
        mkdirSync(DIR, { recursive: true });
        writeFileSync(fichero, `${JSON.stringify(r, null, 2)}\n`);
        return;
      }
      expect(existsSync(fichero), `falta el inventario de ${caso.nombre} (check:design -- inventario)`).toBe(true);
      expect(r).toEqual(JSON.parse(readFileSync(fichero, 'utf8')));
    });
  });
}
