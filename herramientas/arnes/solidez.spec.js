// Capa de solidez (spec 125, US3; research R7 y R8): desbordes a 320 px, objetivos táctiles y títulos a 390 px, y axe a
// 390 y 1440 px, en las 12 páginas y en es, en, de y pl. Cada fallo se cubre con una regla de .arnes/deuda.json
// (`element.matches` en la propia página); lo que ninguna cubre hace fallar. Cada caso deja un registro con las
// entradas que usó y lo que no se cubrió: con eso `ejecutar.js` calcula las entradas sobrantes y las propuestas.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { test, expect, abrir, preparar, ErrorArnes } from './sitio.js';
import { REPO, RUTAS, casosDe, tituloCaso } from './paginas.js';
import { leerDeuda, entradasDelCaso } from './deuda.js';

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const REGISTRO = join(REPO, '.arnes', 'resultados', 'solidez-registro');
const solo = process.env.ARNES_SOLO;
const proponiendo = !!process.env.ARNES_DEUDA;

// Qué se mira en cada ancho.
const CASOS = [
  { ancho: 320, comprobaciones: ['desborde'] },
  { ancho: 390, comprobaciones: ['tactil', 'titulos', 'axe'] },
  { ancho: 1440, comprobaciones: ['axe'] },
];

/** En la página: los fallos de las comprobaciones pedidas, cada uno con su elemento marcado (data-arnes-fallo). */
function buscarFallos(comprobaciones) {
  const fallos = [];
  let n = 0;
  const marcar = (el) => { if (!el.dataset.arnesFallo) el.dataset.arnesFallo = String(++n); return el.dataset.arnesFallo; };
  const texto = (el) => (el.textContent || el.getAttribute('aria-label') || el.getAttribute('alt') || '').replace(/\s+/g, ' ').trim().slice(0, 50);
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[hidden], [aria-hidden="true"]');
  };

  if (comprobaciones.includes('desborde')) {
    const raiz = document.documentElement;
    if (raiz.scrollWidth > raiz.clientWidth + 0.5) {
      const limite = raiz.clientWidth + 0.5;
      const recorta = (el) => {
        for (let a = el.parentElement; a && a !== document.body && a !== raiz; a = a.parentElement) {
          if (getComputedStyle(a).overflowX !== 'visible') return true;
        }
        return false;
      };
      const culpables = new Set();
      for (const el of document.body.querySelectorAll('*')) {
        if (el.getBoundingClientRect().right > limite && !recorta(el)) culpables.add(el);
      }
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const t = w.currentNode;
        if (!t.data.trim() || !t.parentElement) continue;
        const r = document.createRange();
        r.selectNodeContents(t);
        if (r.getBoundingClientRect().right > limite && !recorta(t.parentElement)) culpables.add(t.parentElement);
      }
      // Solo los más externos: un culpable dentro de otro culpable es el mismo desborde.
      const externos = [...culpables].filter((el) => ![...culpables].some((o) => o !== el && o.contains(el)));
      const lista = externos.length ? externos : [raiz];
      for (const el of lista) {
        fallos.push({ comprobacion: 'desborde', marca: marcar(el), detalle: `llega a ${Math.round(Math.max(el.getBoundingClientRect().right, raiz.scrollWidth))} px de ${raiz.clientWidth}: «${texto(el)}»` });
      }
    }
  }

  if (comprobaciones.includes('tactil')) {
    const sel = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], label[for]';
    for (const el of document.querySelectorAll(sel)) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width >= 44 && r.height >= 44) continue;
      // Excepción de WCAG 2.5.5: un enlace dentro de una frase.
      if (el.tagName === 'A' && getComputedStyle(el).display === 'inline') {
        let bloque = el.parentElement;
        while (bloque && getComputedStyle(bloque).display === 'inline') bloque = bloque.parentElement;
        if (bloque && bloque.textContent.replace(/\s+/g, '').length > el.textContent.replace(/\s+/g, '').length) continue;
      }
      fallos.push({ comprobacion: 'tactil', marca: marcar(el), detalle: `${Math.round(r.width)}×${Math.round(r.height)} px «${texto(el)}»` });
    }
  }

  if (comprobaciones.includes('titulos')) {
    const titulos = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].filter((h) => getComputedStyle(h).display !== 'none');
    const h1 = titulos.filter((h) => h.tagName === 'H1');
    if (h1.length !== 1) {
      const el = h1[1] || document.body;
      fallos.push({ comprobacion: 'titulos', marca: marcar(el), detalle: `${h1.length} h1 en la página` });
    }
    let antes = 0;
    for (const h of titulos) {
      const nivel = Number(h.tagName[1]);
      if (antes && nivel > antes + 1) fallos.push({ comprobacion: 'titulos', marca: marcar(h), detalle: `h${antes} → h${nivel} «${texto(h)}»` });
      antes = nivel;
    }
  }
  return fallos;
}

