// Servicios (tableros Servicios y ServiciosMovil, spec 124). Contenido mínimo hasta la fase 5: marco y titular.
import { html, hero } from '@integrationnode/ui/piezas';
import { cabeceraHub, pieHub } from '../../sitio/marco.js';
import { metaDe } from '../../sitio/cabecera-head.js';

export const ruta = 'services/index.html';
export const sistema = true;
export const prioridad = '0.8';

export const meta = (t, ctx) => metaDe(ctx, {}, {
  titulo: t('meta.services.title'), descripcion: t('meta.services.description'),
  ogTitulo: t('meta.services.ogTitle'), ogDescripcion: t('meta.services.ogDescription'),
});

export function cuerpo(ctx) {
  const { t } = ctx;
  return html`${cabeceraHub(ctx, { pagina: 'servicios' })}
<main>${hero({ titulo: t('services.heroTitle'), subtitulo: t('services.heroSubtitle') })}</main>
${pieHub(ctx, { pagina: 'servicios' })}`;
}
