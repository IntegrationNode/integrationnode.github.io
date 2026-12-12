// Lo que no se ve y no puede cambiar (spec 124, contracts/pagina-hub.md y formularios-y-medicion.md), comparado con
// el inventario grabado de main (test/inventario/). Se mira lo publicado en la raíz, que es lo que sirve GitHub Pages:
// lanzar `npm run build` antes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, RUTAS, ficherosDe, ficheroDe, inventarioDe, sitemap } from '../herramientas/inventario.js';
import { IDIOMAS } from '../sitio/prefijo.js';

// Las rutas ya migradas (fases 4–6): para las demás, los destinos y los formularios aún no pueden coincidir.
const MIGRADAS = new Set(['index.html', 'services/index.html', 'services/thanks/index.html']);
const pendiente = (ruta) => !MIGRADAS.has(ruta);

const inventario = (ruta) => JSON.parse(readFileSync(ficheroDe(ruta), 'utf8'));

test('1. el <head> de cada página e idioma es el del inventario, salvo los cambios buscados', () => {
  const errores = [];
  for (const ruta of Object.keys(RUTAS)) {
    const inv = inventario(ruta);
    const hoy = inventarioDe(RAIZ, ruta);
    for (const [idioma, { head }] of Object.entries(inv.idiomas)) {
      const nuevo = hoy.idiomas[idioma]?.head;
      if (!nuevo) { errores.push(`${ruta} ${idioma}: no publicada`); continue; }
      for (const campo of Object.keys(head)) {
        if (campo in (inv.cambiosBuscados || {})) continue;
        if (JSON.stringify(head[campo]) !== JSON.stringify(nuevo[campo])) errores.push(`${ruta} ${idioma} ${campo}: ${JSON.stringify(head[campo])} → ${JSON.stringify(nuevo[campo])}`);
      }
    }
  }
  assert.deepEqual(errores, []);
});

test('2. cada destino de main sigue enlazado (con su ?src=), salvo los retirados anotados', (t) => {
  const errores = [];
  for (const ruta of Object.keys(RUTAS)) {
    if (pendiente(ruta)) { t.diagnostic(`${ruta}: pendiente de migrar`); continue; }
    const inv = inventario(ruta);
    const hoy = inventarioDe(RAIZ, ruta);
    for (const [idioma, { destinos }] of Object.entries(inv.idiomas)) {
      const nuevos = new Set(hoy.idiomas[idioma].destinos);
      for (const d of destinos) if (!nuevos.has(d) && !inv.destinosRetirados.includes(d)) errores.push(`${ruta} ${idioma}: falta ${d}`);
      for (const d of nuevos) if (!destinos.includes(d) && !inv.destinosNuevos.some((n) => d.startsWith(n))) errores.push(`${ruta} ${idioma}: sobra ${d} (si es buscado, a destinosNuevos)`);
    }
  }
  assert.deepEqual(errores, []);
});

test('3. los formularios envían los mismos campos y valores que en main', (t) => {
  const errores = [];
  for (const ruta of Object.keys(RUTAS)) {
    if (pendiente(ruta)) { t.diagnostic(`${ruta}: pendiente de migrar`); continue; }
    const inv = inventario(ruta);
    const hoy = inventarioDe(RAIZ, ruta);
    for (const [idioma, { formularios }] of Object.entries(inv.idiomas)) {
      if (JSON.stringify(formularios) !== JSON.stringify(hoy.idiomas[idioma].formularios)) {
        errores.push(`${ruta} ${idioma}: ${JSON.stringify(formularios)} → ${JSON.stringify(hoy.idiomas[idioma].formularios)}`);
      }
    }
  }
  assert.deepEqual(errores, []);
});

test('4. las rutas × idiomas y el sitemap (sin lastmod) son los del inventario, salvo los hreflang de Outlook', () => {
  const sitio = JSON.parse(readFileSync(join(RAIZ, 'test', 'inventario', '_sitio.json'), 'utf8'));
  assert.equal(ficherosDe().length, sitio.paginas);
  for (const { fichero } of ficherosDe()) assert.ok(existsSync(join(RAIZ, fichero)), `falta ${fichero}`);
  const quitarOutlook = (s) => s.map((u) => (u.loc.endsWith('/outlook-odoo/') ? { ...u, alternos: [] } : u));
  assert.deepEqual(quitarOutlook(sitemap(RAIZ)), quitarOutlook(sitio.sitemap));
});

test('5. las claves de texto están en los 8 idiomas; outlookPagina.* solo en inglés', () => {
  const claves = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? claves(v, `${p}${k}.`) : [`${p}${k}`]));
  const en = new Set(claves(JSON.parse(readFileSync(join(RAIZ, 'locales', 'en.json'), 'utf8'))));
  for (const l of IDIOMAS.filter((x) => x !== 'en')) {
    const otras = new Set(claves(JSON.parse(readFileSync(join(RAIZ, 'locales', `${l}.json`), 'utf8'))));
    const faltan = [...en].filter((k) => !k.startsWith('outlookPagina.') && !otras.has(k));
    const sobran = [...otras].filter((k) => !en.has(k) || k.startsWith('outlookPagina.'));
    assert.deepEqual({ l, faltan, sobran }, { l, faltan: [], sobran: [] });
  }
});
