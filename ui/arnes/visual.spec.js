// Capa visual (spec 125, US1; research R4, R5, R10): cada página publicada en es, en, de y pl a 390, 768 y 1440 px,
// página entera, contra su referencia aprobada en .arnes/referencias/. Una referencia que falta falla: solo
// `check:design -- aprobar` la escribe.
import { test, expect, abrir, preparar, fijarParaCaptura } from './sitio.js';
import { RUTAS, ANCHOS, casosDe, nombreCaptura, tituloCaso } from './paginas.js';

const solo = process.env.ARNES_SOLO;

for (const ruta of RUTAS.filter((r) => !solo || r === solo)) {
  for (const { idioma, url, locale } of casosDe(ruta)) {
    test.describe(() => {
      test.use({ locale });
      for (const ancho of ANCHOS.visual) {
      test(tituloCaso('visual', ruta, idioma, ancho), async ({ page }) => {
        await page.setViewportSize({ width: ancho, height: ancho === 390 ? 844 : 900 });
        const { errores } = await abrir(page, url);
        await preparar(page);
        await fijarParaCaptura(page);
        expect(errores, 'errores de JavaScript en la página').toEqual([]);
        await expect(page).toHaveScreenshot(nombreCaptura(ruta, idioma, ancho), { fullPage: true });
      });
      }
    });
  }
}
