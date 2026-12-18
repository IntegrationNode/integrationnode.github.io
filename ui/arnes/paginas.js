// Qué comprueba el arnés (spec 125 de la web de Gmail, data-model «Caso»; spec 124, el hub; spec 037, en el paquete):
// las páginas publicadas, los idiomas y los anchos de cada capa, y los títulos de las pruebas, que llevan ruta, idioma
// y ancho para poder filtrar al aprobar (research R10). Lo propio de cada sitio sale de su `arnes.config.js`.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { SITIO, cargarConfig, idiomasDelSitio } from './config.js';

export const CONFIG = await cargarConfig();

// El repo de la web (donde vive .arnes/) y la raíz servida: la del repo, o otra con ARNES_RAIZ (una web de prueba,
// p. ej. con una página migrada, o la referencia de main al grabar el inventario).
export const REPO = SITIO;
export const RAIZ = process.env.ARNES_RAIZ ? resolve(process.env.ARNES_RAIZ) : REPO;
export const ORIGEN = 'http://sitio.test';
export const BASE = CONFIG.base;

const { idiomas: DEL_SITIO, idiomaPorDefecto: POR_DEFECTO } = await idiomasDelSitio(CONFIG);
export const IDIOMA_POR_DEFECTO = POR_DEFECTO;
const LENGUAS_DEL_SITIO = DEL_SITIO.filter((i) => i !== POR_DEFECTO);
// Las páginas: las del idioma por defecto (sin carpeta de idioma) del manifiesto de lo publicado.
// Del repo y no de la raíz servida: main (la referencia) puede no tener manifiesto, y las rutas son las de hoy.
const MANIFIESTO = JSON.parse(readFileSync(join(REPO, '.salida.json'), 'utf8'));
export const RUTAS = MANIFIESTO
  .filter((f) => f.endsWith('.html') && !LENGUAS_DEL_SITIO.includes(f.split('/')[0]))
  .sort();

// La comparación visual (y el sistema) mira `idiomasVisual`; la solidez (desbordes, toques, títulos, axe), los del
// sitio o `idiomasSolidez`.
export const IDIOMAS = CONFIG.idiomasVisual;
export const TODOS = CONFIG.idiomasSolidez || DEL_SITIO;
export const ANCHOS = CONFIG.anchos;

export const urlDe = (ruta, idioma) => `${ORIGEN}${BASE}${idioma === POR_DEFECTO ? '' : `${idioma}/`}${ruta}`;

// Una página que el manifiesto no tiene en un idioma (en el hub, Outlook y su gracias, solo en inglés) no tiene casos
// en ese idioma: daría 404.
const publicada = (ruta, idioma) => idioma === POR_DEFECTO || MANIFIESTO.includes(`${idioma}/${ruta}`);

/** Los casos por defecto de una ruta: idioma (el del nombre y el título), URL y locale del navegador. */
export function casosPorDefecto(ruta, { todos = false } = {}) {
  return (todos ? TODOS : IDIOMAS).filter((idioma) => publicada(ruta, idioma))
    .map((idioma) => ({ idioma, url: urlDe(ruta, idioma), locale: 'en-US' }));
}

/** Los casos de una ruta: los de `casos` del sitio si da una lista para ella; si no, los de por defecto. */
export function casosDe(ruta, { todos = false } = {}) {
  const propios = CONFIG.casos?.(ruta, { todos, porDefecto: () => casosPorDefecto(ruta, { todos }), urlDe });
  return propios ?? casosPorDefecto(ruta, { todos });
}
// Qué se mira en cada ancho, de los anchos de cada comprobación (`anchos` del sitio). Con los del hub: 320, desborde;
// 390, toques, títulos y axe; 1440, axe.
export function casosPorAncho(anchos) {
  const porAncho = new Map();
  for (const comprobacion of ['desborde', 'tactil', 'titulos', 'axe']) {
    for (const ancho of anchos[comprobacion] || []) {
      if (!porAncho.has(ancho)) porAncho.set(ancho, []);
      porAncho.get(ancho).push(comprobacion);
    }
  }
  return [...porAncho].sort(([a], [b]) => a - b).map(([ancho, comprobaciones]) => ({ ancho, comprobaciones }));
}
export const nombreCaptura = (ruta, idioma, ancho) => `${ruta.replace(/\.html$/, '').replace(/\//g, '-')}-${idioma}-${ancho}.png`;
export const tituloCaso = (capa, ruta, idioma, ancho) => `${capa} ${ruta} ${idioma} ${ancho}`;

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Filtro exacto para --grep: el título entero, escapado y anclado (un «de» no casa con «user-guide»). Playwright lo
// compara con el título completo, que lleva delante el proyecto y el fichero: el principio se ancla a un espacio.
export const filtroExacto = (titulo) => `(^|\\s)${escapar(titulo)}$`;
// Filtro de una página para aprobar: ruta exacta e idioma o ancho opcionales.
export function filtroAprobar(capa, ruta, { idioma, ancho } = {}) {
  const parte = (v, patron) => (v ? escapar(String(v)) : patron);
  return `(^|\\s)${escapar(capa)} ${escapar(ruta)} ${parte(idioma, '[a-z]{2}')} ${parte(ancho, '\\d+')}$`;
}
