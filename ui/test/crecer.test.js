// US5 (T057, T058): añadir un idioma o una página de lectura a un sitio sin tocar el paquete (SC-004).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, rmSync, readFileSync, writeFileSync, existsSync, mkdirSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { UI } from './ayuda/sitio.js';

function copiaDelEjemplo() {
  const tmp = mkdtempSync(join(tmpdir(), 'ui-crecer-'));
  const sitio = join(tmp, 'gmail');
  cpSync(join(UI, 'ejemplos', 'gmail'), sitio, { recursive: true, filter: (f) => !/node_modules|[/\\]dist([/\\]|$)/.test(f) });
  mkdirSync(join(sitio, 'node_modules', '@integrationnode'), { recursive: true });
  symlinkSync(UI, join(sitio, 'node_modules', '@integrationnode', 'ui'), 'dir');
  return { tmp, sitio };
}
const construir = (sitio) => execFileSync(process.execPath, [join(sitio, 'build.js')], { stdio: 'ignore' });

test('añadir el francés: su fichero de textos y una línea de configuración', () => {
  const { tmp, sitio } = copiaDelEjemplo();
  try {
    const es = JSON.parse(readFileSync(join(sitio, 'locales', 'es.json'), 'utf8'));
    writeFileSync(join(sitio, 'locales', 'fr.json'), JSON.stringify({ ...es, portada: { ...es.portada, titulo: 'Votre Odoo, à côté de chaque e-mail.' } }));
    const build = join(sitio, 'build.js');
    writeFileSync(build, readFileSync(build, 'utf8').replace("idiomas: ['en', 'es', 'de']", "idiomas: ['en', 'es', 'de', 'fr']"));
    construir(sitio);
    assert.match(readFileSync(join(sitio, 'dist', 'fr', 'index.html'), 'utf8'), /Votre Odoo/);
    assert.match(readFileSync(join(sitio, 'dist', 'es', 'index.html'), 'utf8'), /hreflang="fr" href="https:\/\/integrationnode.com\/gmail-odoo\/fr\/"/);
    assert.match(readFileSync(join(sitio, 'dist', 'sitemap.xml'), 'utf8'), /<loc>https:\/\/integrationnode.com\/gmail-odoo\/fr\/<\/loc>/);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});

test('añadir una página de lectura: un fichero de contenido, con la plantilla de lectura del sitio', () => {
  const { tmp, sitio } = copiaDelEjemplo();
  try {
    writeFileSync(join(sitio, 'contenido', 'blog', 'clave-api.es.html'), '<h1>Crear una clave API</h1>\n<p>Paso a paso.</p>\n');
    construir(sitio);
    const h = readFileSync(join(sitio, 'dist', 'es', 'blog', 'clave-api.html'), 'utf8');
    assert.match(h, /<title>Crear una clave API<\/title>/);
    assert.match(h, /<nav class="nav-global"/, 'con la barra y el pie del sitio');
    assert.match(h, /<article class="contenedor contenedor--texto"><h1>Crear una clave API<\/h1>/);
    assert.ok(!existsSync(join(sitio, 'dist', 'blog', 'clave-api.html')), 'sin contenido en inglés no hay página en inglés');
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});
