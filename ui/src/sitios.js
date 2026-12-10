// Enlaces entre los sitios de IntegrationNode (research R3). El idioma por defecto (inglés) va en la raíz
// de cada sitio; Outlook solo existe en inglés y nunca lleva prefijo. El parámetro ?src= mide de dónde llega
// la visita a Servicios y a Outlook (recuento de la spec 104): solo se aceptan los valores que se usan hoy.
const DOMINIO = 'https://integrationnode.com';

export const SITIOS = {
  hub: '/',
  gmail: '/gmail-odoo/',
  shopify: '/shopify-odoo/',
  outlook: '/outlook-odoo/',
};

export const IDIOMA_POR_DEFECTO = 'en';
const SOLO_INGLES = new Set(['outlook']);

// Valores de ?src= por destino: la lista permitida de services/index.html y los de Outlook (spec 104).
export const SRC = {
  servicios: ['hub', 'gmail', 'shopify'],
  outlook: ['menu', 'home', 'comparison'],
};

/**
 * urlDe('gmail', 'pricing.html', 'es') → https://integrationnode.com/gmail-odoo/es/pricing.html
 * urlDe('hub', 'services/', 'es', { src: 'gmail' }) → https://integrationnode.com/es/services/?src=gmail
 * urlDe('outlook', '', 'de', { src: 'menu' }) → https://integrationnode.com/outlook-odoo/?src=menu
 * Con { relativa: true } devuelve el camino sin dominio (/es/services/…).
 */
export function urlDe(sitio, ruta = '', idioma = IDIOMA_POR_DEFECTO, { src, relativa = false } = {}) {
  const base = SITIOS[sitio];
  if (!base) throw new Error(`[sitios] Sitio desconocido «${sitio}»`);
  const prefijo = SOLO_INGLES.has(sitio) || idioma === IDIOMA_POR_DEFECTO ? '' : `${idioma}/`;
  let camino = `${base}${prefijo}${ruta}`;
  if (src !== undefined) {
    const destino = sitio === 'outlook' ? 'outlook' : sitio === 'hub' && ruta.startsWith('services') ? 'servicios' : null;
    if (!destino) throw new Error(`[sitios] ?src= solo se usa hacia Servicios y Outlook (${sitio}/${ruta})`);
    if (!SRC[destino].includes(src)) throw new Error(`[sitios] ?src=${src} no es un origen de ${destino} (${SRC[destino].join(', ')})`);
    camino += `?src=${src}`;
  }
  return relativa ? camino : DOMINIO + camino;
}
