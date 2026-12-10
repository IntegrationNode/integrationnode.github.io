// Ningún valor de diseño escrito a mano fuera de tokens.css (research R2, FR-001).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { UI } from './ayuda/sitio.js';

const ficheros = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? ficheros(p) : f.endsWith('.css') ? [p] : [];
});

const COLOR = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i;
const PROPIEDADES = /^(font-size|border-radius|box-shadow|transition-duration|animation-duration|transition-timing-function|animation-timing-function|transition|animation|font)$/;
const NUMERO_CON_UNIDAD = /(^|[\s(,])-?\d*\.?\d+(px|rem|em|ms|s)\b/;
const CURVA = /cubic-bezier\(|\b(ease|ease-in|ease-out|ease-in-out|linear)\b/;

export function infracciones(css) {
  const sinComentarios = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = [];
  // Declaraciones fuera de @font-face (allí size-adjust y similares no son valores de diseño).
  const cuerpo = sinComentarios.replace(/@font-face\s*{[^}]*}/g, '');
  for (const m of cuerpo.matchAll(/([a-z-]+)\s*:\s*([^;{}]+)/gi)) {
    const [, prop, valor] = m;
    if (prop.startsWith('--')) continue;
    if (COLOR.test(valor)) out.push(`${prop}: ${valor.trim()} (color literal)`);
    if (PROPIEDADES.test(prop)) {
      const sinVars = valor.replace(/var\([^)]*\)/g, '').replace(/(^|[\s(,])-?0(px|ms|s|rem|em)\b/g, '$1');
      if (NUMERO_CON_UNIDAD.test(sinVars) && !/^(0|inherit|none|initial)$/.test(sinVars.trim())) out.push(`${prop}: ${valor.trim()} (valor literal)`);
      if (CURVA.test(sinVars)) out.push(`${prop}: ${valor.trim()} (curva literal)`);
    }
  }
  return out;
}

test('el CSS del paquete solo usa valores de tokens.css', () => {
  const errores = [];
  for (const f of ficheros(join(UI, 'css'))) {
    if (f.endsWith('tokens.css')) continue;
    for (const e of infracciones(readFileSync(f, 'utf8'))) errores.push(`${relative(UI, f)}: ${e}`);
  }
  assert.deepEqual(errores, []);
});

test('la regla caza un literal en un atajo', () => {
  assert.equal(infracciones('a{transition:color 200ms ease}').length, 2);
  assert.equal(infracciones('a{transition:color var(--movimiento-duracion-estado) var(--movimiento-curva-apple)}').length, 0);
  assert.equal(infracciones('a{color:#fff}').length, 1);
  assert.equal(infracciones('a{width:320px;translate:0 16px}').length, 0);
});
