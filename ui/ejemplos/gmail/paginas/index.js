import { html, hero } from '@integrationnode/ui/piezas';
import { marco } from '../marco.js';

export const ruta = 'index.html';
export const prioridad = '1.0';
export const meta = (t) => ({ titulo: t('portada.titulo'), descripcion: t('portada.descripcion') });
export function cuerpo(ctx) {
  const { t } = ctx;
  const producto = { nombre: t('portada.producto'), href: ctx.enlace('index.html'), secciones: [{ texto: t('nav.precios'), href: '#precios' }], accion: { texto: t('portada.accion'), href: '#' } };
  const { cabecera, pie } = marco(ctx, { sitio: 'gmail', producto });
  return html`${cabecera}<main>${hero({ titulo: t('portada.titulo'), subtitulo: t('portada.descripcion'), accion: { texto: t('portada.accion'), href: '#' } })}</main>${pie}`;
}
