// Playwright y axe, los del sitio (spec 037 de la web de Shopify, research R4): son `peerDependencies` del paquete.
// Se cargan desde la raíz del sitio y no desde aquí porque Playwright falla si se carga dos veces («Requiring
// @playwright/test second time»): la capa de contratos del sitio importa el suyo, y el paquete puede tener otro en su
// propio node_modules (el hub, que lo usa desde ui/ con sus devDependencies instaladas).
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { SITIO } from './config.js';

const delSitio = createRequire(join(SITIO, 'package.json'));
const pw = delSitio('@playwright/test');

export const { test, expect, defineConfig } = pw;
export const rutaAxe = () => delSitio.resolve('axe-core/axe.min.js');
