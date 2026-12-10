// La portada aprobada de Gmail (Portada elegida, 9-dic) montada solo con piezas del sistema (SC-001).
import { html, hero, escenarioGmail, tarjetas, pasos, bloqueNegro, resenas, precios as bloquePrecios, preguntas, cierre, cls } from '../../src/piezas/index.js';
import { urlDe } from '../../src/sitios.js';
import { cabeceraGmail, pieGmail, entradasPrecios, CWS } from '../gmail.js';

export const ruta = 'portada.html';
export const precios = true;
export const scripts = ['regional-pricing.js', 'offers-web.js'];
export const meta = (t) => ({ titulo: t('meta.title'), descripcion: t('meta.description') });

export function cuerpo(ctx) {
  const { t, imagen, idioma } = ctx;
  const captura = (src, alt, sangra) => imagen({ src, ancho: 360, anchos: [321], alt, claseImg: cls('captura', sangra && 'captura--sangra', 'mv-c mv-d2') });
  const estadistica = t('reviews.stats', { users: '\u0000', countries: '\u0001' });
  const [, usuariosYUnion, paisesYFin] = estadistica.match(/^\u0000 (.*)\u0001(.*)$/) || [];
  const [usuarios, union] = usuariosYUnion ? [usuariosYUnion.trim().split(' ').slice(0, -1).join(' '), usuariosYUnion.trim().split(' ').slice(-1)[0]] : ['', ''];
  const [, paises, fin] = (paisesYFin || '').match(/^ ?(.*?)([.!]?)$/) || [];
  return html`${cabeceraGmail(ctx)}<main>
${hero({
    titulo: t('hero.title'), subtitulo: t('hero.subtitle'),
    accion: { texto: t('hero.install'), href: CWS }, secundario: { texto: t('hero.how'), href: '#pasos' },
    lineas: [t.lista('hero.compat'), t.lista('hero.price')], insignia: { texto: t('hero.featured'), href: CWS },
    escenario: escenarioGmail({ imagen, src: 'hero-screenshot.png', alt: t('hero.imgAlt') }),
  })}
${tarjetas({
    id: 'funciones', titulo: t('features.title'),
    ancha: { titulo: t('features.who.title'), texto: t('features.who.body'), imagen: captura('p-contacto.png', t('features.who.alt')) },
    medias: [
      { titulo: t('features.opps.title'), texto: t('features.opps.body'), imagen: captura('p-oport.png', t('features.opps.alt')) },
      { titulo: t('features.tasks.title'), texto: t('features.tasks.body'), imagen: captura('p-tareas.png', t('features.tasks.alt'), true), sangra: true },
    ],
  })}
${pasos({ id: 'pasos', titulo: t('steps.title'), pasos: t.lista('steps.items'), accion: { texto: t('steps.install'), href: CWS }, imagen: imagen({ src: 'form-conectar.png', ancho: 320, alt: t('steps.alt'), claseImg: 'captura mv-c mv-d2' }) })}
${bloqueNegro({ titulo: t('privacy.title'), texto: t('privacy.body'), enlace: { texto: t('privacy.link'), href: urlDe('gmail', 'privacy.html', idioma) } })}
${resenas({
    titulo: t('reviews.title'), etiquetaEstrellas: t('reviews.stars'),
    cifras: { usuarios, union, paises, fin, valores: { usuarios: 243, paises: 45 } },
    citas: t.lista('reviews.items').map(([texto, autor, fecha]) => ({ texto, autor, fecha })),
  })}
${bloquePrecios({
    ...entradasPrecios(ctx), pagina: 'portada', id: 'precios',
    enlaces: [{ texto: t('pricing.compare'), href: urlDe('gmail', 'comparison.html', idioma) }, { texto: t('pricing.teams'), href: urlDe('gmail', 'team.html', idioma) }],
  })}
${preguntas({ titulo: t('faq.title'), items: t.lista('faq.items') })}
${cierre({ titulo: t('close.title'), accion: { texto: t('close.install'), href: CWS }, secundario: { texto: t('close.pricing'), href: '#precios' }, linea: t.lista('close.line') })}
</main>${pieGmail(ctx)}`;
}
