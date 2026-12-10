// Los estados del precio aprobados («Estados del precio»: ancla A, tarjeta B), con importes de calculo.js:
// de lista, por país (25 %), oferta (25 %) y los dos a la vez; en la portada y en Precios.
import { html, precios as bloquePrecios } from '../../src/piezas/index.js';
import { calcular, formatear } from '../../src/precios/calculo.js';
import { entradasPrecios } from '../gmail.js';

export const ruta = 'precios-estados.html';
export const meta = () => ({ titulo: 'Estados del precio', descripcion: 'Galería del sistema' });

const OFERTA = { etiqueta: 'Black Friday', titulo: '25 % extra en Plus anual', nota: 'Sobre tu precio, el primer año. Desde la extensión, hasta el 1 de diciembre.' };

export function cuerpo(ctx) {
  const moneda = (x) => '$' + formatear(x, ctx.idioma);
  const estado = ({ pais = 0, oferta = 0 }) => {
    const c = calcular({ pais, oferta });
    return {
      mensual: moneda(c.mensual), anual: moneda(oferta ? c.primerAno : c.anual),
      pctMensual: pais || undefined,
      pctAnual: pais || oferta ? (oferta ? c.ahorroPrimerAno : c.ahorroAnual) : undefined,
      oferta: oferta ? OFERTA : undefined,
    };
  };
  const casos = [['de lista', {}], ['por país 25 %', { pais: 25 }], ['oferta 25 %', { oferta: 25 }], ['país 25 % + oferta 25 %', { pais: 25, oferta: 25 }]];
  return html`<main>${casos.map(([nombre, e]) => html`
${bloquePrecios({ ...entradasPrecios(ctx, estado(e)), pagina: 'portada', titulo: 'Portada · ' + nombre })}
${bloquePrecios({ ...entradasPrecios(ctx, estado(e)), pagina: 'precios', titulo: 'Precios · ' + nombre })}`)}</main>`;
}
