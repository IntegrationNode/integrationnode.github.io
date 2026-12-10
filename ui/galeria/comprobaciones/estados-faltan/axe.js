// axe en las páginas nuevas de la galería y en la portada con los menús abiertos.
async (page) => {
  const GAL = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/web-galeria/';
  const AXE = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/web-spike-propio-axe.min.js';
  const out = {};
  for (const [w, url, accion] of [[1440, '/piezas/formularios-sitios.html'], [390, '/piezas/formularios-sitios.html'], [1440, '/piezas/gracias.html'], [390, '/piezas/barras.html'],
    [390, '/portada.html', '.nav-global__menu'], [390, '/portada.html', '.nav-producto__secciones'], [1440, '/portada.html', '.nav-global__idioma']]) {
    const ctx = await page.context().browser().newContext({ viewport: { width: w, height: 900 } });
    await ctx.route('http://sitio.test/**', r => { let p = new URL(r.request().url()).pathname; if (p.endsWith('/')) p += 'index.html'; return r.fulfill({ path: GAL + decodeURIComponent(p.slice(1)) }); });
    const p = await ctx.newPage();
    await p.goto('http://sitio.test' + url); await p.waitForTimeout(600);
    if (accion) { await p.click(accion); await p.waitForTimeout(600); }
    await p.addScriptTag({ path: AXE });
    const r = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map(v => `${v.id} (${v.nodes.length}): ${v.nodes[0].target}`));
    out[`${w} ${url} ${accion || ''}`] = r;
    await ctx.close();
  }
  return out;
}
