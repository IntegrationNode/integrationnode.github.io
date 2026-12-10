// US3 (T050): la portada de la galería en Chromium con disparadores, sin ellos (CSS.supports forzado a falso,
// así carga el respaldo) y con «reducir movimiento». Devuelve lo que se ve en cada caso.
async (page) => {
  const ROOT = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/web-galeria/';
  const caso = async (nombre, { sinDisparadores = false, reducir = false, sinJs = false, sinCss = false } = {}) => {
    const ctx = await page.context().browser().newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: reducir ? 'reduce' : 'no-preference', javaScriptEnabled: !sinJs });
    const pedidos = [];
    await ctx.route('http://sitio.test/**', r => {
      const q = new URL(r.request().url()).pathname; pedidos.push(q);
      if (sinCss && q.endsWith('.css')) return r.abort();
      return r.fulfill({ path: ROOT + decodeURIComponent(q.slice(1)) });
    });
    if (sinDisparadores) await ctx.addInitScript(() => { const o = CSS.supports.bind(CSS); CSS.supports = (...a) => /trigger/.test(a.join(' ')) ? false : o(...a); });
    const p = await ctx.newPage();
    await p.goto('http://sitio.test/portada.html', { waitUntil: 'networkidle' });
    await p.waitForTimeout(300);
    const estado = () => p.evaluate(() => {
      const b = document.querySelector('.mv-barra'); const cb = getComputedStyle(b);
      const ocultos = [...document.querySelectorAll('h1, h2, h3, p, img, .boton')].filter(e => { const c = getComputedStyle(e); return c.visibility === 'hidden' || +c.opacity < 0.05; }).filter(e => !e.closest('.mv-barra, dialog, [popover], [hidden], .relevo__anual, details:not([open])'));
      return { barra: [cb.visibility, (+cb.opacity).toFixed(2)], ocultos: ocultos.length, mvIo: document.documentElement.classList.contains('mv-io') };
    });
    const arriba = await estado();
    await p.evaluate(() => scrollTo({ top: 1200, behavior: 'instant' })); await p.waitForTimeout(900);
    const abajo = await estado();
    // recorrer toda la página: nada debe quedar oculto al llegar
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 450) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(250); }
    await p.waitForTimeout(1200);
    const recorrida = await estado();
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(900);
    const vuelta = await estado();
    const panel = await p.evaluate(() => getComputedStyle(document.querySelector('.mv-panel')).translate);
    await ctx.close();
    return { nombre, respaldoPedido: pedidos.some(q => /movimiento\.[0-9a-f]+\.js/.test(q)), arriba, abajo, recorrida, vuelta, panel };
  };
  return [
    await caso('con disparadores'),
    await caso('sin disparadores (respaldo)', { sinDisparadores: true }),
    await caso('reducir movimiento', { reducir: true }),
    await caso('respaldo + reducir', { sinDisparadores: true, reducir: true }),
    await caso('sin JS', { sinJs: true, sinDisparadores: true }),
  ];
}
