// Configuración del arnés (spec 125). Se lanza siempre a través de `npm run check:design` (`integrationnode-arnes`,
// arnes/ejecutar.js), que lo hace dentro de la imagen de Docker de Playwright y en dos tandas: las capas visual,
// sistema y solidez, y después rendimiento, sola (research R2, R9). La capa de contratos es del sitio (su
// `arnes.config.js`, clave `contratos`): entra como un proyecto más, con su ruta absoluta.
import { join, dirname, basename } from 'node:path';
import { availableParallelism } from 'node:os';
import { defineConfig } from './pw.js';
import { REPO, CONFIG } from './paginas.js';
import { rutaDelSitio } from './config.js';

const TANDA = process.env.ARNES_TANDA || 'capas';

export default defineConfig({
  testDir: '.',
  outputDir: join(REPO, '.arnes', 'resultados', TANDA),
  // Una referencia que falta nunca se escribe sola: solo `check:design -- aprobar` la crea (research R10).
  updateSnapshots: 'none',
  snapshotPathTemplate: join(REPO, '.arnes', 'referencias', '{arg}{ext}'),
  fullyParallel: true,
  // Tantos como núcleos, hasta 8 (en la HP, 8: el comando entero en unos 4,4 min; en GitHub, 4). Medido el 10-dic sin
  // ruido con 8 a la vez. Rendimiento, uno: mide tiempos.
  workers: TANDA === 'rendimiento' ? 1 : Number(process.env.ARNES_WORKERS || Math.min(8, availableParallelism())),
  timeout: 120_000,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: join(REPO, '.arnes', 'informe', `html-${TANDA}`), open: 'never' }],
    ['json', { outputFile: join(REPO, '.arnes', 'informe', `resultados-${TANDA}.json`) }],
  ],
  expect: {
    // Las páginas largas (la guía mide 28 000 px a 1440) tardan en capturarse: 5 s no dan para dos capturas estables.
    timeout: 30_000,
    toHaveScreenshot: {
      // Tolerancia (research R5), medida el 10-dic-2026 dentro de la imagen: 10 ejecuciones seguidas de las 144
      // capturas sin cambios, 0 píxeles distintos (tras fijar los elementos sticky para la captura). Con ruido 0, el
      // máximo es 0: cualquier cambio real falla. Entre la máquina local y GitHub se mide en la aceptación (T033).
      maxDiffPixels: 0,
      // Y por píxel, ninguna diferencia de color: con el 0.2 de Playwright por defecto, un fondo de #F5F5F7 a otro
      // gris casi igual pasaba (prueba de T041, spec 124). Medido sin ruido en local y en GitHub el 12-dic. Es la
      // clave `threshold` del sitio (0 por defecto).
      threshold: CONFIG.threshold,
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
    },
  },
  use: {
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    locale: 'en-US',
    timezoneId: 'UTC',
  },
  projects: [
    { name: 'visual', testMatch: 'visual.spec.js' },
    { name: 'sistema', testMatch: 'sistema.spec.js', use: { reducedMotion: 'no-preference' } },
    { name: 'solidez', testMatch: 'solidez.spec.js' },
    CONFIG.contratos
      ? { name: 'contratos', testDir: dirname(rutaDelSitio(CONFIG.contratos)), testMatch: basename(rutaDelSitio(CONFIG.contratos)) }
      : { name: 'contratos', testMatch: /^$/ },
    { name: 'rendimiento', testMatch: 'rendimiento.spec.js' },
  ],
});
