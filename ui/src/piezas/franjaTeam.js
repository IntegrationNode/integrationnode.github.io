// Franja de Team bajo las tarjetas de Precios (Precios elegida: «Team en una franja»).
// El importe lleva el marcado de regional-pricing.js (data-plan="team" data-price="perUser") y su ancla
// oculta; un botón de compra lleva [data-team-checkout] con `accion.extra`.
import { html, raw } from '../html.js';
import { boton } from './boton.js';
import { dinero } from './precios.js';

/**
 * franjaTeam({ nombre, texto, precio: { importe, per, plan = 'team', clave = 'perUser', anterior }, nota,
 *              accion: { texto, href, variante = 'linea', extra },
 *              anual: { importe, lista, per, clave = 't1a', ancla, ahorroFijo, nota }, ahorro, nivel = 3 })
 * `nivel` (1.2.0): 2 cuando los planes de al lado son <h2> (Precios con `h1`), para no saltar de nivel.
 * Con `anual` (1.2.0) la franja tiene sus dos vistas, como las tarjetas, y sigue al selector Mensual / Anual: en Anual,
 * el importe anual por asiento y su tachado (`lista`). `ahorro` («Ahorra {pct}%») es la insignia que
 * regional-pricing.js rellena: en Mensual, la del descuento por país (data-save="monthly"), oculta sin él.
 * En Anual, por defecto la misma y el tachado es el anual sin descuento por país. Con `anual.ancla` (la clave del
 * tachado, p. ej. 'annualList') el anual se mide como el de Plus: el tachado (`lista`, 12 meses a precio de lista) se ve
 * siempre, y la insignia es la del anual (data-save="annual"), con `anual.ahorroFijo` («Ahorra 20 %») mientras el
 * script no la rellena o si no corre (decidido por Laciel el 11-dic: Team y Plus, uno junto al otro, dicen lo mismo).
 */
export function franjaTeam({ nombre, texto, precio, nota, accion, anual, ahorro, nivel = 3 }) {
  const { plan = 'team', clave = 'perUser' } = precio;
  const bloque = ({ importe, lista = importe, per, clave: c, ancla, ahorroFijo, nota: n, amount }) => {
    const d = dinero(importe);
    const l = dinero(lista);
    const insignia = ancla
      ? html`<p class="plan__nota plan__nota--ahorro">${ahorroFijo ? html`<span class="save-badge" data-save-fallback>${ahorroFijo}</span>` : ''}<span class="save-badge" data-plan="${plan}" data-save="annual" hidden>${ahorro}</span></p>`
      : ahorro ? html`<p class="plan__nota plan__nota--ahorro"><span class="save-badge" data-plan="${plan}" data-save="monthly" hidden>${ahorro}</span></p>` : '';
    return html`<div><div class="cifra-fila"><s class="price-anchor"${ancla ? '' : raw(' hidden')}><span class="sr-only">${precio.anterior}</span><span class="anchor-currency">${l.pre}</span><span data-plan="${plan}" data-anchor="${ancla || c}">${l.num}</span>${l.post}</s><span class="cifra franja-team__cifra">${d.pre}<span${raw(amount ? ' class="amount"' : '')} data-plan="${plan}" data-price="${c}" data-price-format="large">${d.num}</span>${d.post}<span class="period"> ${per}</span></span></div>
${insignia}${n ? html`<p class="franja-team__nota">${n}</p>` : ''}</div>`;
  };
  const mensual = bloque({ importe: precio.importe, per: precio.per, clave, nota, amount: true });
  const cuerpo = anual
    ? html`<div class="relevo"><div class="relevo__mensual">${mensual}</div><div class="relevo__anual">${bloque({ ...anual, clave: anual.clave || 't1a' })}</div></div>`
    : mensual;
  return html`<div class="franja-team">
<div>${nivel === 2 ? html`<h2 class="franja-team__nombre">${nombre}</h2>` : html`<h3 class="franja-team__nombre">${nombre}</h3>`}<p class="franja-team__texto">${texto}</p></div>
${cuerpo}
${boton({ variante: 'linea', ...accion, clase: 'franja-team__cta boton--nowrap' })}
</div>`;
}
