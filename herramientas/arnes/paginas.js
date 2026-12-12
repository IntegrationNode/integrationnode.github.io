// Qué comprueba el arnés del hub (spec 124, research R8; el de la web de Gmail, spec 125, data-model «Caso»): las páginas publicadas, los idiomas y los anchos de cada
// capa, y los títulos de las pruebas, que llevan ruta, idioma y ancho para poder filtrar al aprobar (research R10).
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// El repo de la web (donde vive .arnes/) y la raíz servida: la del repo, o otra con ARNES_RAIZ (una web de prueba,
// p. ej. con una página migrada).
export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const RAIZ = process.env.ARNES_RAIZ ? resolve(process.env.ARNES_RAIZ) : REPO;
export const ORIGEN = 'http://sitio.test';
export const BASE = '/';

const LENGUAS_DEL_SITIO = ['es', 'fr', 'de', 'it', 'pt', 'nl', 'pl'];
// Las páginas: las del inglés (sin carpeta de idioma) del manifiesto de lo publicado.
// Del repo y no de la raíz servida: main (la referencia del hub) no tiene manifiesto, y las rutas son las de hoy.
export const RUTAS = JSON.parse(readFileSync(join(REPO, '.salida.json'), 'utf8'))
  .filter((f) => f.endsWith('.html') && !LENGUAS_DEL_SITIO.includes(f.split('/')[0]))
  .sort();

export const IDIOMAS = ['es', 'en', 'de', 'pl'];
export const ANCHOS = {
  visual: [390, 768, 1440],
  desborde: [320],
  tactil: [390],
  titulos: [390],
  axe: [390, 1440],
  sistema: [390, 1440],
};

export const urlDe = (ruta, idioma) => `${ORIGEN}${BASE}${idioma === 'en' ? '' : `${idioma}/`}${ruta}`;

// Outlook y su gracias solo existen en inglés (spec 104 y 124). La comparación visual mira es, en, de y pl; la solidez
// (desbordes, toques, títulos, axe), los 8 idiomas (research R8: el hub tiene 3 rutas en 8 idiomas, sale barato).
export const SOLO_INGLES = (ruta) => ruta.startsWith('outlook-odoo/');
export const TODOS = ['en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'pl'];

/** Los casos de una ruta: idioma (el que va en el nombre y el título), URL y locale del navegador. */
export function casosDe(ruta, { todos = false } = {}) {
  const idiomas = SOLO_INGLES(ruta) ? ['en'] : todos ? TODOS : IDIOMAS;
  return idiomas.map((idioma) => ({ idioma, url: urlDe(ruta, idioma), locale: 'en-US' }));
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
