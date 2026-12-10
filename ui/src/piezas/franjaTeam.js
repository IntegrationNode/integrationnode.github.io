// Franja de Team bajo las tarjetas de Precios (Precios elegida: «Team en una franja»).
// El importe lleva el marcado de regional-pricing.js (data-plan="team" data-price="perUser") y su ancla
// oculta; un botón de compra lleva [data-team-checkout] con `accion.extra`.
import { html, raw } from '../html.js';
import { boton } from './boton.js';
import { dinero } from './precios.js';

/**
 * franjaTeam({ nombre, texto, precio: { importe, per, plan = 'team', clave = 'perUser', anterior }, nota,
 *              accion: { texto, href, variante = 'linea', extra } })
 */
export function franjaTeam({ nombre, texto, precio, nota, accion }) {
  const { plan = 'team', clave = 'perUser' } = precio;
  const d = dinero(precio.importe);
  return html`<div class="franja-team">
<div><h3 class="franja-team__nombre">${nombre}</h3><p class="franja-team__texto">${texto}</p></div>
<div><div class="cifra-fila"><s class="price-anchor"${raw(' hidden')}><span class="sr-only">${precio.anterior}</span><span class="anchor-currency">${d.pre}</span><span data-plan="${plan}" data-anchor="${clave}">${d.num}</span>${d.post}</s><span class="cifra franja-team__cifra">${d.pre}<span class="amount" data-plan="${plan}" data-price="${clave}" data-price-format="large">${d.num}</span>${d.post}<span class="period"> ${precio.per}</span></span></div>
${nota ? html`<p class="franja-team__nota">${nota}</p>` : ''}</div>
${boton({ variante: 'linea', ...accion, clase: 'franja-team__cta boton--nowrap' })}
</div>`;
}
