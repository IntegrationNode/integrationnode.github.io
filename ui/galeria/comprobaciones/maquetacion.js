async (page) => {
  const W = '/home/lacho/PycharmProjects/mail-client-extensions/.playwright-mcp/';
  const medir = async (dir, path, vw) => {
    const ctx = await page.context().browser().newContext({ viewport: { width: vw, height: 900 }, reducedMotion: 'reduce' });
    await ctx.route('http://sitio.test/**', r => { let q = new URL(r.request().url()).pathname; return r.fulfill({ path: W + dir + decodeURIComponent(q.slice(1)) }); });
    const p = await ctx.newPage();
    await p.goto('http://sitio.test/' + path, { waitUntil: 'networkidle' });
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 450) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(60); }
    await p.evaluate(() => scrollTo(0, 0));
    const r = await p.evaluate(() => [...document.querySelectorAll('h1, h2, h3, p, a.boton, .tile, .plan, summary, figure, img')].map(e => { const b = e.getBoundingClientRect(); const c = getComputedStyle(e); return [e.tagName + ':' + (e.textContent.trim() || e.getAttribute('src') || '').slice(-18), Math.round(b.top + scrollY), Math.round(b.height), c.fontSize, c.lineHeight]; }).filter(x => x[2] > 0));
    await ctx.close();
    return r;
  };
  const out = [];
  for (const [vw, ref] of [[1440, 'Elegida.html'], [390, 'ElegidaMovil.html']]) {
    const a = await medir('web-ref/', ref, vw), b = await medir('web-galeria/', 'portada.html', vw);
    const clave = (x) => x[0].replace(/IMG:.*?(p-\w+|panel|hero-screenshot|form-conectar).*/, 'IMG:$1').replace(/^(A|P|DIV|FIGURE|SUMMARY):/, 'T:');
    const mb = new Map(); b.forEach((y) => { const k = clave(y); if (!mb.has(k)) mb.set(k, y); });
    let n = 0;
    out.push('== ' + vw);
    for (const x of a) {
      const y = mb.get(clave(x));
      if (!y) { if (n++ < 20) out.push('SOLO REF ' + JSON.stringify(x)); continue; }
      if (Math.abs(x[1] - y[1]) > 1 || Math.abs(x[2] - y[2]) > 1 || x[3] !== y[3]) { if (n++ < 20) out.push(JSON.stringify(x) + ' || ' + JSON.stringify(y)); }
    }
  }
  return out.join('\n');
}
