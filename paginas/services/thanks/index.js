// Gracias de Servicios, la del envío sin JavaScript (spec 124: sin tablero propio, la pieza de OutGracias).
import { html, paginaGracias } from '@integrationnode/ui/piezas';
import { cabeceraHub, pieHub, enlaceHub } from '../../../sitio/marco.js';
import { metaDe } from '../../../sitio/cabecera-head.js';

export const ruta = 'services/thanks/index.html';
export const sistema = true;
export const indexar = false;

export const meta = (t, ctx) => metaDe(ctx, { indexar }, { titulo: t('meta.thanks.title'), descripcion: t('meta.thanks.description') });

export function cuerpo(ctx) {
  const { t, idioma } = ctx;
  return html`${cabeceraHub(ctx, { pagina: 'servicios' })}
${paginaGracias({
    titulo: t('thanks.title'),
    texto: html`${t('thanks.subtitle')} <a href="mailto:odoointegrations.team@gmail.com">odoointegrations.team@gmail.com</a>.`,
    accion: { texto: t('thanks.cta'), href: enlaceHub('services/', idioma) },
  })}
${pieHub(ctx, { pagina: 'servicios' })}`;
}
