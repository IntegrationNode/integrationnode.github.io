// Gracias de la lista de espera de Outlook (OutGracias, spec 104 y 124): la conversión del recuento. Solo en inglés.
// Contenido mínimo hasta la fase 6.
import { html, paginaGracias } from '@integrationnode/ui/piezas';
import { cabeceraHub, pieHub } from '../../../sitio/marco.js';
import { metaDe } from '../../../sitio/cabecera-head.js';

export const ruta = 'outlook-odoo/thanks/index.html';
export const sistema = true;
export const idiomas = ['en'];
export const indexar = false;

export const meta = (t, ctx) => metaDe(ctx, { indexar }, { titulo: t('outlookPagina.gracias.meta.title'), descripcion: t('outlookPagina.gracias.meta.description') });

export function cuerpo(ctx) {
  return html`${cabeceraHub(ctx, { pagina: 'outlook' })}
${paginaGracias({ titulo: ctx.t('outlookPagina.gracias.meta.title') })}
${pieHub(ctx, { pagina: 'outlook' })}`;
}
