// Bloque de precios (FR-008, FR-009; tableros Precios elegida y Estados del precio: ancla A, tarjeta B).
// El marcado es el que leen regional-pricing.js y offers-web.js (contracts/piezas.md): la lógica de
// producción sigue en esos scripts. Sin `estado`, sale el precio de lista con anclas e insignias ocultas,
// que el script rellena; con `estado` (solo galería y pruebas), los importes ya calculados.
import { html, raw, cls } from '../html.js';
import { ICON } from '../icons.js';
import { boton, enlace } from './boton.js';

/** «$19» → { pre: '$', num: '19', post: '' }; «182,40 $» → { pre: '', num: '182,40', post: ' $' } */
export function dinero(s) {
  const m = String(s).match(/^(\D*?)(\d[\d.,]*)(\D*)$/);
  if (!m) throw new Error(`[precios] No entiendo el importe «${s}»`);
  return { pre: m[1], num: m[2], post: m[3] };
}

const ahorro = (texto, pct) => texto.replace('{pct}', pct);

function cifra({ d, clave, ancla, anclaNum, anclaVisible, per, grande = true, anterior, oferta = false }) {
  // La oferta del primer año en grande (tarjeta B, 1.2.0): un hueco que rellena offers-web.js y que el CSS solo
  // enseña con data-oferta-activa en la tarjeta. Fuera de [data-price]: regional-pricing.js no lo toca.
  const hueco = oferta ? html`<span class="cifra" data-oferta="cifra">${d.pre}<span data-oferta="importe"></span>${d.post}<span class="period"> ${per}</span></span>` : '';
  return html`<div class="cifra-fila"><s class="price-anchor"${anclaVisible ? '' : raw(' hidden')}><span class="sr-only">${anterior}</span><span class="anchor-currency">${d.pre}</span><span data-plan="plus" data-anchor="${ancla}">${anclaNum}</span>${d.post}</s><span class="cifra">${d.pre}<span${raw(clave === 'monthly' ? ' class="amount"' : '')} data-plan="plus" data-price="${clave}" data-price-format="${grande ? 'large' : 'text'}">${d.num}</span>${d.post}<span class="period"> ${per}</span></span>${hueco}</div>`;
}

const lista = (items, despues = '') => html`<div><ul class="plan__lista">${items.map((i) => html`<li>${ICON.check}<span>${i}</span></li>`)}</ul>${despues}</div>`;

/** La etiqueta de la oferta (tarjeta B), solo para la galería: en producción la pone offers-web.js. */
const etiquetaOferta = (o) => o ? html`<div class="offer-tag"><p class="offer-tag__badge"><span class="offer-tag__label">${o.etiqueta}</span><span aria-hidden="true">&nbsp;· </span><span class="offer-tag__title">${o.titulo}</span></p><p class="offer-tag__note">${o.nota}</p></div>` : '';

/**
 * precios({ pagina: 'portada' | 'precios', id, titulo, selector: { leyenda, mensual, anual },
 *   gratis: { nombre, precio, per, nota, accion, items },
 *   plus: { nombre, mensual, anual, anclaAnual, per, perAnual, notaAnual, impuestos, ahorro, ahorroAnual,
 *           anterior, accion, items, prueba },
 *   franja: HTML de franjaTeam() (va entre las tarjetas y los enlaces),
 *   enlaces: [{ texto, href }],
 *   estado: { mensual, anual, pctMensual, pctAnual, oferta },
 *   h1, subtitulo })
 * `h1` (1.2.0): el título es el de la página (Precios, «Precios elegida»), con el tamaño del hero; `subtitulo` va debajo.
 * Con `h1`, el nombre de cada plan es un <h2> (sin saltar de h1 a h3); si no, un <h3> bajo el <h2> de la sección.
 * `notaAnual` lleva {anual} donde va el importe anual («O {anual} al año, un 20 % menos.»).
 */
