// Textos desde locales/<idioma>.json. t('hero.title', { price }) interpola {variables} y aplica la
// tipografía mínima (espacio duro antes de «·»). Una clave que falta detiene el build con la página, el
// idioma y la clave (FR-019): mejor que una página con huecos.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function cargarIdioma(dir, idioma) {
  return JSON.parse(readFileSync(join(dir, `${idioma}.json`), 'utf8'));
}

const tipografia = (s) => s.replace(/ ·/g, ' ·');

export class ClaveQueFalta extends Error {}

export function crearT(dicc, idioma, pagina = '?', variables = {}) {
  const leer = (clave) => {
    const v = clave.split('.').reduce((o, k) => (o == null ? o : o[k]), dicc);
    if (v === undefined) throw new ClaveQueFalta(`${pagina} [${idioma}]: falta la clave «${clave}»`);
    return v;
  };
  const rellenar = (s, extra) => tipografia(s.replace(/\{(\w+)\}/g, (m, nombre) => {
    const todas = { ...variables, ...extra };
    return nombre in todas ? String(todas[nombre]) : m; // las desconocidas ({pct}) quedan para el navegador
  }));
  const t = (clave, extra = {}) => {
    const v = leer(clave);
    if (typeof v !== 'string') throw new ClaveQueFalta(`${pagina} [${idioma}]: «${clave}» no es un texto`);
    return rellenar(v, extra);
  };
  // Listas y tuplas (pasos, reseñas, preguntas): la estructura con los textos ya tratados.
  t.lista = (clave, extra = {}) => {
    const recorrer = (v) => (Array.isArray(v) ? v.map(recorrer)
      : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, recorrer(x)]))
        : typeof v === 'string' ? rellenar(v, extra) : v);
    return recorrer(leer(clave));
  };
  t.tiene = (clave) => clave.split('.').reduce((o, k) => (o == null ? o : o[k]), dicc) !== undefined;
  t.idioma = idioma;
  return t;
}
