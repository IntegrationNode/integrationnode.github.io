// Build del hub con @integrationnode/ui (spec 124, research R3; el de la web de Gmail, spec 122). `npm run build`
// construye en dist/ y publica en la raíz del repo, que es lo que sirve GitHub Pages; `npm run dev` lo repite al
// guardar.
//
// Publicar (research R2): copia a la raíz lo que genera el build (las páginas, los recursos y el sitemap), borra lo
// que estaba en el manifiesto anterior (.salida.json) y ya no se genera, y no toca nada que no esté en él. La raíz es
// del dominio entero: CNAME, robots.txt, favicon.png, odoo-integration-gmail-docs/ (redirects) y ui/ (el paquete)
// no son del build y nunca se tocan.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, copyFileSync, rmSync, rmdirSync, renameSync } from 'node:fs';
import { join, dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { construirSitio, vigilar } from '@integrationnode/ui/build';
import { cabeceraSitio } from './sitio/cabecera-head.js';
import { IDIOMAS, IDIOMA_POR_DEFECTO, BASE } from './sitio/prefijo.js';

export const RAIZ = dirname(fileURLToPath(import.meta.url));
const MANIFIESTO = '.salida.json';

// Los scripts del sitio que cargan las páginas (research R7): el envío de cada formulario. El build los copia tal cual.
export const SCRIPTS = ['services/formulario.js', 'outlook-odoo/formulario.js'];

export const config = (raiz = RAIZ) => ({
  raiz, baseUrl: BASE, idiomas: IDIOMAS, idiomaPorDefecto: IDIOMA_POR_DEFECTO, comunes: ['sitio/'],
  scripts: SCRIPTS, cabecera: cabeceraSitio,
  // La hoja solo con las piezas que usan las páginas del hub (ui 1.3.0): la del sistema entero pesa el doble y en el
  // móvil lento retrasa el titular de la portada (SC-005).
  piezasCss: 'usadas',
});

function listar(dir, base = dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? listar(p, base) : [relative(base, p).split(sep).join('/')];
  }).sort();
}

export const leerManifiesto = (raiz = RAIZ) => (existsSync(join(raiz, MANIFIESTO))
  ? JSON.parse(readFileSync(join(raiz, MANIFIESTO), 'utf8')) : []);

export function publicar(raiz = RAIZ, salida = 'dist') {
  const dist = resolve(raiz, salida);
  const nuevos = listar(dist);
  const antes = leerManifiesto(raiz);
  const borrados = [];
  for (const f of antes) {
    if (nuevos.includes(f)) continue;
    const p = resolve(raiz, f);
    if (!p.startsWith(raiz + sep)) throw new Error(`[publicar] ${f} está fuera del repo`);
    if (existsSync(p)) { rmSync(p); borrados.push(f); }
    // La carpeta que se queda vacía también sobra (p. ej. la de un idioma quitado).
    for (let d = dirname(p); d !== raiz && existsSync(d) && !readdirSync(d).length; d = dirname(d)) rmdirSync(d);
  }
  for (const f of nuevos) {
    mkdirSync(dirname(join(raiz, f)), { recursive: true });
    copyFileSync(join(dist, f), join(raiz, f));
  }
  // De una vez (fichero temporal y rename): el modo de desarrollo lo lee mientras se escribe.
  writeFileSync(join(raiz, `${MANIFIESTO}.tmp`), `${JSON.stringify(nuevos, null, 2)}\n`);
  renameSync(join(raiz, `${MANIFIESTO}.tmp`), join(raiz, MANIFIESTO));
  return { publicados: nuevos.length, borrados };
}

// Lo que publica el build no relanza el modo de desarrollo (ni sus carpetas).
export function ignorarPublicado(raiz = RAIZ) {
  let publicados = [];
  return (f) => {
    if (f === MANIFIESTO || f === `${MANIFIESTO}.tmp`) return true;
    // Lo que escribe el arnés de diseño (spec 125) tampoco relanza el build.
    if (f === '.arnes' || f.startsWith('.arnes/')) return true;
    try { publicados = leerManifiesto(raiz); } catch { /* a medio escribir: vale la última lista leída */ }
    return publicados.includes(f) || publicados.some((p) => p.startsWith(`${f}/`));
  };
}

export async function construir(raiz = RAIZ) {
  const r = await construirSitio(config(raiz));
  const p = publicar(raiz);
  console.log(`[build] ${r.paginas} páginas × ${r.idiomas} idiomas en ${r.ms} ms; ${p.publicados} ficheros publicados`
    + `${p.borrados.length ? `; borrados: ${p.borrados.join(', ')}` : ''}`);
  return { ...r, ...p };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--dev')) {
    vigilar(RAIZ, fileURLToPath(import.meta.url), { ignorar: ignorarPublicado() });
  } else {
    try {
      await construir();
    } catch (e) {
      console.error(e.message);
      process.exit(1);
    }
  }
}
