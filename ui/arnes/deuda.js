// Deuda conocida de solidez y excepciones del sistema de diseño (spec 125, research R6 y R8; data-model).
// La deuda son reglas: una comprobación y un selector CSS escrito a mano que describe un grupo de elementos, con
// límites opcionales (rutas, idiomas, anchos) y un motivo obligatorio. Un fallo está cubierto si su elemento cumple
// el selector (`element.matches`, evaluado en la página) y entra en los límites.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { REPO } from './paginas.js';

function leerLista(fichero, campos) {
  const ruta = join(REPO, '.arnes', fichero);
  if (!existsSync(ruta)) return [];
  const lista = JSON.parse(readFileSync(ruta, 'utf8'));
  if (!Array.isArray(lista)) throw new Error(`[ARNÉS] .arnes/${fichero} tiene que ser una lista`);
  lista.forEach((e, i) => {
    for (const c of campos) if (!e[c] || typeof e[c] !== 'string' || !e[c].trim()) throw new Error(`[ARNÉS] .arnes/${fichero}, entrada ${i + 1}: falta «${c}»`);
  });
  return lista;
}

export const leerDeuda = () => leerLista('deuda.json', ['comprobacion', 'elemento', 'motivo']);
export const leerExcepciones = () => leerLista('excepciones-sistema.json', ['ruta', 'elemento', 'propiedad', 'motivo']);

/** Las entradas que valen en este caso (por sus límites), con su índice en la lista. La comprobación y el selector se
 *  casan en la página, contra el elemento del fallo. */
export function entradasDelCaso(deuda, { ruta, idioma, ancho }) {
  return deuda.map((e, indice) => ({ ...e, indice })).filter((e) => (!e.rutas || e.rutas.includes(ruta))
    && (!e.idiomas || e.idiomas.includes(idioma)) && (!e.anchos || e.anchos.map(Number).includes(Number(ancho))));
}

/** Si una entrada cubre un fallo de esta comprobación: la misma, o «axe» para todas las de axe. */
export const casaComprobacion = (entrada, comprobacion) => entrada.comprobacion === comprobacion
  || (entrada.comprobacion === 'axe' && comprobacion.startsWith('axe:'));
