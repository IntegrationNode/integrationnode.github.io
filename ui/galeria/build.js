// Galería del sistema (research R10): la portada de Gmail montada con las piezas y una página por pieza en
// cada estado, para compararlas con sus tableros del canvas. Se construye con baseUrl de camino «/» para
// que las rutas absolutas funcionen al servir galeria/dist/ como raíz (así la sirve medir.js).
import { construirSitio } from '../src/build.js';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const raiz = dirname(fileURLToPath(import.meta.url));
const comunes = { users: 243, countries: 45, price: '19 $' };

export const config = {
  raiz,
  baseUrl: 'https://galeria.test/',
  idiomas: ['es', 'de'],
  idiomaPorDefecto: 'es',
  variables: { es: comunes, de: comunes },
  scripts: ['regional-pricing.js', 'offers-web.js'],
};

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify(await construirSitio(config)));
