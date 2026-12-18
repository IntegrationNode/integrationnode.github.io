// DOM normalizado para el diff de aceptación (spec 122, research R8). Dos páginas «son la misma» si, tras
// normalizar, dan la misma secuencia de piezas. Lo que no cuenta:
//   - el orden de los atributos, `attr=""` frente a `attr`, las entidades (parse5 ya las decodifica);
//   - los comentarios;
//   - los espacios: una secuencia cuenta como uno; un espacio que solo separa bloques no cuenta, pero uno
//     entre dos elementos en línea sí (un espacio perdido ahí se ve);
//   - el JSON-LD, que se compara como JSON;
//   - las URLs de src/href, que se comparan ya resueltas contra la URL de la página.
// Las reglas de los cambios buscados (comparar.js) trabajan sobre el árbol antes de convertirlo en piezas.
import { parse } from 'parse5';

export const EN_LINEA = new Set([
  'a', 'abbr', 'b', 'bdi', 'bdo', 'br', 'button', 'cite', 'code', 'data', 'del', 'dfn', 'em', 'i', 'img',
  'input', 'ins', 'kbd', 'label', 'mark', 'picture', 'q', 's', 'samp', 'select', 'small', 'span', 'strong',
  'sub', 'sup', 'svg', 'textarea', 'time', 'u', 'var', 'wbr',
]);
const TEXTO_CRUDO = new Set(['script', 'style']);
const URL_ATTRS = new Set(['src', 'href', 'poster', 'action']);

export const leer = (html) => parse(html);

// Utilidades de árbol (parse5: nodeName, tagName, attrs [{name, value}], childNodes, parentNode, value).
export const esElemento = (n) => !!n.tagName;
export const attr = (n, nombre) => n.attrs?.find((a) => a.name === nombre)?.value;
export const tieneClase = (n, c) => (attr(n, 'class') || '').split(/\s+/).includes(c);
export function* recorrer(n) {
  yield n;
  for (const h of n.childNodes || n.content?.childNodes || []) yield* recorrer(h);
}
export const buscar = (raiz, pred) => [...recorrer(raiz)].filter((n) => esElemento(n) && pred(n));
export const quitar = (n) => {
  const p = n.parentNode;
  p.childNodes.splice(p.childNodes.indexOf(n), 1);
};
// Sustituye el elemento por sus hijos (para <main>).
export const desenvolver = (n) => {
  const p = n.parentNode;
  const i = p.childNodes.indexOf(n);
  for (const h of n.childNodes) h.parentNode = p;
  p.childNodes.splice(i, 1, ...n.childNodes);
};
export const textoDe = (n) => [...recorrer(n)].filter((x) => x.nodeName === '#text').map((x) => x.value).join('')
  .replace(/\s+/g, ' ').trim();

const ordenar = (v) => (Array.isArray(v) ? v.map(ordenar)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, ordenar(v[k])])) : v);

