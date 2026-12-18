// Capa del sistema de diseño (spec 125, US2; research R6): en las páginas que ya usan el sistema (las que enlazan
// assets/ui/sitio.*.css), cada color, tamaño de letra, radio, sombra y duración que se ve tiene que ser un valor del
// sistema en ese ancho. Las páginas que aún no se han migrado quedan fuera. Corre sin reducir movimiento: casi todas
// las duraciones del sistema están dentro de `prefers-reduced-motion: no-preference`.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect, abrir, preparar } from './sitio.js';
import { RAIZ, RUTAS, ANCHOS, casosDe, tituloCaso } from './paginas.js';
import { leerExcepciones } from './deuda.js';

const solo = process.env.ARNES_SOLO;
const html = (ruta, idioma) => {
  const f = join(RAIZ, idioma === 'en' ? '' : idioma, ruta);
  return existsSync(f) ? readFileSync(f, 'utf8') : '';
};
export const esMigrada = (contenido) => /<link[^>]+href="[^"]*assets\/ui\/sitio\.[0-9a-f]+\.css"/.test(contenido);
const MIGRADAS = RUTAS.filter((r) => (!solo || r === solo) && esMigrada(html(r, 'en')));

/** En la página: los valores visibles que no son del sistema, con el más cercano de los permitidos. */
function valoresFuera({ excepciones }) {
  // Variables del sistema declaradas en :root.
  const variables = new Set();
  for (const hoja of document.styleSheets) {
    let reglas;
    try { reglas = hoja.cssRules; } catch { continue; }
    const recorrer = (lista) => {
      for (const r of lista) {
        if (r.cssRules) recorrer(r.cssRules);
        if (r.style && r.selectorText === ':root') for (const p of r.style) if (p.startsWith('--')) variables.add(p);
      }
    };
    recorrer(reglas);
  }
  const GRUPOS = {
    color: { prefijo: '--color-', prop: 'color' },
    tamano: { prefijo: '--tipo-tamano-', prop: 'fontSize' },
    radio: { prefijo: '--radio-', prop: 'borderTopLeftRadius' },
    sombra: { prefijo: '--sombra-', prop: 'boxShadow' },
    duracion: { prefijo: '--movimiento-duracion-', prop: 'transitionDuration' },
  };
  const NEUTROS = new Set(['transparent', 'rgba(0, 0, 0, 0)', '0px', '0s', 'none', 'normal']);
  const sonda = document.createElement('div');
  sonda.style.cssText = 'position:absolute;visibility:hidden;border:0 solid;';
  document.body.appendChild(sonda);
  const permitidos = {};
  for (const [grupo, { prefijo, prop }] of Object.entries(GRUPOS)) {
    permitidos[grupo] = new Set(NEUTROS);
    for (const v of variables) {
      if (!v.startsWith(prefijo)) continue;
      sonda.style[prop] = `var(${v})`;
      permitidos[grupo].add(getComputedStyle(sonda)[prop]);
      sonda.style[prop] = '';
    }
  }
  sonda.remove();

  // Lo que la misma etiqueta tiene sin ningún estilo de autor (research R6: los valores del navegador en elementos sin
  // estilo propio valen). Se mide en un iframe vacío, por etiqueta.
  const marco = document.createElement('iframe');
  marco.style.cssText = 'position:absolute;visibility:hidden;width:0;height:0;border:0';
  document.body.appendChild(marco);
  const porDefecto = new Map();
  const delNavegador = (el, prop) => {
    const tag = el.tagName.toLowerCase();
    if (!porDefecto.has(tag)) {
      const x = marco.contentDocument.createElement(tag);
      marco.contentDocument.body.appendChild(x);
      porDefecto.set(tag, getComputedStyle(x));
    }
    return porDefecto.get(tag)[prop];
  };
  const numeros = (s) => (s.match(/-?[\d.]+/g) || []).map(Number);
  const cercano = (grupo, valor) => {
    let mejor = null;
    let d = Infinity;
    for (const p of permitidos[grupo]) {
      if (NEUTROS.has(p)) continue;
      const a = numeros(valor); const b = numeros(p);
      if (!a.length || a.length !== b.length) continue;
      const dist = Math.hypot(...a.map((x, i) => x - b[i]));
      if (dist < d) { d = dist; mejor = p; }
    }
    return mejor;
  };
  const partes = (s) => s.split(/,(?![^(]*\))/).map((x) => x.trim());
  const selector = (el) => (el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}${[...el.classList].slice(0, 2).map((c) => `.${c}`).join('')}`);
  const exceptuado = (el, propiedad) => excepciones.some((e) => e.propiedad === propiedad && el.matches(e.elemento));

  const fuera = [];
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (!r.width || !r.height || cs.visibility === 'hidden' || cs.display === 'none') continue;
    const mirar = [
      ['color', 'color', [cs.color]],
      ['background-color', 'color', [cs.backgroundColor]],
      ['font-size', 'tamano', [cs.fontSize], 'fontSize'],
      ['border-radius', 'radio', [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius]],
      ['box-shadow', 'sombra', [cs.boxShadow]],
      ['transition-duration', 'duracion', partes(cs.transitionDuration)],
      ['animation-duration', 'duracion', partes(cs.animationDuration)],
    ];
    for (const lado of ['Top', 'Right', 'Bottom', 'Left']) {
      if (parseFloat(cs[`border${lado}Width`]) > 0 && cs[`border${lado}Style`] !== 'none') mirar.push([`border-${lado.toLowerCase()}-color`, 'color', [cs[`border${lado}Color`]]]);
    }
    for (const [propiedad, grupo, valores, propJs] of mirar) {
      for (const v of valores) {
        if (permitidos[grupo].has(v)) continue;
        if (propJs && v === delNavegador(el, propJs)) continue;
        // Varias sombras: vale si cada una es del sistema.
        if (grupo === 'sombra' && partes(v).every((x) => permitidos.sombra.has(x))) continue;
        if (exceptuado(el, propiedad)) continue;
        fuera.push(`${selector(el)} ${propiedad}: ${v} (más cercano del sistema: ${cercano(grupo, v) ?? '—'})`);
      }
    }
  }
  marco.remove();
  return [...new Set(fuera)];
}

if (!MIGRADAS.length) {
  test('sistema: ninguna página usa todavía el sistema de diseño', async () => {
    test.info().annotations.push({ type: 'sistema', description: 'sin páginas migradas: la capa no tiene nada que mirar' });
  });
}

for (const ruta of MIGRADAS) {
  const excepciones = leerExcepciones().filter((e) => e.ruta === ruta);
  for (const { idioma, url, locale } of casosDe(ruta)) {
    test.describe(() => {
      test.use({ locale });
      for (const ancho of ANCHOS.sistema) {
      test(tituloCaso('sistema', ruta, idioma, ancho), async ({ page }) => {
        await page.setViewportSize({ width: ancho, height: ancho === 1440 ? 900 : 844 });
        await abrir(page, url);
        await preparar(page);
        const fuera = await page.evaluate(valoresFuera, { excepciones });
        expect(fuera, 'valores que no son del sistema de diseño (ni excepciones de .arnes/excepciones-sistema.json)').toEqual([]);
      });
      }
    });
  }
}
