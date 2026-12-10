import { construirSitio, vigilar } from '@integrationnode/ui/build';
import { lecturaSimple } from './lectura.js';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const raiz = dirname(fileURLToPath(import.meta.url));
export const config = {
  raiz, baseUrl: 'https://integrationnode.com/gmail-odoo/', idiomas: ['en', 'es', 'de'],
  cabecera: '<!-- GA4 y Ahrefs de Gmail -->', plantillas: { lectura: lecturaSimple('gmail') },
};
if (process.argv.includes('--watch')) vigilar(raiz, fileURLToPath(import.meta.url));
else console.log(JSON.stringify(await construirSitio(config)));
