#!/usr/bin/env node
// `integrationnode-arnes`: el arnés de diseño de los sitios (spec 037 de la web de Shopify, contracts/arnes-en-paquete.md).
// Se lanza desde la raíz del sitio, que tiene su `arnes.config.js`: en su package.json, "check:design": "integrationnode-arnes".
import { main } from '../arnes/ejecutar.js';

await main();
