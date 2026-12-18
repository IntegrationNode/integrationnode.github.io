// Configuración del arnés del sitio de prueba (test/arnes.test.js): otra base, menos idiomas visuales, una página con
// casos propios (como la desinstalación de Shopify) y la referencia en una rama local.
const LOCALES = { en: 'en-US', es: 'es-ES' };

export default {
  base: '/prueba/',
  idiomasVisual: ['en', 'es'],
  referencia: 'main',
  rendimiento: ['index.html'],
  contratos: 'contratos.spec.js',
  ahora: null,
  anchos: { visual: [390, 1440] },
  casos: (ruta, { urlDe }) => (ruta === 'baja/index.html'
    ? ['en', 'es'].map((idioma) => ({ idioma, url: `${urlDe(ruta, 'en')}#l=${idioma}`, locale: LOCALES[idioma] }))
    : null),
};
