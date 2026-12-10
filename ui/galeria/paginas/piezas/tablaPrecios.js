// Galería: tabla de Precios (TablaB, TablaBMovil) y franja de Team (Precios elegida), dentro del bloque de precios
// de la página de Precios. Textos copiados de los tableros.
import { html, precios } from '../../../src/piezas/index.js';
import { tablaPrecios } from '../../../src/piezas/tablaPrecios.js';
import { franjaTeam } from '../../../src/piezas/franjaTeam.js';
import grupos from '../../datos/tabla-precios.es.json' with { type: 'json' };

export const ruta = 'piezas/tablaPrecios.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · tablaPrecios y franjaTeam', descripcion: 'Tabla de funciones de Precios y franja de Team en sus estados.' });

const CWS = 'https://chromewebstore.google.com/detail/odoo-integration-for-gmail/';

export function cuerpo({ t }) {
  const plus = (k) => t(`pricing.plus.${k}`);
  const franja = franjaTeam({
    nombre: 'Team',
    texto: 'El plan Team incluye todas las funciones de Plus más facturación centralizada y gestión de asientos.',
    precio: { importe: '$19', per: '/asiento/mes', anterior: 'Precio anterior' },
    nota: 'Desde 3 asientos. 20 % menos desde 5 asientos y 28 % desde 10. Impuestos no incluidos.',
    accion: { texto: 'Ver el plan de equipo', href: 'team.html' },
  });
  return html`<main><h1 class="sr-only">Galería · tablaPrecios y franjaTeam</h1>
<div data-galeria="PreciosElegida">${precios({
    pagina: 'precios', id: 'precios', titulo: t('pricing.title'),
    selector: { leyenda: 'Periodo de facturación', mensual: t('pricing.monthly'), anual: t('pricing.annual') },
    gratis: { nombre: t('pricing.free.name'), precio: t('pricing.free.price'), per: t('pricing.free.per'), nota: t('pricing.free.note'), accion: { texto: t('pricing.free.cta'), href: CWS }, items: t.lista('pricing.free.items') },
    plus: {
      nombre: plus('name'), mensual: plus('price'), anual: plus('annualPrice'), anclaAnual: '228', per: plus('per'), perAnual: plus('annualPer'),
      notaAnual: 'O {anual} al año, un 20 % menos.', impuestos: 'Impuestos no incluidos.',
      ahorro: t('pricing.save'), ahorroAnual: t('pricing.save', { pct: 20 }), anterior: 'Precio anterior',
      accion: { texto: plus('cta'), href: CWS }, items: t.lista('pricing.plus.items'), prueba: plus('trial'),
    },
    franja,
    enlaces: [{ texto: 'Ver la comparación completa', href: '#full-comparison' }],
  })}</div>
<div data-galeria="TablaB">${tablaPrecios({
    id: 'full-comparison', titulo: 'Comparación detallada de funciones', etiquetaFuncion: 'Función',
    etiquetas: { si: 'Incluido', no: 'No incluido' },
    columnas: [
      { nombre: 'Gratis', precio: { importe: '$0' } },
      { nombre: 'Plus', precio: { importe: '$19', per: '/mes', plan: 'plus', clave: 'monthly' }, destacado: true },
    ],
    grupos,
    nota: { texto: 'El plan Team incluye todas las funciones de Plus más facturación centralizada y gestión de asientos.', enlace: { texto: 'Ver el plan de equipo', href: 'team.html' } },
  })}</div>
</main>`;
}
