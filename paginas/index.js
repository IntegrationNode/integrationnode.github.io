// Portada del hub (tableros Hub y HubMovil, spec 124). Contenido mínimo hasta la fase 4: marco y titular.
import { html, hero } from '@integrationnode/ui/piezas';
import { cabeceraHub, pieHub } from '../sitio/marco.js';
import { metaDe } from '../sitio/cabecera-head.js';

export const ruta = 'index.html';
export const sistema = true;
export const prioridad = '1.0';

export const meta = (t, ctx) => metaDe(ctx, {}, {
  titulo: t('meta.index.title'), descripcion: t('meta.index.description'),
  ogTitulo: t('meta.index.ogTitle'), ogDescripcion: t('meta.index.ogDescription'),
});

export function cuerpo(ctx) {
  const { t } = ctx;
  return html`${cabeceraHub(ctx, { pagina: 'portada' })}
<main>${hero({ titulo: t('hero.title'), subtitulo: t('hero.subtitle') })}</main>
${pieHub(ctx, { pagina: 'portada' })}`;
}
