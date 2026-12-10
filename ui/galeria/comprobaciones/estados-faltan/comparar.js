// Galería contra los tableros de «Estados que faltaban» (T060–T065): capturas emparejadas y comprobaciones.
async (page) => {
  const GAL = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/web-galeria/';
  const TAB = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/web-estados-faltan/render/';
  const OUT = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/estados-faltan-shots/';
  const res = {};
  async function ctxDe(w, h) {
    const ctx = await page.context().browser().newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await ctx.route('http://sitio.test/**', r => { let p = new URL(r.request().url()).pathname; if (p.endsWith('/')) p += 'index.html'; return r.fulfill({ path: GAL + decodeURIComponent(p.slice(1)) }); });
    await ctx.route('http://tablero.test/**', r => { const p = new URL(r.request().url()).pathname; return r.fulfill({ path: TAB + decodeURIComponent(p.slice(1)) }); });
    return ctx;
  }
  const espera = (p) => p.waitForTimeout(700);

  // Tableros a su tamaño
  for (const [n, w, h] of [['MenuGlobalMovil', 390, 844], ['MenuIdiomaMovil', 390, 844], ['MenuSeccionesMovil', 390, 844], ['IdiomaA', 1440, 900], ['BarraA', 390, 900]]) {
    const ctx = await ctxDe(w, h); const p = await ctx.newPage();
    await p.goto('http://tablero.test/' + n + '.html'); await espera(p);
    await p.screenshot({ path: OUT + n + '-tablero.png' }); await ctx.close();
  }
  // Móvil: ☰, idiomas y ⌄ en la portada de la galería
  {
    const ctx = await ctxDe(390, 844); const p = await ctx.newPage();
    await p.goto('http://sitio.test/portada.html'); await espera(p);
    await p.click('.nav-global__menu'); await espera(p);
    await p.screenshot({ path: OUT + 'MenuGlobalMovil-galeria.png' });
    res.menuAbierto = await p.evaluate(() => document.querySelector('#ui-menu').open);
    await p.click('[data-panel="idiomas"]'); await espera(p);
    await p.screenshot({ path: OUT + 'MenuIdiomaMovil-galeria.png' });
    res.focoTrasIdiomas = await p.evaluate(() => document.activeElement.getAttribute('aria-label'));
    await p.click('.menu-global__volver'); await espera(p);
    res.vuelveAlMenu = await p.evaluate(() => !document.querySelector('[data-panel-contenido="menu"]').hidden);
    await p.click('[data-panel="idiomas"]'); await p.keyboard.press('Escape'); await espera(p);
    await p.click('.nav-global__menu'); await espera(p);
    res.reabrePorMenu = await p.evaluate(() => !document.querySelector('[data-panel-contenido="menu"]').hidden);
    await p.click('.menu-global__cerrar >> visible=true'); await espera(p);
    res.cerrado = await p.evaluate(() => !document.querySelector('#ui-menu').open);
    await p.click('.nav-producto__secciones'); await espera(p);
    await p.screenshot({ path: OUT + 'MenuSeccionesMovil-galeria.png' });
    res.secciones = await p.evaluate(() => { const m = document.querySelector('#ui-secciones'); const r = m.getBoundingClientRect(); return { abierto: m.matches(':popover-open'), top: r.top, left: r.left, ancho: r.width, rot: getComputedStyle(document.querySelector('.nav-producto__secciones svg')).rotate }; });
    await p.mouse.click(200, 700); await espera(p);
    res.seccionesCierraVelo = await p.evaluate(() => !document.querySelector('#ui-secciones').matches(':popover-open'));
    res.botonMovil = await p.evaluate(() => { const b = document.querySelector('.nav-links .btn-primary'); const r = b.getBoundingClientRect(); return { textContent: b.textContent, visible: getComputedStyle(b, '::after').content, derecha: r.right }; });
    await ctx.close();
  }
  // Escritorio: idioma
  {
    const ctx = await ctxDe(1440, 900); const p = await ctx.newPage();
    await p.goto('http://sitio.test/portada.html'); await espera(p);
    await p.click('.nav-global__idioma'); await espera(p);
    await p.screenshot({ path: OUT + 'IdiomaA-galeria.png' });
    res.idioma = await p.evaluate(() => { const m = document.querySelector('#ui-idiomas'); const r = m.getBoundingClientRect(); const t = document.querySelector('.nav-global__idioma').getBoundingClientRect(); return { abierto: m.matches(':popover-open'), top: r.top, right: r.right, ancho: r.width, alto: r.height, triggerRight: t.right }; });
    await p.evaluate(() => scrollTo(0, 400)); await espera(p);
    res.idiomaTrasDesplazar = await p.evaluate(() => document.querySelector('#ui-idiomas').getBoundingClientRect().top);
    await ctx.close();
  }
  // Barras en los idiomas a 390
  {
    const ctx = await ctxDe(390, 844); const p = await ctx.newPage();
    await p.goto('http://sitio.test/piezas/barras.html'); await espera(p);
    await p.screenshot({ path: OUT + 'Barras-galeria.png', fullPage: true });
    res.barras = await p.evaluate(() => [...document.querySelectorAll('[data-galeria^="barra-"]')].map(s => {
      const inn = s.querySelector('.nav-producto__in'); const b = s.querySelector('.btn-primary'); const n = s.querySelector('.nav-producto__nombre');
      return { lang: s.lang, nombre: n.textContent, botonDerecha: Math.round(b.getBoundingClientRect().right), nombreCortado: n.scrollWidth > n.clientWidth, desborde: inn.scrollWidth > inn.clientWidth };
    }));
    res.desbordePagina = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    await ctx.close();
  }
  return res;
}