export function precios(o) {
  const { pagina, plus, gratis, estado } = o;
  const enPrecios = pagina === 'precios';
  const nombrePlan = (n) => (o.h1 ? html`<h2>${n}</h2>` : html`<h3>${n}</h3>`);
  const dm = dinero(estado?.mensual || plus.mensual);
  const da = dinero(estado?.anual || plus.anual);
  const lm = dinero(plus.mensual);
  const conPais = !!estado?.pctMensual;
  const notaAnual = plus.notaAnual.split('{anual}');
  const insigniaMensual = html`<span class="save-badge" data-plan="plus" data-save="monthly"${conPais ? '' : raw(' hidden')}>${conPais ? ahorro(plus.ahorro, estado.pctMensual) : plus.ahorro}</span>`;

  const mensual = html`<div>
${cifra({ d: dm, clave: 'monthly', ancla: 'monthly', anclaNum: lm.num, anclaVisible: conPais, per: plus.per, anterior: plus.anterior })}
<p class="plan__nota plan__nota--ahorro">${insigniaMensual}</p>
<p class="plan__nota"><span${raw(enPrecios ? ' class="price-annual-option"' : '')}>${notaAnual[0]}${da.pre}<span data-plan="plus" data-price="annual" data-price-format="text">${da.num}</span>${da.post}${notaAnual[1] || ''}</span> ${plus.impuestos}</p>
${etiquetaOferta(estado?.oferta)}
</div>`;

  const anualConAhorro = !!estado?.pctAnual;
  const anual = html`<div class="price-annual-option">
${cifra({ d: da, clave: 'annual', ancla: 'annualList', anclaNum: plus.anclaAnual, anclaVisible: true, per: plus.perAnual, anterior: plus.anterior, oferta: true })}
<p class="plan__nota plan__nota--ahorro"><span class="save-badge" data-save-fallback${anualConAhorro ? raw(' hidden') : ''}>${plus.ahorroAnual}</span><span class="save-badge" data-plan="plus" data-save="annual"${anualConAhorro ? '' : raw(' hidden')}>${anualConAhorro ? ahorro(plus.ahorro, estado.pctAnual) : plus.ahorro}</span><span class="save-badge" data-oferta="ahorro" data-plantilla="${plus.ahorro}"></span></p>
<p class="plan__nota">${plus.impuestos}</p>
${etiquetaOferta(estado?.oferta)}
</div>`;

  return html`<section class="${cls('seccion seccion--gris planes', `planes--${pagina}`)}"${o.id ? html` id="${o.id}"` : ''}><div class="contenedor contenedor--precios">
${o.h1 ? html`<h1 class="titulo-pagina">${o.titulo}</h1>` : html`<h2 class="titulo-seccion titulo-seccion--centro mv-t">${o.titulo}</h2>`}
${o.subtitulo ? html`<p class="${cls('subtitulo-seccion', !o.h1 && 'mv-t')}">${o.subtitulo}</p>` : ''}
${enPrecios ? html`<div class="periodo-caja mv-t mv-d1"><fieldset class="periodo"><legend class="sr-only">${o.selector.leyenda}</legend>
<input type="radio" name="periodo" id="p-m" checked><label for="p-m">${o.selector.mensual}</label>
<input type="radio" name="periodo" id="p-a"><label for="p-a">${o.selector.anual}</label>
<span class="periodo__pastilla" aria-hidden="true"></span></fieldset></div>` : ''}
<div class="planes__rejilla">
<div class="plan mv-b">
${nombrePlan(gratis.nombre)}
<div><div class="cifra-fila"><span class="cifra cifra--gratis">${gratis.precio}<span class="period"> ${gratis.per}</span></span></div><p class="plan__nota">${gratis.nota}</p></div>
${boton({ ...gratis.accion, variante: 'linea', clase: 'plan__cta' })}
${lista(gratis.items)}
</div>
<div class="${cls('plan plan--plus mv-b mv-d1', enPrecios && 'pricing-card-extended featured')}">
${nombrePlan(plus.nombre)}
${enPrecios ? html`<div class="relevo"><div class="relevo__mensual">${mensual}</div><div class="relevo__anual">${anual}</div></div>` : mensual}
${boton({ ...plus.accion, clase: 'plan__cta' })}
${lista(plus.items, plus.prueba ? html`<p class="plan__nota plan__prueba">${plus.prueba}</p>` : '')}
</div>
</div>
${o.franja || ''}
${o.enlaces?.length ? html`<p class="planes__enlaces mv-t mv-d2">${o.enlaces.map((e) => enlace(e))}</p>` : ''}
</div></section>`;
}
