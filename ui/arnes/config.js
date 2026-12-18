// La configuración del arnés de cada sitio (spec 037 de la web de Shopify, research R4, contracts/arnes-en-paquete.md):
// `arnes.config.js` en la raíz del sitio, que es el directorio desde el que se lanza (`process.cwd()`), no la posición
// de este fichero. Lo que el sitio no dice toma el valor del hub, de donde sale el arnés (spec 124).
//
// Solo usa módulos de Node: se carga también fuera del contenedor.
import { existsSync } from 'node:fs';
import { join, resolve, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';

export const SITIO = process.cwd();
export const FICHERO = 'arnes.config.js';

export const POR_DEFECTO = Object.freeze({
  // Ruta del sitio en el dominio.
  base: '/',
  // Idiomas de la comparación visual y de la capa de sistema.
  idiomasVisual: ['es', 'en', 'de', 'pl'],
  // Idiomas de la solidez (desbordes, toques, títulos y axe): null = los del sitio, del `config()` de `construir`.
  idiomasSolidez: null,
  // casos(ruta, { todos, porDefecto, urlDe }) → [{ idioma, url, locale }] o null para los de por defecto.
  casos: null,
  // Rama contra la que se graban el inventario de contratos y la referencia de rendimiento.
  referencia: 'origin/main',
  // Lo que se sirve con un contenido fijo (JSON): una ruta del sitio, o una URL entera (con ://) que casa por prefijo.
  datosFijos: {},
  // Las rutas que mide la capa de rendimiento.
  rendimiento: ['index.html', 'services/index.html'],
  // La capa de contratos del sitio (null: sin contratos).
  contratos: 'herramientas/arnes/contratos.spec.js',
  // Tolerancia de color por píxel de la comparación visual.
  threshold: 0,
  // El módulo del sitio con `config()` (lo usan `raizAlDia` y los idiomas).
  construir: './construir.js',
  // Lo que se sirve, como pathspec de git: si no cambia nada de eso frente a la referencia, no hay nada que medir.
  servido: [':(glob)**/*.html', ':(glob)*.css', ':(glob)**/*.js', ':!construir.js', ':!herramientas', ':!test', ':!ui', ':!node_modules', 'assets', 'img', 'favicon.png', ':(glob,exclude)**/.DS_Store'],
  // Fecha fija del reloj de las páginas (null: el reloj de verdad).
  ahora: '2026-12-01T12:00:00Z',
  // Anchos de cada comprobación.
  anchos: Object.freeze({
    visual: [390, 768, 1440],
    sistema: [390, 1440],
    desborde: [320],
    tactil: [390],
    titulos: [390],
    axe: [390, 1440],
    rendimiento: [390],
  }),
});

const CLAVES = new Set(Object.keys(POR_DEFECTO));
const COMPROBACIONES = new Set(Object.keys(POR_DEFECTO.anchos));

/** La configuración tal cual, con los valores por defecto y comprobada (lanza con la clave que sobra o está mal). */
export function completar(propia = {}) {
  for (const k of Object.keys(propia)) if (!CLAVES.has(k)) throw new Error(`${FICHERO}: clave desconocida «${k}» (${[...CLAVES].join(', ')})`);
  for (const k of Object.keys(propia.anchos || {})) if (!COMPROBACIONES.has(k)) throw new Error(`${FICHERO}: anchos.${k} no es una comprobación (${[...COMPROBACIONES].join(', ')})`);
  const c = { ...POR_DEFECTO, ...propia, anchos: { ...POR_DEFECTO.anchos, ...(propia.anchos || {}) } };
  if (typeof c.base !== 'string' || !c.base.startsWith('/') || !c.base.endsWith('/')) throw new Error(`${FICHERO}: base tiene que empezar y acabar en «/» (${c.base})`);
  for (const k of ['idiomasVisual', 'rendimiento', 'servido']) if (!Array.isArray(c[k])) throw new Error(`${FICHERO}: ${k} tiene que ser una lista`);
  if (c.idiomasSolidez != null && !Array.isArray(c.idiomasSolidez)) throw new Error(`${FICHERO}: idiomasSolidez tiene que ser una lista o null`);
  if (c.casos != null && typeof c.casos !== 'function') throw new Error(`${FICHERO}: casos tiene que ser una función o null`);
  if (typeof c.threshold !== 'number' || c.threshold < 0 || c.threshold > 1) throw new Error(`${FICHERO}: threshold va de 0 a 1`);
  for (const [k, v] of Object.entries(c.anchos)) if (!Array.isArray(v) || !v.every(Number.isInteger)) throw new Error(`${FICHERO}: anchos.${k} tiene que ser una lista de enteros`);
  if (c.ahora != null && Number.isNaN(new Date(c.ahora).getTime())) throw new Error(`${FICHERO}: ahora no es una fecha (${c.ahora})`);
  return c;
}

/** Ruta absoluta de una clave que es un fichero del sitio (contratos, construir). */
export const rutaDelSitio = (valor, sitio = SITIO) => (isAbsolute(valor) ? valor : resolve(sitio, valor));

/** cargarConfig(sitio): la de `arnes.config.js` del sitio (export default o exports con nombre), si lo hay. */
export async function cargarConfig(sitio = SITIO) {
  const f = join(sitio, FICHERO);
  if (!existsSync(f)) return completar({});
  const mod = await import(pathToFileURL(f).href);
  const propia = mod.default ?? Object.fromEntries(Object.entries(mod).filter(([k]) => k !== 'default'));
  return completar(propia);
}

/** Los idiomas del sitio (y el de por defecto), del `config()` de su módulo `construir`. */
export async function idiomasDelSitio(config, sitio = SITIO) {
  const f = rutaDelSitio(config.construir, sitio);
  if (!existsSync(f)) throw new Error(`[ARNÉS] no existe ${config.construir} (clave construir de ${FICHERO})`);
  const { config: delSitio } = await import(pathToFileURL(f).href);
  if (typeof delSitio !== 'function') throw new Error(`[ARNÉS] ${config.construir} no exporta config()`);
  const { idiomas, idiomaPorDefecto } = delSitio(sitio);
  return { idiomas, idiomaPorDefecto: idiomaPorDefecto || idiomas[0] };
}
