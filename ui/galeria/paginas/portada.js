// La portada aprobada de Gmail (Portada elegida, 9-dic) montada solo con piezas del sistema (SC-001).
import { html, hero, escenarioGmail, tarjetas, pasos, bloqueNegro, resenas, precios, preguntas, cierre, cls } from '../../src/piezas/index.js';
import { urlDe } from '../../src/sitios.js';
import { cabeceraGmail, pieGmail, CWS } from '../gmail.js';

export const ruta = 'portada.html';
export const meta = (t) => ({ titulo: t('meta.title'), descripcion: t('meta.description') });

export function cuerpo(ctx) {
  const { t, imagen, idioma } = ctx;
  const captura = (src, alt, sangra) => imagen({ src, ancho: 360, anchos: [321], alt, claseImg: cls('captura', sangra && 'captura--sangra', 'mv-c mv-d2') });
  const estadistica = t('reviews.stats', { users: '\u0000', countries: '\u0001' });
  const [, usuariosYUnion, paisesYFin] = estadistica.match(/^\u0000 (.*)\u0001(.*)$/) || [];
  const [usuarios, union] = usuariosYUnion ? [usuariosYUnion.trim().split(' ').slice(0, -1).join(' '), usuariosYUnion.trim().split(' ').slice(-1)[0]] : ['', ''];
  const [, paises, fin] = (paisesYFin || '').match(/^ ?(.*?)([.!]?)$/) || [];
  const plus = (k) => t(`pricing.plus.${k}`);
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
${precios({
    pagina: 'portada', id: 'precios', titulo: t('pricing.title'),
    gratis: { nombre: t('pricing.free.name'), precio: t('pricing.free.price'), per: t('pricing.free.per'), nota: t('pricing.free.note'), accion: { texto: t('pricing.free.cta'), href: CWS }, items: t.lista('pricing.free.items') },
    plus: {
      nombre: plus('name'), mensual: plus('price'), anual: plus('annualPrice'), anclaAnual: '228', per: plus('per'), perAnual: plus('annualPer'),
      notaAnual: plus('note').replace(/ Impuestos no incluidos\.| Zzgl\. Steuern\.| Steuern nicht inbegriffen\./, '').replace(plus('annualPrice'), '{anual}'),
      impuestos: (plus('note').match(/(Impuestos no incluidos\.|Zzgl\. Steuern\.|Steuern nicht inbegriffen\.)/) || [''])[0],
      ahorro: t('pricing.save'), ahorroAnual: t('pricing.save', { pct: 20 }), anterior: 'Precio anterior',
      accion: { texto: plus('cta'), href: CWS }, items: t.lista('pricing.plus.items'), prueba: plus('trial'),
    },
    enlaces: [{ texto: t('pricing.compare'), href: urlDe('gmail', 'comparison.html', idioma) }, { texto: t('pricing.teams'), href: urlDe('gmail', 'team.html', idioma) }],
  })}
${preguntas({ titulo: t('faq.title'), items: t.lista('faq.items') })}
${cierre({ titulo: t('close.title'), accion: { texto: t('close.install'), href: CWS }, secundario: { texto: t('close.pricing'), href: '#precios' }, linea: t.lista('close.line') })}
</main>${pieGmail(ctx)}`;
}
