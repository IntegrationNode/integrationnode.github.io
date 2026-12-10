// Plantillas con template literals: todo lo interpolado se escapa salvo lo que ya es HTML (Raw).
export class Raw { constructor(s) { this.s = String(s); } toString() { return this.s; } }
export const raw = (s) => new Raw(s);

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

function value(v) {
  if (v == null || v === false) return '';
  if (v instanceof Raw) return v.s;
  if (Array.isArray(v)) return v.map(value).join('');
  return escape(v);
}

// html`<p>${texto}</p>` devuelve Raw, así que los componentes se anidan sin escapar dos veces.
export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) out += value(values[i]) + strings[i + 1];
  return new Raw(out);
}

// Atributos opcionales: attrs({ hidden: true, 'data-x': 1, alt: '' }) → ' hidden data-x="1" alt=""'
export function attrs(o) {
  return raw(Object.entries(o).map(([k, v]) =>
    v === false || v == null ? '' : v === true ? ` ${k}` : ` ${k}="${escape(v)}"`).join(''));
}

// Clases condicionales: cls('a', cond && 'b') → 'a b'
export const cls = (...c) => c.filter(Boolean).join(' ');
