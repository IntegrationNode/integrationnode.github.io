// Lista de espera de Outlook (tableros Outlook y OutlookMovil, spec 104 y 124): solo en inglés, textos en
// outlookPagina.* de locales/en.json. Contenido mínimo hasta la fase 6.
import { html, hero } from '@integrationnode/ui/piezas';
import { cabeceraHub, pieHub } from '../../sitio/marco.js';
import { metaDe } from '../../sitio/cabecera-head.js';

export const ruta = 'outlook-odoo/index.html';
export const sistema = true;
export const idiomas = ['en'];
export const prioridad = '0.6';

export const meta = (t, ctx) => metaDe(ctx, {}, { titulo: t('outlookPagina.meta.title'), descripcion: t('outlookPagina.meta.description') });

export function cuerpo(ctx) {
  const { t } = ctx;
  return html`${cabeceraHub(ctx, { pagina: 'outlook' })}
<main>${hero({ titulo: t('outlookPagina.meta.title') })}</main>
${pieHub(ctx, { pagina: 'outlook' })}`;
}
