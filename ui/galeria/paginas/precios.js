// La página de Precios de Gmail en la galería: el bloque de precios con el selector Mensual / Anual
// (Precios elegida) y la tarjeta de Plus con las clases que lee offers-web.js.
import { html, precios as bloquePrecios } from '../../src/piezas/index.js';
import { urlDe } from '../../src/sitios.js';
import { cabeceraGmail, pieGmail, entradasPrecios } from '../gmail.js';

export const ruta = 'precios.html';
export const precios = true;
export const scripts = ['regional-pricing.js', 'offers-web.js'];
export const meta = (t) => ({ titulo: t('pricing.title'), descripcion: t('meta.description') });

export function cuerpo(ctx) {
  const { t, idioma } = ctx;
  return html`${cabeceraGmail(ctx, { flotante: false })}<main>
${bloquePrecios({ ...entradasPrecios(ctx), pagina: 'precios', id: 'precios', enlaces: [{ texto: t('pricing.compare'), href: urlDe('gmail', 'comparison.html', idioma) }] })}
</main>${pieGmail(ctx)}`;
}
