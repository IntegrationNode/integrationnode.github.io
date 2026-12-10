// T056: los scripts de producción de Gmail (regional-pricing.js y offers-web.js) sobre el marcado de la pieza
// precios, con un descuento por país y una oferta simulados. Sin red: ParityDeals y offers/v1.json se
// sirven con ctx.route; gtag se sustituye por una función que apunta los eventos.
async (page) => {
  const ROOT = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/web-galeria/';
  const GMAIL = '/home/lacho/PycharmProjects/mail-client-extensions/odoo-integration-gmail-docs/';
  const hoy = new Date();
  const dia = (d) => new Date(hoy.getTime() + d * 864e5).toISOString().slice(0, 16);
  // La oferta real de Gmail (offers/v1.json) con las fechas movidas a hoy, para que esté en curso.
  const real = {"offers": [{"id": "black-friday-2026", "starts": "2026-11-23T00:00", "ends": "2026-12-01T23:59", "audience": "free", "texts": {"en": {"label": "Black Friday", "title": "Extra 25% off Plus yearly", "body": "On top of your price, for the first year.", "banner": "Extra 25% off your price on the yearly plan, for the first year"}, "es": {"label": "Black Friday", "title": "25 % extra en Plus anual", "body": "Sobre tu precio, el primer año.", "banner": "25 % extra sobre tu precio en el plan anual, el primer año"}, "fr": {"label": "Black Friday", "title": "25 % de remise en plus sur Plus annuel", "body": "Sur votre prix, la première année.", "banner": "25 % de remise en plus sur votre prix avec le plan annuel, la première année"}, "de": {"label": "Black Friday", "title": "Zusätzlich 25 % auf Plus jährlich", "body": "Auf Ihren Preis, im ersten Jahr.", "banner": "Zusätzlich 25 % auf Ihren Preis im Jahresplan, im ersten Jahr"}, "it": {"label": "Black Friday", "title": "25% di sconto in più su Plus annuale", "body": "Sul tuo prezzo, per il primo anno.", "banner": "25% di sconto in più sul tuo prezzo con il piano annuale, per il primo anno"}, "nl": {"label": "Black Friday", "title": "25% extra korting op Plus jaarlijks", "body": "Op uw prijs, het eerste jaar.", "banner": "25% extra korting op uw prijs bij het jaarplan, het eerste jaar"}, "pt_BR": {"label": "Black Friday", "title": "25% a mais de desconto no Plus anual", "body": "Sobre o seu preço, no primeiro ano.", "banner": "25% a mais de desconto sobre o seu preço no plano anual, no primeiro ano"}}}]};
  const oferta = { offers: [{ ...real.offers[0], starts: dia(-1), ends: dia(5) }] };
  const caso = async (ruta, { pais = 0, conOferta = false } = {}) => {
    const ctx = await page.context().browser().newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.route('https://api.paritydeals.com/**', r => r.fulfill({ json: pais ? { discountPercentage: pais, country: 'Prueba' } : { discountPercentage: 0 } }));
    await ctx.route('http://sitio.test/**', r => {
      const q = new URL(r.request().url()).pathname;
      if (q === '/regional-pricing.js' || q === '/offers-web.js') return r.fulfill({ path: GMAIL + q.slice(1), contentType: 'application/javascript' });
      if (q === '/offers/v1.json') return conOferta ? r.fulfill({ json: oferta }) : r.fulfill({ json: { offers: [] } });
      return r.fulfill({ path: ROOT + decodeURIComponent(q.slice(1)) });
    });
    await ctx.addInitScript(() => { window.__eventos = []; window.gtag = (...a) => window.__eventos.push(a); });
    const p = await ctx.newPage();
    const errores = []; p.on('pageerror', e => errores.push(e.message));
    await p.goto('http://sitio.test' + ruta, { waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const txt = (s) => { const e = document.querySelector(s); return e ? e.textContent.trim() : null; };
      const visible = (s) => { const e = document.querySelector(s); return !!e && !e.closest('[hidden]') && getComputedStyle(e).display !== 'none'; };
      return {
        mensual: txt('[data-price="monthly"]'), anual: txt('[data-price="annual"][data-price-format="text"]'),
        anclaMensual: visible('[data-anchor="monthly"]'), ahorroMensual: visible('[data-save="monthly"]') ? txt('[data-save="monthly"]') : null,
        ahorroAnual: document.querySelector('[data-save="annual"]') && !document.querySelector('[data-save="annual"]').hidden ? txt('[data-save="annual"]') : null,
        opacidad: getComputedStyle(document.querySelector('[data-price="monthly"]')).opacity,
        franja: !!document.querySelector('.offer-banner'), franjaBoton: txt('.offer-banner__cta'),
        etiqueta: !!document.querySelector('.price-annual-option + .offer-tag'),
        eventos: window.__eventos.map(e => e[0] === 'event' ? e[1] + ':' + JSON.stringify(e[2] || {}) : null).filter(Boolean),
      };
    });
    if (r.franja) { await p.evaluate(() => document.querySelector('.offer-banner__cta').addEventListener('click', e => e.preventDefault())); await p.click('.offer-banner__cta'); r.clic = await p.evaluate(() => window.__eventos.filter(e => e[1] === 'offer_banner_clicked').map(e => e[2].page)); }
    r.errores = errores;
    await ctx.close();
    return r;
  };
  return {
    'precios, de lista': await caso('/precios.html'),
    'precios, país 25 %': await caso('/precios.html', { pais: 25 }),
    'precios, país 25 % + oferta': await caso('/precios.html', { pais: 25, conOferta: true }),
    'portada, oferta': await caso('/portada.html', { conOferta: true }),
  };
}
