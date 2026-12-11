// T054: el marcado de la pieza precios es el que leen regional-pricing.js y offers-web.js hoy (selectores
// copiados de odoo-integration-gmail-docs/regional-pricing.js y offers-web.js, dic-2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { importar } from './ayuda/sitio.js';
import { muestraPrecios } from './ayuda/muestras.js';

const { precios } = await importar('src/piezas/index.js');
const html = (pagina, estado) => String(precios(muestraPrecios(pagina, estado)));

test('importes: [data-plan][data-price] con formato large o text', () => {
  const h = html('precios');
  assert.match(h, /<span class="amount" data-plan="plus" data-price="monthly" data-price-format="large">19<\/span>/);
  assert.match(h, /data-plan="plus" data-price="annual" data-price-format="large">182,40</);
  assert.match(h, /data-plan="plus" data-price="annual" data-price-format="text">182,40</);
});

test('anclas: <s class="price-anchor"> con .sr-only y el importe en [data-plan][data-anchor]; mensual oculta de inicio', () => {
  const h = html('precios');
  assert.match(h, /<s class="price-anchor" hidden><span class="sr-only">Precio anterior<\/span><span class="anchor-currency">\$<\/span><span data-plan="plus" data-anchor="monthly">19<\/span><\/s>/);
  assert.match(h, /<s class="price-anchor"><span class="sr-only">Precio anterior<\/span><span class="anchor-currency">\$<\/span><span data-plan="plus" data-anchor="annualList">228<\/span><\/s>/);
});

test('insignias: [data-plan][data-save][hidden] con {pct} y su [data-save-fallback] en el mismo padre', () => {
  const h = html('precios');
  assert.match(h, /<span class="save-badge" data-plan="plus" data-save="monthly" hidden>Ahorra \{pct\}%<\/span>/);
  assert.match(h, /<p class="plan__nota plan__nota--ahorro"><span class="save-badge" data-save-fallback>Ahorra 20%<\/span><span class="save-badge" data-plan="plus" data-save="annual" hidden>Ahorra \{pct\}%<\/span><span class="save-badge" data-oferta="ahorro" data-plantilla="Ahorra \{pct\}%"><\/span><\/p>/);
});

test('CARD_ANCHOR de offers-web.js solo en Precios (la portada cuenta como home)', () => {
  const enPrecios = html('precios');
  assert.match(enPrecios, /class="plan plan--plus mv-b mv-d1 pricing-card-extended featured"/);
  assert.match(enPrecios, /class="price-annual-option"/);
  const portada = html('portada');
  assert.doesNotMatch(portada, /pricing-card-extended|price-annual-option/);
  assert.doesNotMatch(portada, /name="periodo"/, 'la portada no lleva el selector Mensual / Anual (FR-007)');
});

test('selector Mensual / Anual solo CSS, con leyenda accesible', () => {
  const h = html('precios');
  assert.match(h, /<fieldset class="periodo"><legend class="sr-only">Periodo de facturación<\/legend>/);
  assert.match(h, /<input type="radio" name="periodo" id="p-m" checked><label for="p-m">Mensual<\/label>/);
  assert.doesNotMatch(h, /<script/);
});

test('los huecos de la oferta del primer año: solo en la vista Anual de Precios, fuera de [data-price] y [data-save] (1.2.0)', () => {
  const h = html('precios');
  const anual = h.slice(h.indexOf('relevo__anual'));
  assert.match(anual, /<span class="cifra" data-oferta="cifra">\$<span data-oferta="importe"><\/span><span class="period"> \/año<\/span><\/span>/);
  assert.match(anual, /<span class="save-badge" data-oferta="ahorro" data-plantilla="Ahorra \{pct\}%"><\/span>/);
  assert.doesNotMatch(h, /data-oferta[^>]*data-(price|save)=|data-(price|save)=[^>]*data-oferta/);
  assert.equal((h.match(/data-oferta="/g) || []).length, 3);
  assert.doesNotMatch(html('portada'), /data-oferta/);
  assert.doesNotMatch(h, /annualOffer/);
});

test('estado de galería: importes calculados, ancla e insignias visibles', () => {
  const h = html('portada', { mensual: '$14,25', anual: '$136,80', pctMensual: 25, pctAnual: 40 });
  assert.match(h, /<s class="price-anchor"><span class="sr-only">Precio anterior<\/span><span class="anchor-currency">\$<\/span><span data-plan="plus" data-anchor="monthly">19<\/span><\/s>/);
  assert.match(h, /data-price="monthly" data-price-format="large">14,25</);
  assert.match(h, /data-save="monthly">Ahorra 25%</);
});
