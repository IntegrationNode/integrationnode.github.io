// Medición común de la prueba de stacks. Copia este fichero a
// /home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/medir-<stack>.js, cambia ROOT y PAGES,
// y ejecútalo con browser_run_code_unsafe (parámetro filename). Devuelve un JSON con las medidas.
// ROOT: carpeta de salida del build copiada dentro de .playwright-mcp/ (se sirve como http://sitio.test/).
async (page) => {
  const ROOT = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/web-galeria/';
  const PAGES = ['/portada.html', '/de/portada.html'];
  const SHOTS = '/tmp/claude-1000/s/021731127149/scratchpad/ui/medidas/';
  const RTT = 150;                       // ms por petición (red móvil lenta simulada)
  const out = {};
  for (const path of PAGES) {
    for (const [vw, vh, name] of [[390, 844, 'movil'], [1440, 900, 'escritorio']]) {
      const ctx = await page.context().browser().newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: vw === 390 ? 2 : 1, isMobile: vw === 390, hasTouch: vw === 390 });
      const bytes = { html: 0, css: 0, js: 0, img: 0, font: 0, otro: 0 }; let reqs = 0;
      await ctx.route('http://sitio.test/**', async r => {
        await new Promise(res => setTimeout(res, RTT));
        let p = new URL(r.request().url()).pathname; if (p.endsWith('/')) p += 'index.html';
        return r.fulfill({ path: ROOT + decodeURIComponent(p.slice(1)) });
      });
      const p = await ctx.newPage();
      const cdp = await ctx.newCDPSession(p);
      if (vw === 390) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      p.on('response', async res => {
        try {
          const b = (await res.body()).length; reqs++;
          const ct = (res.headers()['content-type'] || '') + ' ' + res.url();
          const k = /html/.test(ct) ? 'html' : /css/.test(ct) ? 'css' : /javascript|\.m?js/.test(ct) ? 'js' : /image|\.(png|jpe?g|webp|avif|svg)/.test(ct) ? 'img' : /font|woff/.test(ct) ? 'font' : 'otro';
          bytes[k] += b;
        } catch (e) {}
      });
      await p.addInitScript(() => {
        window.__lcp = 0; window.__cls = 0;
        new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      });
      const t0 = Date.now();
      await p.goto('http://sitio.test' + path, { waitUntil: 'load' });
      const load = Date.now() - t0;
      await p.waitForTimeout(1500);
      const m = await p.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3), alto: document.documentElement.scrollHeight, desborde: document.documentElement.scrollWidth > innerWidth, h1: (document.querySelector('h1') || {}).textContent }));
      out[path + ' ' + name] = { ...m, load_ms: load, peticiones: reqs, bytes };
      await ctx.close();
      // Captura para la fidelidad: página terminada (sin movimiento, recorrida para cargar lo diferido)
      const ctx2 = await page.context().browser().newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: vw === 390 ? 2 : 1, isMobile: vw === 390, hasTouch: vw === 390, reducedMotion: 'reduce' });
      await ctx2.route('http://sitio.test/**', r => { let q = new URL(r.request().url()).pathname; if (q.endsWith('/')) q += 'index.html'; return r.fulfill({ path: ROOT + decodeURIComponent(q.slice(1)) }); });
      const p2 = await ctx2.newPage();
      await p2.goto('http://sitio.test' + path, { waitUntil: 'networkidle' });
      const H = await p2.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += vh / 2) { await p2.evaluate(y => scrollTo(0, y), y); await p2.waitForTimeout(120); }
      await p2.evaluate(() => scrollTo(0, 0)); await p2.waitForTimeout(400);
      await p2.screenshot({ path: SHOTS + path.replace(/\//g, '_').replace('.html', '') + '-' + name + '.png', fullPage: true });
      await ctx2.close();
    }
  }
  return out;
}
