// Imágenes (R5): variantes por anchura en AVIF, WebP y PNG de respaldo, con <picture>, width/height y
// dirección de arte por tamaño. Dos fases: picture() se llama desde las plantillas (síncrona) y apunta los
// trabajos; flush() los genera con sharp. Caché por contenido en .cache/img: un build en caliente solo copia.
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, parse } from 'node:path';
import { html, attrs } from './html.js';

const FORMATOS = [
  ['avif', 'image/avif', (s) => s.avif({ quality: 60, effort: 4 })],
  ['webp', 'image/webp', (s) => s.webp({ quality: 82 })],
  ['png', 'image/png', (s) => s.png({ compressionLevel: 9 })],
];
const VACIO = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

export async function crearImagenes({ origen, salida, cache, base = '/', avisar = console.warn }) {
  const meta = new Map();
  const avisadas = new Set();
  for (const f of existsSync(origen) ? readdirSync(origen) : []) {
    if (!/\.(png|jpe?g)$/i.test(f)) continue;
    const buf = readFileSync(join(origen, f));
    const m = await sharp(buf).metadata();
    meta.set(f, { buf, w: m.width, h: m.height, hash: createHash('sha1').update(buf).digest('hex').slice(0, 8) });
  }
  const trabajos = new Map(); // nombre de salida → { f, w, fmt }

  function variantes(f, anchos) {
    const m = meta.get(f);
    if (!m) throw new Error(`[imagen] No existe imagenes/${f}`);
    const max = Math.max(...anchos);
    if (max > m.w && !avisadas.has(f)) {
      avisadas.add(f);
      avisar(`[imagen] imagenes/${f} mide ${m.w} px y se pide hasta ${max} px: se sirve la mayor disponible`);
    }
    const ws = [...new Set(anchos.map((w) => Math.min(w, m.w)))].sort((a, b) => a - b);
    const nombre = (w, ext) => `${parse(f).name}-${w}.${m.hash}.${ext}`;
    for (const w of ws) for (const [ext] of FORMATOS) trabajos.set(nombre(w, ext), { f, w, ext });
    return { m, ws, nombre };
  }

  /**
   * imagen({ src, alt, ancho, anchos, sizes, prioridad, clase, arte: [{ media, src, ancho, anchos, sizes } | { media, vacio: true }] })
   * ancho: anchura CSS a la que se muestra (para width/height y sizes por defecto).
   */
  function imagen({ src, alt, ancho, anchos = [ancho, ancho * 2], sizes, prioridad = false, clase, claseImg, arte = [] }) {
    const p = (n) => `${base}img/${n}`;
    const fuentes = (v, sz, media, dims) => FORMATOS.map(([ext, type]) =>
      html`<source${attrs({ media, type, srcset: v.ws.map((w) => `${p(v.nombre(w, ext))} ${w}w`).join(', '), sizes: sz, ...dims })}>`);
    const out = [];
    for (const a of arte) {
      if (a.vacio) { out.push(html`<source${attrs({ media: a.media, srcset: VACIO })}>`); continue; }
      const v = variantes(a.src, a.anchos || [a.ancho, a.ancho * 2]);
      out.push(fuentes(v, a.sizes || `${a.ancho}px`, a.media, { width: a.ancho, height: Math.round(a.ancho * v.m.h / v.m.w) }));
    }
    const v = variantes(src, anchos);
    const sz = sizes || `${ancho}px`;
    out.push(fuentes(v, sz).slice(0, 2)); // AVIF y WebP; el PNG va en el <img>
    const alto = Math.round(ancho * v.m.h / v.m.w);
    const img = html`<img${attrs({
      class: claseImg, src: p(v.nombre(v.ws[0], 'png')),
      srcset: v.ws.map((w) => `${p(v.nombre(w, 'png'))} ${w}w`).join(', '), sizes: sz,
      width: ancho, height: alto, alt, loading: prioridad ? false : 'lazy', decoding: 'async',
      fetchpriority: prioridad ? 'high' : false })}>`;
    return html`<picture${attrs({ class: clase })}>${out}${img}</picture>`;
  }

  async function flush() {
    mkdirSync(salida, { recursive: true }); mkdirSync(cache, { recursive: true });
    let generadas = 0;
    await Promise.all([...trabajos].map(async ([nombre, { f, w, ext }]) => {
      const enCache = join(cache, nombre);
      if (!existsSync(enCache)) {
        const fmt = FORMATOS.find(([e]) => e === ext)[2];
        await fmt(sharp(meta.get(f).buf).resize({ width: w })).toFile(enCache);
        generadas++;
      }
      copyFileSync(enCache, join(salida, nombre));
    }));
    return { variantes: trabajos.size, generadas };
  }

  return { imagen, flush };
}
