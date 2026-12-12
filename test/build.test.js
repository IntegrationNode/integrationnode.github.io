// El hub se construye con el build propio (spec 124, research R1–R3): las 26 páginas y el sitemap, el manifiesto de
// lo publicado, y la raíz del dominio intacta. Cada prueba trabaja en una copia del sitio en una carpeta temporal.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, rmSync, symlinkSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { construir, leerManifiesto } from '../construir.js';
import { ficherosDe } from '../herramientas/inventario.js';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLICADAS = ficherosDe().map((f) => f.fichero);
// Lo que vive en la raíz y no es del build (research R2): el build nunca lo toca.
const AJENOS = ['CNAME', 'robots.txt', 'favicon.png', 'odoo-integration-gmail-docs/index.html', 'ui/package.json'];

function copia() {
  const dir = mkdtempSync(join(tmpdir(), 'hub-'));
  for (const f of ['paginas', 'sitio', 'locales', 'imagenes', '.cache', 'services', 'outlook-odoo', ...AJENOS]) {
    if (existsSync(join(RAIZ, f))) cpSync(join(RAIZ, f), join(dir, f), { recursive: true });
  }
  symlinkSync(join(RAIZ, 'node_modules'), join(dir, 'node_modules'), 'dir');
  return { dir, borrar: () => rmSync(dir, { recursive: true, force: true }) };
}
const callado = async (fn) => {
  const log = console.log;
  console.log = () => {};
  try { return await fn(); } finally { console.log = log; }
};

test('el build sale con las 26 páginas y el sitemap de 17 URLs, y el manifiesto los lista', async () => {
  const { dir, borrar } = copia();
  try {
    const r = await callado(() => construir(dir));
    assert.equal(r.paginas, 5);
    assert.equal(PUBLICADAS.length, 26);
    const manifiesto = leerManifiesto(dir);
    for (const f of [...PUBLICADAS, 'sitemap.xml']) {
      assert.ok(existsSync(join(dir, f)), `falta ${f} publicada`);
      assert.ok(manifiesto.includes(f), `el manifiesto no lista ${f}`);
    }
    // Además de las páginas: los recursos del sistema, las imágenes y los scripts de los formularios.
    const otros = manifiesto.filter((f) => !PUBLICADAS.includes(f) && f !== 'sitemap.xml');
    assert.deepEqual(otros.filter((f) => !/^(assets\/ui\/|img\/|services\/formulario\.js$|outlook-odoo\/formulario\.js$)/.test(f)), []);
    const xml = readFileSync(join(dir, 'sitemap.xml'), 'utf8');
    assert.equal((xml.match(/<loc>/g) || []).length, 17);
    assert.ok(!/thanks/.test(xml), 'las páginas de gracias no van al sitemap');
    assert.ok(!/<loc>https:\/\/integrationnode\.com\/[a-z]{2}\/outlook-odoo/.test(xml), 'Outlook solo existe en inglés');
  } finally { borrar(); }
});

test('las de gracias llevan noindex y Outlook no se publica en otros idiomas', async () => {
  const { dir, borrar } = copia();
  try {
    await callado(() => construir(dir));
    for (const f of PUBLICADAS.filter((p) => p.includes('thanks/'))) {
      assert.match(readFileSync(join(dir, f), 'utf8'), /<meta name="robots" content="noindex">/, `${f} sin noindex`);
    }
    for (const f of PUBLICADAS.filter((p) => !p.includes('thanks/'))) {
      assert.doesNotMatch(readFileSync(join(dir, f), 'utf8'), /name="robots"/, `${f} no lleva robots, como hoy`);
    }
    for (const l of ['es', 'fr', 'de', 'it', 'pt', 'nl', 'pl']) assert.ok(!existsSync(join(dir, l, 'outlook-odoo')), `Outlook publicado en ${l}`);
  } finally { borrar(); }
});

test('publicar no toca lo que no es del build (CNAME, robots.txt, favicon, redirects, ui/)', async () => {
  const { dir, borrar } = copia();
  try {
    const antes = Object.fromEntries(AJENOS.filter((f) => existsSync(join(dir, f))).map((f) => [f, readFileSync(join(dir, f), 'utf8')]));
    assert.ok(Object.keys(antes).length >= 4, 'la copia de prueba tiene los ficheros ajenos');
    mkdirSync(join(dir, 'a-mano'));
    writeFileSync(join(dir, 'a-mano', 'index.html'), 'a mano');
    await callado(() => construir(dir));
    await callado(() => construir(dir));
    for (const [f, contenido] of Object.entries(antes)) assert.equal(readFileSync(join(dir, f), 'utf8'), contenido, `${f} cambió`);
    assert.equal(readFileSync(join(dir, 'a-mano', 'index.html'), 'utf8'), 'a mano');
    for (const f of AJENOS) assert.ok(!leerManifiesto(dir).includes(f), `${f} no puede estar en el manifiesto`);
  } finally { borrar(); }
});
