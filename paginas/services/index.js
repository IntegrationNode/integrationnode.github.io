// Servicios (tableros Servicios y ServiciosMovil, spec 124): el encabezado con sus líneas finas, el servicio estrella y
// las dos ofertas menores, y el contacto con el formulario y su «Gracias» en la página (estados Serv*). El envío lo hace
// services/formulario.js; sin JavaScript, el POST normal lleva lo mismo y Web3Forms lleva a la gracias del idioma
// (contracts/formularios-y-medicion.md).
import { html, hero, servicioDestacado, formulario } from '@integrationnode/ui/piezas';
import { urlDe } from '@integrationnode/ui/sitios';
import { cabeceraHub, pieHub } from '../../sitio/marco.js';
import { metaDe } from '../../sitio/cabecera-head.js';

export const ruta = 'services/index.html';
export const sistema = true;
export const prioridad = '0.8';
// El LCP es el titular (texto): sin precargar Inter se pinta antes, con «Inter Respaldo» (SC-005: 520 → 476 ms).
export const precargarFuente = false;
export const scripts = ['services/formulario.js'];

/** La clave de Web3Forms del formulario de consultoría (la de main). */
const ACCESS_KEY = '9741a17f-91d5-420a-85eb-4c4a988d83d9';
const CORREO = 'odoointegrations.team@gmail.com';

export const meta = (t, ctx) => metaDe(ctx, {}, {
  titulo: t('meta.services.title'), descripcion: t('meta.services.description'),
  ogTitulo: t('meta.services.ogTitle'), ogDescripcion: t('meta.services.ogDescription'),
});

export function cuerpo(ctx) {
  const { t, idioma } = ctx;
  const correo = html`<a href="mailto:${CORREO}">${CORREO}</a>`;
  return html`${cabeceraHub(ctx, { pagina: 'servicios' })}
<main>
${hero({
    titulo: t('services.heroTitle'), subtitulo: t('services.heroSubtitle'), accion: { texto: t('services.heroCta'), href: '#contact' },
    lineas: [
      [html`${t('services.proofPre')} <a href="${urlDe('gmail', '', idioma, { relativa: true })}">${t('products.gmailName')}</a> ${t('services.proofAnd')} <a href="${urlDe('shopify', '', idioma, { relativa: true })}">${t('products.shopifyName')}</a>.`],
      [html`${t('services.langsPre')} <strong>${t('services.langsLangs')}</strong> ${t('services.langsPost')}`],
    ],
  })}
${servicioDestacado({
    titulo: t('services.starTitle'), texto: t('services.starPain'),
    accion: { texto: t('services.starCta'), href: '#contact' },
    incluye: [
      [t('services.starItem1Title'), t('services.starItem1Text')],
      [t('services.starItem2Title'), t('services.starItem2Text')],
      [t('services.deliverableTitle'), t('services.deliverableText')],
    ],
    otros: [
      { titulo: t('services.alsoTitle'), texto: t('services.alsoText'), enlace: { texto: t('services.alsoCta'), href: '#contact' } },
      { titulo: t('services.mentionQuestion'), texto: t('services.mentionText'), enlace: { texto: t('services.mentionCta'), href: '#contact' } },
    ],
  })}
<section class="seccion seccion--gris seccion--centrada" id="contact"><div class="contenedor contenedor--texto">
<h2 class="titulo-seccion">${t('services.contactTitle')}</h2>
<p class="subtitulo-seccion subtitulo-seccion--cuerpo">${t('services.contactSub')} ${correo}.</p>
${formulario({
    id: 'contact-form', variante: 'contacto', accion: 'https://api.web3forms.com/submit', graciasCentrado: true,
    ocultos: [
      { nombre: 'access_key', valor: ACCESS_KEY },
      { nombre: 'subject', valor: t('services.formSubject') },
      { nombre: 'src', valor: 'direct', id: 'src-field' },
      { nombre: 'redirect', valor: t('links.thanks') },
    ],
    senuelo: 'botcheck',
    campos: [
      { tipo: 'texto', id: 'cf-name', nombre: 'name', etiqueta: t('services.formName'), obligatorio: true, autocompletar: 'name', error: t('services.formNameError') },
      { tipo: 'texto', id: 'cf-email', nombre: 'email', etiqueta: t('services.formEmail'), obligatorio: true, tipoInput: 'email', autocompletar: 'email', error: t('services.formEmailError') },
      { tipo: 'area', id: 'cf-need', nombre: 'need', etiqueta: t('services.formNeed'), obligatorio: true, filas: 5, placeholder: t('services.formNeedPlaceholder'), error: t('services.formNeedError') },
    ],
    enviar: { texto: t('services.formSend'), enviando: t('services.formSending') },
    errorRed: html`${t('services.formError')} ${correo}.`,
    gracias: { titulo: t('thanks.title'), texto: html`${t('thanks.subtitle')} ${correo}.` },
  })}
</div></section>
</main>
${pieHub(ctx, { pagina: 'servicios' })}`;
}
