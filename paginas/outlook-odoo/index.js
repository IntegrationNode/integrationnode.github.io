// Lista de espera de Outlook (tableros Outlook y OutlookMovil, spec 104 y 124): solo en inglés, textos en
// outlookPagina.* de locales/en.json. Barra de producto sin secciones y su barra flotante (ficha 3), el encabezado, las
// tres promesas y el formulario (ficha 16), sin «Gracias» propio: el éxito lleva a /outlook-odoo/thanks/?src=…, la
// conversión del recuento de la 104. El envío, en outlook-odoo/formulario.js (contracts/formularios-y-medicion.md).
import { html, hero, columnas, formulario, barraProducto, barraFlotante } from '@integrationnode/ui/piezas';
import { cabeceraHub, pieHub } from '../../sitio/marco.js';
import { metaDe } from '../../sitio/cabecera-head.js';

export const ruta = 'outlook-odoo/index.html';
export const sistema = true;
export const idiomas = ['en'];
export const prioridad = '0.6';
export const scripts = ['outlook-odoo/formulario.js'];

const ACCESS_KEY = '9741a17f-91d5-420a-85eb-4c4a988d83d9';
const CORREO = 'odoointegrations.team@gmail.com';

export const meta = (t, ctx) => metaDe(ctx, {}, { titulo: t('outlookPagina.meta.title'), descripcion: t('outlookPagina.meta.description') });

export function cuerpo(ctx) {
  const { t } = ctx;
  const f = (k) => t(`outlookPagina.form.${k}`);
  const unirse = { texto: t('outlookPagina.hero.cta'), href: '#waitlist' };
  const producto = barraProducto({ nombre: t('nav.outlook'), href: '/outlook-odoo/', accion: unirse });
  const flotante = barraFlotante({ nombre: t('nav.outlook'), href: '/outlook-odoo/', accion: unirse });
  return html`${cabeceraHub(ctx, { pagina: 'outlook', producto, flotante })}
<main>
${hero({
    titulo: t('outlookPagina.hero.title'), subtitulo: t('outlookPagina.hero.subtitle'), accion: unirse,
    lineas: [[html`${t('outlookPagina.hero.proofPre')} <a href="/gmail-odoo/">${t('outlookPagina.hero.proofGmail')}</a>. <a href="https://chromewebstore.google.com/detail/hfnfieecjinfkhbhpoigfnnddpfoeomm/reviews">${t('outlookPagina.hero.reviews')}</a>.`]],
  })}
${columnas({ items: t.lista('outlookPagina.puntos').map((p) => [p.title, p.text]), parrafo: t('outlookPagina.why') })}
<section class="seccion seccion--gris seccion--centrada" id="waitlist"><div class="contenedor contenedor--texto">
<h2 class="titulo-seccion">${f('title')}</h2>
<p class="subtitulo-seccion subtitulo-seccion--cuerpo">${f('sub')}</p>
${formulario({
    id: 'contact-form', variante: 'lista', accion: 'https://api.web3forms.com/submit',
    ocultos: [
      { nombre: 'access_key', valor: ACCESS_KEY },
      { nombre: 'subject', valor: 'Outlook waitlist' },
      { nombre: 'from_name', valor: 'integrationnode.com/outlook-odoo' },
      { nombre: 'src', valor: 'direct', id: 'src-field' },
      { nombre: 'redirect', valor: 'https://integrationnode.com/outlook-odoo/thanks/' },
    ],
    senuelo: 'botcheck',
    campos: [
      { tipo: 'texto', id: 'wl-email', nombre: 'email', etiqueta: f('email'), obligatorio: true, tipoInput: 'email', autocompletar: 'email', placeholder: f('emailPlaceholder'), error: f('emailError') },
      { tipo: 'tarjetas', id: 'wl-use', nombre: 'outlook_use', etiqueta: f('use'), obligatorio: true, error: f('useError'), opciones: [
        { valor: 'browser', texto: f('useBrowser'), detalle: f('useBrowserDetail') },
        { valor: 'desktop', texto: f('useDesktop'), detalle: f('useDesktopDetail') },
        { valor: 'both', texto: f('useBoth') },
      ] },
      { tipo: 'pildoras', id: 'wl-size', nombre: 'team_size', etiqueta: f('size'), obligatorio: true, sinMarca: true, error: f('sizeError'),
        opciones: [['1', f('size1')], ['2-5', f('size2')], ['6-20', f('size3')], ['21+', f('size4')]].map(([valor, texto]) => ({ valor, texto })) },
    ],
    enviar: { texto: f('send'), enviando: f('sending') },
    errorRed: html`${f('error')} <a href="mailto:${CORREO}">${CORREO}</a>.`,
    nota: html`${f('consentPre')} <a href="/gmail-odoo/privacy.html#website-forms">${f('consentLink')}</a>.`,
  })}
</div></section>
</main>
${pieHub(ctx, { pagina: 'outlook' })}`;
}
