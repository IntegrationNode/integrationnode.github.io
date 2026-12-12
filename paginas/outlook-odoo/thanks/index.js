// Gracias de la lista de espera de Outlook (OutGracias, spec 104 y 124): la conversión del recuento, con el ?src= que
// pone el formulario. Solo en inglés, sin selector de idioma y con el pie sin el enlace a Outlook.
import { html, paginaGracias } from '@integrationnode/ui/piezas';
import { cabeceraHub, pieHub } from '../../../sitio/marco.js';
import { metaDe } from '../../../sitio/cabecera-head.js';

export const ruta = 'outlook-odoo/thanks/index.html';
export const sistema = true;
export const idiomas = ['en'];
export const indexar = false;

export const meta = (t, ctx) => metaDe(ctx, { indexar }, { titulo: t('outlookPagina.gracias.meta.title'), descripcion: t('outlookPagina.gracias.meta.description') });

export function cuerpo(ctx) {
  const { t } = ctx;
  return html`${cabeceraHub(ctx, { pagina: 'outlook' })}
${paginaGracias({
    titulo: t('outlookPagina.gracias.title'), texto: t('outlookPagina.gracias.text'),
    accion: { texto: t('outlookPagina.gracias.cta'), href: 'https://integrationnode.com/gmail-odoo/' },
  })}
${pieHub(ctx, { pagina: 'outlook' })}`;
}