/** En la página: cubrir cada fallo con las reglas de la deuda y proponer un selector estable para los que no. */
function cubrir({ fallos, entradas }) {
  const propuesta = (el) => {
    const parte = (e) => {
      const clases = [...e.classList].filter((c) => !/^\d/.test(c)).slice(0, 2);
      return e.id ? `#${CSS.escape(e.id)}` : `${e.tagName.toLowerCase()}${clases.map((c) => `.${CSS.escape(c)}`).join('')}`;
    };
    if (el === document.documentElement || el === document.body) return el.tagName.toLowerCase();
    const camino = [parte(el)];
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      if (a.id || a.classList.length) { camino.unshift(parte(a)); break; }
      camino.unshift(a.tagName.toLowerCase());
    }
    return camino.join(' ');
  };
  const usadas = new Set();
  const sinCubrir = [];
  for (const f of fallos) {
    const el = document.querySelector(`[data-arnes-fallo="${f.marca}"]`) || document.documentElement;
    const entrada = entradas.find((e) => {
      if (e.comprobacion !== f.comprobacion && !(e.comprobacion === 'axe' && f.comprobacion.startsWith('axe:'))) return false;
      try { return el.matches(e.elemento); } catch { throw new Error(`[ARNÉS] selector inválido en .arnes/deuda.json: ${e.elemento}`); }
    });
    if (entrada) usadas.add(entrada.indice);
    else sinCubrir.push({ comprobacion: f.comprobacion, detalle: f.detalle, propuesta: propuesta(el) });
  }
  return { usadas: [...usadas], sinCubrir };
}

const deuda = leerDeuda();

for (const ruta of RUTAS.filter((r) => !solo || r === solo)) {
  for (const { idioma, url, locale } of casosDe(ruta, { todos: true })) {
    test.describe(() => {
      test.use({ locale });
      for (const { ancho, comprobaciones } of CASOS) {
      test(tituloCaso('solidez', ruta, idioma, ancho), async ({ page }) => {
        await page.setViewportSize({ width: ancho, height: ancho === 1440 ? 900 : 844 });
        await abrir(page, url);
        await preparar(page);
        const fallos = await page.evaluate(buscarFallos, comprobaciones);
        if (comprobaciones.includes('axe')) {
          await page.addScriptTag({ path: AXE });
          const axe = await page.evaluate(async () => {
            const r = await window.axe.run(document, { resultTypes: ['violations'] });
            const out = [];
            let n = 100000;
            for (const v of r.violations) {
              if (v.impact !== 'serious' && v.impact !== 'critical') continue;
              for (const nodo of v.nodes) {
                const sel = nodo.target[0];
                const el = typeof sel === 'string' ? document.querySelector(sel) : null;
                const marca = el ? (el.dataset.arnesFallo ||= String(++n)) : 'ninguna';
                out.push({ comprobacion: `axe:${v.id}`, marca, detalle: `${v.help} (${sel})` });
              }
            }
            return out;
          }).catch((e) => { throw new ErrorArnes(`axe no pudo correr en ${ruta} [${idioma}] a ${ancho} px: ${e.message}`); });
          fallos.push(...axe);
        }
        const { usadas, sinCubrir } = await page.evaluate(cubrir, { fallos, entradas: entradasDelCaso(deuda, { ruta, idioma, ancho }) });
        mkdirSync(REGISTRO, { recursive: true });
        writeFileSync(join(REGISTRO, `${ruta.replace(/\//g, '_')}-${idioma}-${ancho}.json`), JSON.stringify({ ruta, idioma, ancho, usadas, sinCubrir }));
        if (proponiendo) return;
        expect(sinCubrir.map((f) => `${f.comprobacion}: ${f.propuesta} — ${f.detalle}`), 'fallos que no cubre .arnes/deuda.json').toEqual([]);
      });
      }
    });
  }
}
