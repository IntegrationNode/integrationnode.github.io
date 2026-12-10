// Formularios de la galería contra Serv*, Out* y Con*: recorte del formulario (o del «Gracias») en los dos.
async (page) => {
  const GAL = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/web-galeria/';
  const TAB = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/web-estados-faltan/render/';
  const OUT = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/estados-faltan-shots/';
  const res = {};
  const PARES = [
    ['ServFaltan', 'Serv-fal', 'form'], ['ServEnviando', 'Serv-env', 'form'], ['ServErrorRed', 'Serv-red', 'form'], ['ServGracias', 'Serv-gra', 'gracias'],
    ['OutFaltan', 'Out-fal', 'form'], ['OutEnviando', 'Out-env', 'form'], ['OutErrorRed', 'Out-red', 'form'], ['OutGracias', null, 'pagina'],
    ['ConReposo', 'Con-rep', 'form'], ['ConFaltan', 'Con-fal', 'form'], ['ConEnviando', 'Con-env', 'form'], ['ConErrorRed', 'Con-red', 'form'], ['ConGracias', 'Con-gra', 'gracias'],
  ];
  for (const [w, sufijo] of [[1440, ''], [390, 'Movil']]) {
    const ctx = await page.context().browser().newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await ctx.route('http://sitio.test/**', r => { let p = new URL(r.request().url()).pathname; if (p.endsWith('/')) p += 'index.html'; return r.fulfill({ path: GAL + decodeURIComponent(p.slice(1)) }); });
    await ctx.route('http://tablero.test/**', r => r.fulfill({ path: TAB + decodeURIComponent(new URL(r.request().url()).pathname.slice(1)) }));
    const g = await ctx.newPage();
    await g.goto('http://sitio.test/piezas/formularios-sitios.html'); await g.waitForTimeout(800);
    const gp = await ctx.newPage();
    await gp.goto('http://sitio.test/piezas/gracias.html'); await gp.waitForTimeout(1500);
    for (const [tab, sec, tipo] of PARES) {
      const t = await ctx.newPage();
      await t.goto('http://tablero.test/' + tab + sufijo + '.html'); await t.waitForTimeout(500);
      await t.evaluate(() => document.querySelectorAll('.giro, .formulario__giro').forEach(e => e.style.animation = 'none'));
      const selT = tipo === 'form' ? 'form' : tipo === 'gracias' ? 'div[role="status"]' : 'main';
      const elT = t.locator(selT).first();
      let elG;
      if (tipo === 'pagina') elG = gp.locator('main').first();
      else elG = g.locator(`[data-galeria="${sec}"] ${tipo === 'form' ? '.formulario__form' : '.formulario__gracias'}`).first();
      await elT.scrollIntoViewIfNeeded(); await elG.scrollIntoViewIfNeeded();
      const bt = await elT.boundingBox(), bg = await elG.boundingBox();
      res[tab + sufijo] = { tablero: [Math.round(bt.x), Math.round(bt.width), Math.round(bt.height)], galeria: [Math.round(bg.x), Math.round(bg.width), Math.round(bg.height)] };
      await elT.screenshot({ path: OUT + tab + sufijo + '-t.png' });
      await elG.screenshot({ path: OUT + tab + sufijo + '-g.png' });
      await t.close();
    }
    // Foco: escribir en el área de Servicios y ver el borde índigo.
    await g.locator('[data-galeria="Serv-rep"] textarea').focus(); await g.waitForTimeout(400);
    res['foco' + sufijo] = await g.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.borderColor + ' / ' + s.boxShadow; });
    await ctx.close();
  }
  return res;
}
