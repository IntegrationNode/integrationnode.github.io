import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { sitioTemporal, importar } from './ayuda/sitio.js';

const { crearImagenes } = await importar('src/imagen.js');

test('variantes AVIF, WebP y PNG con dimensiones, lazy y aviso de 2x (R5)', async () => {
  const { raiz, borrar } = sitioTemporal({});
  try {
    const dir = join(raiz, 'imagenes');
    await sharp({ create: { width: 600, height: 300, channels: 3, background: '#4F46E5' } }).png().toFile(join(dir, 'panel.png')).catch(async () => {
      (await import('node:fs')).mkdirSync(dir, { recursive: true });
      await sharp({ create: { width: 600, height: 300, channels: 3, background: '#4F46E5' } }).png().toFile(join(dir, 'panel.png'));
    });
    const avisos = [];
    const img = await crearImagenes({ origen: dir, salida: join(raiz, 'dist', 'img'), cache: join(raiz, '.cache', 'img'), base: '/gmail-odoo/', avisar: (a) => avisos.push(a) });
    const s = String(img.imagen({ src: 'panel.png', alt: 'Panel', ancho: 400 }));
    assert.match(s, /<source type="image\/avif"/);
    assert.match(s, /<source type="image\/webp"/);
    assert.match(s, /width="400" height="200"/);
    assert.match(s, /loading="lazy"/);
    assert.match(s, /src="\/gmail-odoo\/img\/panel-400\.[0-9a-f]{8}\.png"/);
    assert.equal(avisos.length, 1, 'avisa de que no llega a 2x (800 px)');
    const hero = String(img.imagen({ src: 'panel.png', alt: '', ancho: 300, prioridad: true }));
    assert.match(hero, /fetchpriority="high"/);
    assert.doesNotMatch(hero, /loading=/);
    const primera = await img.flush();
    assert.ok(primera.generadas > 0);
    assert.ok(readdirSync(join(raiz, 'dist', 'img')).some((f) => f.endsWith('.avif')));
    const otra = await crearImagenes({ origen: dir, salida: join(raiz, 'dist2', 'img'), cache: join(raiz, '.cache', 'img'), base: '/', avisar: () => {} });
    otra.imagen({ src: 'panel.png', alt: 'Panel', ancho: 400 });
    assert.equal((await otra.flush()).generadas, 0, 'la segunda vez sale de la caché');
  } finally { borrar(); }
});
