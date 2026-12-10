// tokens/tokens.json (DTCG) → css/tokens.css. Cada token es una variable --<grupo>-<nombre>.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const UI = join(dirname(fileURLToPath(import.meta.url)), '..');

const valor = (tok) => {
  const v = tok.$value;
  if (tok.$type === 'cubicBezier') return `cubic-bezier(${v.join(', ')})`;
  if (tok.$type === 'fontFamily') return v.map((f) => (/\s/.test(f) && !f.startsWith('-') ? `'${f}'` : f)).join(', ');
  return String(v);
};

export function variables(arbol, prefijo = []) {
  const out = [];
  for (const [k, v] of Object.entries(arbol)) {
    if (k.startsWith('$')) continue;
    if (v && typeof v === 'object' && '$value' in v) out.push([`--${[...prefijo, k].join('-')}`, valor(v)]);
    else out.push(...variables(v, [...prefijo, k]));
  }
  return out;
}

export function tokensCss(arbol) {
  const lineas = variables(arbol).map(([n, v]) => `  ${n}: ${v};`);
  return `/* Generado por scripts/tokens.js desde tokens/tokens.json: no editar a mano. */\n:root {\n${lineas.join('\n')}\n}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arbol = JSON.parse(readFileSync(join(UI, 'tokens', 'tokens.json'), 'utf8'));
  writeFileSync(join(UI, 'css', 'tokens.css'), tokensCss(arbol));
  console.log(`css/tokens.css: ${variables(arbol).length} variables`);
}