export function resolverUrl(valor, base) {
  if (/^(#|mailto:|tel:|javascript:|data:)/i.test(valor.trim())) return valor.trim();
  try { return new URL(valor.trim(), base).href; } catch { return valor; }
}

/**
 * piezas(doc, urlPagina) → [{ t: texto de la pieza, donde: ruta legible del elemento }]
 */
// Sin comentarios y con los textos contiguos fusionados (tras quitar nodos quedan espacios seguidos).
function fusionarTextos(n) {
  const hijos = (n.content || n).childNodes;
  if (!hijos) return;
  const nuevos = [];
  for (const h of hijos) {
    if (h.nodeName === '#comment') continue;
    const prev = nuevos[nuevos.length - 1];
    if (h.nodeName === '#text' && prev?.nodeName === '#text') { prev.value += h.value; continue; }
    nuevos.push(h);
    fusionarTextos(h);
  }
  (n.content || n).childNodes = nuevos;
}

export function piezas(doc, urlPagina) {
  fusionarTextos(doc);
  const out = [];
  const ruta = [];
  const etiqueta = (n) => {
    const id = attr(n, 'id');
    const cls = (attr(n, 'class') || '').trim().split(/\s+/).filter(Boolean)[0];
    return `${n.tagName}${id ? `#${id}` : cls ? `.${cls}` : ''}`;
  };
  const emitir = (t) => out.push({ t, donde: ruta.join(' > ') });
  const enLinea = (n) => n && (n.nodeName === '#text' || (esElemento(n) && EN_LINEA.has(n.tagName)));

  const visitar = (n) => {
    if (n.nodeName === '#comment' || n.nodeName === '#documentType') return;
    if (n.nodeName === '#text') {
      const p = n.parentNode;
      if (p && TEXTO_CRUDO.has(p.tagName)) return; // se trata con su elemento
      let v = n.value.replace(/\s+/g, ' ');
      if (v === ' ') {
        // Solo espacio: cuenta si separa dos cosas en línea.
        const hermanos = p.childNodes.filter((x) => x.nodeName !== '#comment');
        const i = hermanos.indexOf(n);
        if (!(enLinea(hermanos[i - 1]) && enLinea(hermanos[i + 1]))) return;
        emitir('␠');
        return;
      }
      const hermanos = p.childNodes.filter((x) => x.nodeName !== '#comment');
      const i = hermanos.indexOf(n);
      if (!enLinea(hermanos[i - 1])) v = v.replace(/^ /, '');
      if (!enLinea(hermanos[i + 1])) v = v.replace(/ $/, '');
      if (v) emitir(`"${v}"`);
      return;
    }
    if (!esElemento(n)) { for (const h of n.childNodes || []) visitar(h); return; }

    const atributos = [...(n.attrs || [])].map(({ name, value }) => {
      let v = value;
      if (URL_ATTRS.has(name) && urlPagina) v = resolverUrl(v, urlPagina);
      return `${name}=${JSON.stringify(v.replace(/\s+/g, ' ').trim())}`;
    }).sort();
    ruta.push(etiqueta(n));
    emitir(`<${n.tagName}${atributos.length ? ` ${atributos.join(' ')}` : ''}>`);
    if (TEXTO_CRUDO.has(n.tagName)) {
      const texto = n.childNodes.map((x) => x.value || '').join('');
      if (n.tagName === 'script' && attr(n, 'type') === 'application/ld+json') {
        let v;
        try { v = JSON.stringify(ordenar(JSON.parse(texto))); } catch { v = `JSON inválido: ${texto.trim().slice(0, 80)}`; }
        emitir(`ld+json ${v}`);
      } else if (texto.trim()) {
        emitir(`${n.tagName}: ${texto.replace(/\s+/g, ' ').trim()}`);
      }
    } else {
      for (const h of (n.content || n).childNodes) visitar(h);
    }
    emitir(`</${n.tagName}>`);
    ruta.pop();
  };
  visitar(doc);
  return out;
}

// Diff de Myers entre dos listas de piezas; devuelve los tramos distintos con contexto. Recorta antes lo común
// al principio y al final, guarda solo la ventana de cada paso y se rinde si hay más de LIMITE cambios.
const LIMITE = 4000;
export function diferencias(a, b, { contexto = 2 } = {}) {
  const A = a.map((x) => x.t);
  const B = b.map((x) => x.t);
  let ini = 0;
  while (ini < A.length && ini < B.length && A[ini] === B[ini]) ini++;
  let finA = A.length; let finB = B.length;
  while (finA > ini && finB > ini && A[finA - 1] === B[finB - 1]) { finA--; finB--; }
  const n = finA - ini;
  const m = finB - ini;
  const ops = [];
  for (let i = 0; i < ini; i++) ops.push(['=', i, i]);
  if (n || m) {
    const max = n + m;
    const v = new Int32Array(2 * max + 2);
    const trazas = [];
    let d = 0;
    let fin = false;
    for (; d <= max && !fin; d++) {
      if (d > LIMITE) {
        return [{ donde: (a[ini] || b[ini]).donde, lineas: [`! más de ${LIMITE} cambios desde aquí: las páginas son demasiado distintas`, `- ${a[ini]?.t}`, `+ ${b[ini]?.t}`] }];
      }
      trazas.push(v.slice(max - d, max + d + 1)); // ventana [-d, d] antes del paso d
      for (let k = -d; k <= d; k += 2) {
        let x = (k === -d || (k !== d && v[max + k - 1] < v[max + k + 1])) ? v[max + k + 1] : v[max + k - 1] + 1;
        let y = x - k;
        while (x < n && y < m && A[ini + x] === B[ini + y]) { x++; y++; }
        v[max + k] = x;
        if (x >= n && y >= m) { fin = true; break; }
      }
    }
    const medio = [];
    let x = n; let y = m;
    for (let e = trazas.length - 1; e > 0; e--) {
      const vd = trazas[e]; // índice k → vd[k + e]
      const at = (k) => vd[k + e];
      const k = x - y;
      const kPrev = (k === -e || (k !== e && at(k - 1) < at(k + 1))) ? k + 1 : k - 1;
      const xPrev = at(kPrev);
      const yPrev = xPrev - kPrev;
      while (x > xPrev && y > yPrev) { medio.push(['=', ini + x - 1, ini + y - 1]); x--; y--; }
      if (x === xPrev) medio.push(['+', null, ini + y - 1]); else medio.push(['-', ini + x - 1, null]);
      x = xPrev; y = yPrev;
    }
    while (x > 0 && y > 0) { medio.push(['=', ini + x - 1, ini + y - 1]); x--; y--; }
    ops.push(...medio.reverse());
  }
  for (let i = 0; i < A.length - finA; i++) ops.push(['=', finA + i, finB + i]);

  // Agrupar en tramos.
  const tramos = [];
  let i = 0;
  while (i < ops.length) {
    if (ops[i][0] === '=') { i++; continue; }
    // El tramo sigue mientras haya otra diferencia a menos de 2×contexto piezas iguales de la anterior.
    let ultima = i;
    for (let j = i + 1; j < ops.length && j - ultima <= contexto * 2; j++) if (ops[j][0] !== '=') ultima = j;
    const j = ultima + 1;
    const desde = Math.max(0, i - contexto);
    const hasta = Math.min(ops.length, j + contexto);
    const lineas = ops.slice(desde, hasta).map(([op, ia, ib]) => {
      const p = op === '+' ? b[ib] : a[ia];
      return `${op === '=' ? ' ' : op} ${p.t.length > 300 ? `${p.t.slice(0, 300)}…` : p.t}`;
    });
    const primera = ops[i][0] === '+' ? b[ops[i][2]] : a[ops[i][1]];
    tramos.push({ donde: primera.donde, lineas });
    i = j;
  }
  return tramos;
}
