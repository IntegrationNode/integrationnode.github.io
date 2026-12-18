// Capa de rendimiento (spec 125, US4; research R9): LCP y CLS en móvil de las rutas de `rendimiento` del sitio, la raíz del repo
// (con o sin commit) frente a la referencia de git que prepara ejecutar.js, en la misma ejecución y con las mismas
// condiciones que la spec 122 (390 px, CPU ×4, 150 ms por petición) más 1,6 Mbit/s de bajada, el móvil lento de
// Lighthouse: sin ancho de banda limitado, una imagen pesada no costaría nada (aceptación, 10-dic). 5 medidas alternadas. Falla si la mediana del LCP
// sube más de un 10 % o 50 ms (lo mayor) o si el CLS sube. Corre sola, después de las demás capas.
import { test, expect, servir, ErrorArnes } from './sitio.js';
import { RAIZ, CONFIG, ANCHOS, IDIOMA_POR_DEFECTO, urlDe } from './paginas.js';

const REFERENCIA = process.env.ARNES_REFERENCIA;
const IGUAL = !!process.env.ARNES_REFERENCIA_IGUAL;
const VECES = 5;
const solo = process.env.ARNES_SOLO;

async function medir(browser, raiz, url, ancho) {
  const ctx = await browser.newContext({ viewport: { width: ancho, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  // Móvil lento de Lighthouse: 150 ms por petición y 1,6 Mbit/s de bajada (200 000 bytes por segundo).
  await servir(ctx, { raiz, latencia: 150, bajada: 200_000, videos: true });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  const r = await p.goto(url, { waitUntil: 'load' }).catch((e) => { throw new ErrorArnes(`no se pudo abrir ${url} para medir: ${e.message}`); });
  if (!r || r.status() !== 200) throw new ErrorArnes(`${url} respondió ${r && r.status()} al medir`);
  await p.waitForTimeout(2000);
  const m = await p.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(4) }));
  await ctx.close();
  return m;
}

const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

// Las rutas que se miden, de la configuración del sitio (`rendimiento`), como las ve `ejecutar.js`.
for (const ruta of CONFIG.rendimiento.filter((r) => !solo || r === solo)) {
  for (const ancho of ANCHOS.rendimiento) {
  test(`rendimiento ${ruta} en ${ancho}`, async ({ browser }) => {
    if (!REFERENCIA) throw new ErrorArnes('sin referencia de rendimiento (se lanza con npm run check:design)');
    if (IGUAL) {
      test.info().annotations.push({ type: 'rendimiento', description: 'sin cambios que medir frente a la referencia' });
      return;
    }
    const url = urlDe(ruta, IDIOMA_POR_DEFECTO);
    const medidas = { antes: [], despues: [] };
    for (let i = 0; i < VECES; i++) {
      for (const cual of i % 2 ? ['despues', 'antes'] : ['antes', 'despues']) {
        medidas[cual].push(await medir(browser, cual === 'antes' ? REFERENCIA : RAIZ, url, ancho));
      }
    }
    const lcp = { antes: mediana(medidas.antes.map((m) => m.lcp)), despues: mediana(medidas.despues.map((m) => m.lcp)) };
    const cls = { antes: mediana(medidas.antes.map((m) => m.cls)), despues: mediana(medidas.despues.map((m) => m.cls)) };
    const margen = Math.max(lcp.antes * 0.1, 50);
    const informe = `LCP ${lcp.antes} → ${lcp.despues} ms (margen ${Math.round(margen)}); CLS ${cls.antes} → ${cls.despues}; medidas: antes ${JSON.stringify(medidas.antes)}, después ${JSON.stringify(medidas.despues)}`;
    test.info().annotations.push({ type: 'rendimiento', description: informe });
    expect(lcp.despues - lcp.antes, `la mediana del LCP sube más del margen: ${informe}`).toBeLessThanOrEqual(margen);
    expect(cls.despues, `el CLS sube: ${informe}`).toBeLessThanOrEqual(cls.antes);
  });
  }
}
