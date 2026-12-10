// Galería: la barra de producto a 390 px en los 8 idiomas de Gmail y en Shopify (español), con el botón corto
// de BarraA (T064, FR-007). Los textos de los idiomas que la web nueva aún no tiene son de prueba: los de
// verdad salen de la revisión de textos (docs/web/maquetas/textos-pendientes-2026-12-09.md, nav.installShort).
import { html, barraProducto } from '../../../src/piezas/index.js';

export const ruta = 'piezas/barras.html';
export const idiomas = ['es'];
export const indexar = false;
export const meta = () => ({ titulo: 'Galería · barra de producto en los idiomas', descripcion: 'Barra de producto con su botón corto en móvil.' });

// idioma, nombre del producto, secciones, botón y su texto corto.
const BARRAS = [
  ['es', 'Integración con Gmail', ['Funciones', 'Precios', 'Guía de usuario', 'Blog'], 'Instalar gratis', 'Instalar'],
  ['en', 'Gmail integration', ['Features', 'Pricing', 'User guide', 'Blog'], 'Install free', 'Install'],
  ['de', 'Integration mit Gmail', ['Funktionen', 'Preise', 'Benutzerhandbuch', 'Blog'], 'Kostenlos installieren', 'Installieren'],
  ['fr', 'Intégration avec Gmail', ['Fonctionnalités', 'Tarifs', 'Guide', 'Blog'], 'Installer gratuitement', 'Installer'],
  ['it', 'Integrazione con Gmail', ['Funzionalità', 'Prezzi', 'Guida utente', 'Blog'], 'Installa gratis', 'Installa'],
  ['pt', 'Integração com o Gmail', ['Recursos', 'Preços', 'Guia do usuário', 'Blog'], 'Instalar grátis', 'Instalar'],
  ['nl', 'Integratie met Gmail', ['Functies', 'Prijzen', 'Handleiding', 'Blog'], 'Gratis installeren', 'Installeren'],
  ['pl', 'Integracja z Gmailem', ['Funkcje', 'Cennik', 'Przewodnik', 'Blog'], 'Pobierz rozszerzenie', 'Zainstaluj'],
  ['es', 'Integración con Shopify', ['Funciones', 'Precios', 'Guía de usuario', 'Blog'], 'Obtener extensión', 'Obtener'],
];

export const cuerpo = () => html`<main><h1 class="sr-only">Galería · barra de producto en los idiomas</h1>${BARRAS.map(([l, nombre, secciones, texto, corto], i) => html`<section data-galeria="barra-${i}" lang="${l}" aria-label="${nombre} (${l})">${barraProducto({
  nombre, href: '#', etiquetaSecciones: nombre, idSecciones: `ui-secciones-${i}`,
  secciones: secciones.map((texto) => ({ texto, href: '#' })), accion: { texto, corto, href: '#' },
})}</section>`)}</main>`;
