// Idiomas y base del hub (spec 124, research R3). El inglés va en la raíz del dominio; los demás, en su carpeta.
export const IDIOMAS = ['en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'pl'];
export const IDIOMA_POR_DEFECTO = 'en';
// El nombre de cada idioma escrito en su idioma (selector de idioma y menú ☰).
export const NOMBRES = {
  en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch', it: 'Italiano', pt: 'Português', nl: 'Nederlands', pl: 'Polski',
};
export const BASE = 'https://integrationnode.com/';

const profundidad = (ruta) => ruta.split('/').length - 1;

// Hasta la raíz del sitio, para los recursos (CSS, scripts, imágenes): '', '../' o '../../'.
export const prefijo = ({ idioma, ruta }) => '../'.repeat((idioma === IDIOMA_POR_DEFECTO ? 0 : 1) + profundidad(ruta));
