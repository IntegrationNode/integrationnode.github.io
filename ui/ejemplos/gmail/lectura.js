// Plantilla de lectura de los ejemplos: el fragmento de contenido/ entre la cabecera y el pie del sitio.
import { html, raw } from '@integrationnode/ui/html';
import { marco } from './marco.js';

export const lecturaSimple = (sitio) => (ctx) => {
  const { cabecera, pie } = marco(ctx, { sitio });
  return html`${cabecera}<main class="seccion"><article class="contenedor contenedor--texto">${raw(ctx.contenido)}</article></main>${pie}`;
};
