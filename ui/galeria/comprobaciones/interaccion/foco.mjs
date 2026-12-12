// 1.3.0 (spec 124, T017 y T018): el formulario de la lista de espera de Outlook (correo, tarjetas y píldoras
// obligatorias) en Chromium. Con interaccion.js, el foco va al primer campo que falta en el orden de la página;
// sin él, el navegador no deja enviar un registro vacío (la pieza ya no escribe `novalidate` y los radios
// llevan `required`). Desde la raíz del hub, con Playwright instalado:
//   node ui/galeria/comprobaciones/interaccion/foco.mjs
// CHROME=<ruta> si el Chromium de Playwright no es el de la versión instalada.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const UI = fileURLToPath(new URL('../../../', import.meta.url));
const { formulario } = await import(`${UI}src/piezas/formulario.js`);

const form = String(formulario({
  id: 'wl', variante: 'lista', accion: 'http://sitio.test/enviado',
  ocultos: [{ nombre: 'access_key', valor: 'k' }], senuelo: 'botcheck',
  campos: [
    { tipo: 'texto', id: 'wl-email', nombre: 'email', etiqueta: 'Work email', obligatorio: true, tipoInput: 'email', error: 'Enter your email.' },
    { tipo: 'tarjetas', id: 'wl-use', nombre: 'outlook_use', etiqueta: 'How do you use Outlook?', obligatorio: true, error: 'Choose one.', opciones: [{ valor: 'web', texto: 'In the browser' }, { valor: 'both', texto: 'Both' }] },
    { tipo: 'pildoras', id: 'wl-size', nombre: 'team_size', etiqueta: 'How many?', obligatorio: true, error: 'Choose how many.', sinMarca: true, opciones: [{ valor: '1', texto: 'Just me' }, { valor: '2-5', texto: '2–5' }] },
  ],
  enviar: { texto: 'Join the waitlist', enviando: 'Sending…' }, errorRed: 'Try again.',
}));
const pagina = (js) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">${js ? '<script defer src="/interaccion.js"></script>' : ''}</head><body>${form}</body></html>`;

const navegador = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const resultado = [];
try {
  for (const js of [true, false]) {
    const ctx = await navegador.newContext();
    let enviado = null;
    await ctx.route('http://sitio.test/**', (r) => {
      const ruta = new URL(r.request().url()).pathname;
      if (ruta === '/interaccion.js') return r.fulfill({ contentType: 'text/javascript', body: readFileSync(`${UI}js/interaccion.js`) });
      if (ruta === '/enviado') { enviado = r.request().postData(); return r.fulfill({ contentType: 'text/html', body: 'ok' }); }
      return r.fulfill({ contentType: 'text/html', body: pagina(js) });
    });
    const p = await ctx.newPage();
    await p.goto('http://sitio.test/');
    const enviar = () => p.click('.formulario__enviar');
    const foco = () => p.evaluate(() => document.activeElement.id || document.activeElement.name);
    if (js) {
      assert.equal(await p.getAttribute('#wl', 'novalidate'), '', 'interaccion.js pone novalidate al arrancar');
      await enviar();
      assert.equal(await p.getAttribute('#wl', 'data-estado'), 'faltan');
      assert.equal(await foco(), 'wl-email', 'todo vacío: el foco va al correo, el primero');
      await p.fill('#wl-email', 'ana@example.com');
      await enviar();
      assert.equal(await foco(), 'wl-use-0', 'con el correo: el foco va a las tarjetas');
      assert.equal(await p.getAttribute('#wl-size', 'aria-invalid'), 'true', 'las píldoras siguen marcadas');
      await p.check('#wl-use-1');
      assert.equal(await p.getAttribute('#wl-use', 'aria-invalid'), null, 'elegir una tarjeta quita su error');
      await enviar();
      assert.equal(await foco(), 'wl-size-0', 'con tarjeta: el foco va a las píldoras');
      const valido = p.evaluate(() => new Promise((ok) => document.addEventListener('formulario:valido', (e) => ok([...e.detail.datos.keys()]), { once: true })));
      await p.check('#wl-size-1');
      await enviar();
      assert.deepEqual(await valido, ['access_key', 'email', 'outlook_use', 'team_size'], 'el envío lleva los ocultos y no el señuelo sin marcar');
      resultado.push('con JavaScript: foco en el correo, luego en las tarjetas, luego en las píldoras; envío con access_key');
    } else {
      assert.equal(await p.getAttribute('#wl', 'novalidate'), null);
      await enviar();
      await p.waitForTimeout(300);
      assert.equal(enviado, null, 'vacío, el navegador no envía');
      await p.fill('#wl-email', 'ana@example.com');
      await p.check('#wl-use-0');
      await enviar();
      await p.waitForTimeout(300);
      assert.equal(enviado, null, 'sin píldora, el navegador no envía');
      await p.check('#wl-size-0');
      await Promise.all([p.waitForURL('**/enviado'), enviar()]);
      assert.match(enviado, /access_key=k/);
      assert.doesNotMatch(enviado, /botcheck/);
      resultado.push('sin JavaScript: el navegador frena el registro vacío y el incompleto; el completo sale con access_key');
    }
    await ctx.close();
  }
} finally { await navegador.close(); }
console.log(resultado.join('\n'));
