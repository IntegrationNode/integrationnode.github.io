// `npm run check:design` (spec 125, contracts/arnes.md): las comprobaciones del diseño de la web, siempre dentro de la
// imagen de Docker de Playwright para que las capturas no dependan de las fuentes de la máquina (research R2). Desde la
// spec 037 de la web de Shopify vive en @integrationnode/ui y se lanza con `integrationnode-arnes` desde la raíz del
// sitio, con lo propio de cada sitio en su `arnes.config.js` (contracts/arnes-en-paquete.md).
//
//   npm run check:design                                  las cinco capas
//   npm run check:design -- --capa visual [--capa …]      solo esas capas
//   npm run check:design -- --solo <ruta>                 solo esa página
//   npm run check:design -- aprobar <ruta> [--idioma xx] [--ancho n]   sustituye esas referencias visuales
//   npm run check:design -- aprobar --todas               las 144 (al subir Playwright o la imagen)
//   npm run check:design -- --deuda                       propone entradas de deuda para lo no cubierto
//   npm run check:design -- inventario                    graba la capa de contratos sobre main (spec 123, research R8)
//
// Primera línea: PASA (0), FALLA (<n> fallos: <capas>) (1) o ERROR DEL ARNÉS: <causa> (2) (research R14).
//
// Tres tramos (research R4): fuera, desde el node_modules del anfitrión, arranca el contenedor con el sitio montado y un
// node_modules vacío encima; dentro, este mismo paquete (montado aparte, de solo lectura) hace `npm ci` si hace falta y
// lanza `integrationnode-arnes --dentro` desde el node_modules del contenedor, que es el que corre las capas. En
// GitHub la Action ya está en la imagen y ya ha hecho `npm ci`. Fuera del contenedor solo usa módulos de Node: lo de
// la web (sharp, parse5, Playwright) se carga ya dentro.
import { spawnSync, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SITIO, cargarConfig, rutaDelSitio } from './config.js';

// La raíz del sitio es el directorio desde el que se lanza; el paquete, donde está este fichero.
const RAIZ = SITIO;
const AQUI = dirname(fileURLToPath(import.meta.url));
const PAQUETE = resolve(AQUI, '..');
const ARNES = join(RAIZ, '.arnes');
const INFORME = join(ARNES, 'informe');
const CAPAS = ['visual', 'sistema', 'solidez', 'contratos', 'rendimiento'];

// ---------------------------------------------------------------------------------------------------------------
// Argumentos
// ---------------------------------------------------------------------------------------------------------------

export function leerArgumentos(argv) {
  const a = { capas: [], solo: null, aprobar: null, todas: false, idioma: null, ancho: null, deuda: false, inventario: false, dentro: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === '--capa') a.capas.push(argv[++i]);
    else if (x === '--solo') a.solo = argv[++i];
    else if (x === '--idioma') a.idioma = argv[++i];
    else if (x === '--ancho') a.ancho = argv[++i];
    else if (x === '--deuda') a.deuda = true;
    else if (x === '--todas') a.todas = true;
    else if (x === 'inventario') a.inventario = true;
    else if (x === '--dentro') a.dentro = true;
    else if (x === 'aprobar') a.aprobar = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    else throw new Error(`argumento desconocido: ${x}`);
  }
  for (const c of a.capas) if (!CAPAS.includes(c)) throw new Error(`capa desconocida: ${c} (${CAPAS.join(', ')})`);
  if (a.aprobar === true && !a.todas) throw new Error('aprobar necesita una ruta o --todas');
  return a;
}

// ---------------------------------------------------------------------------------------------------------------
// Fuera del contenedor: relanzarse dentro de la imagen de Docker
// ---------------------------------------------------------------------------------------------------------------

export const versionPlaywright = (raiz = RAIZ) => JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'))
  .devDependencies['@playwright/test'].replace(/^[\^~]/, '');
export const imagen = (raiz = RAIZ) => `mcr.microsoft.com/playwright:v${versionPlaywright(raiz)}-noble`;

function errorArnes(causa, codigo = 2) {
  const linea = `ERROR DEL ARNÉS: ${causa}`;
  console.log(linea);
  try { mkdirSync(INFORME, { recursive: true }); writeFileSync(join(INFORME, 'resumen.txt'), `${linea}\n`); } catch { /* sin informe */ }
  process.exit(codigo);
}

// El paquete se monta aparte (de solo lectura): en un sitio que lo instala, está en el node_modules que el contenedor
// tapa con el suyo, vacío hasta el `npm ci`.
function relanzarEnDocker(argv) {
  const docker = spawnSync('docker', ['info', '--format', '{{.ServerVersion}}'], { encoding: 'utf8' });
  if (docker.status !== 0) errorArnes('hace falta Docker (no responde `docker info`)');
  // Si faltan, Docker las crearía de root y después nadie podría escribir en ellas (research R2).
  for (const d of [join(ARNES, 'contenedor', 'node_modules'), join(RAIZ, 'node_modules')]) mkdirSync(d, { recursive: true });
  const uid = process.getuid?.() ?? 1000;
  const gid = process.getgid?.() ?? 1000;
  const r = spawnSync('docker', [
    'run', '--rm', '--platform', 'linux/amd64', '--init', '--ipc=host',
    '--user', `${uid}:${gid}`, '-e', 'HOME=/tmp/arnes', '-e', 'ARNES_EN_CONTENEDOR=1', '-e', 'ARNES_DOCKER_LOCAL=1',
    ...Object.keys(process.env).filter((k) => k.startsWith('ARNES_')).flatMap((k) => ['-e', `${k}=${process.env[k].replace(RAIZ, '/web')}`]),
    '-v', `${RAIZ}:/web`, '-v', `${join(ARNES, 'contenedor', 'node_modules')}:/web/node_modules`,
    '-v', `${PAQUETE}:/arnes-paquete:ro`, '-w', '/web',
    imagen(), 'node', '/arnes-paquete/bin/arnes.js', ...argv,
  ], { stdio: 'inherit' });
  process.exit(r.status ?? 2);
}

// ---------------------------------------------------------------------------------------------------------------
// Dentro del contenedor
// ---------------------------------------------------------------------------------------------------------------

// Dentro, antes de las capas: las dependencias del sitio y, con ellas, el arnés del node_modules del contenedor.
function instalarSiHaceFalta() {
  if (!process.env.ARNES_DOCKER_LOCAL) return; // en GitHub, `npm ci` lo hace la Action
  const sello = createHash('sha1').update(readFileSync(join(RAIZ, 'package-lock.json'))).update(imagen()).digest('hex');
  const fichero = join(ARNES, 'contenedor', 'sello');
  if (existsSync(fichero) && readFileSync(fichero, 'utf8').trim() === sello) return;
  console.log('[arnés] instalando las dependencias dentro de la imagen…');
  const r = spawnSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: RAIZ, stdio: 'inherit' });
  if (r.status !== 0) errorArnes('falló `npm ci` dentro de la imagen');
  writeFileSync(fichero, `${sello}\n`);
}

function lanzarDentro(argv) {
  const bin = join(RAIZ, 'node_modules', '@integrationnode', 'ui', 'bin', 'arnes.js');
  if (!existsSync(bin)) errorArnes('el sitio no tiene @integrationnode/ui con el arnés (integrationnode-arnes) en sus dependencias');
  const r = spawnSync(process.execPath, [bin, '--dentro', ...argv], { cwd: RAIZ, stdio: 'inherit' });
  process.exit(r.status ?? 2);
}

function listar(dir, base = dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? listar(p, base) : [relative(base, p).split(sep).join('/')];
  });
}

/** La raíz tiene que ser lo que construyen las fuentes: las páginas byte a byte; el sitemap, sin lastmod (R3). */
export async function raizAlDia(raiz = RAIZ, { construir = './construir.js' } = {}) {
  const { construirSitio } = await import('../src/build.js');
  const { config } = await import(pathToFileURL(rutaDelSitio(construir, raiz)).href);
  const { compararSitemap } = await import('./comparar/comparar.js');
  const salida = join('.arnes', 'dist');
  try {
    await construirSitio({ ...config(raiz), salida, avisar: () => {} });
  } catch (e) {
    return { error: `no se pudo construir la web: ${e.message}` };
  }
  const dist = join(raiz, salida);
  const distintos = [];
  for (const f of listar(dist)) {
    const publicado = join(raiz, f);
    if (!existsSync(publicado)) { distintos.push(`${f} (no está en la raíz)`); continue; }
    if (f === 'sitemap.xml') {
      const { errores } = compararSitemap(readFileSync(publicado, 'utf8'), readFileSync(join(dist, f), 'utf8'));
      if (errores.length) distintos.push(`sitemap.xml (${errores[0]})`);
    } else if (!readFileSync(publicado).equals(readFileSync(join(dist, f)))) {
      distintos.push(f);
    }
  }
  return { distintos };
}

// --- Referencia de rendimiento (research R9) ---

const git = (args, raiz = RAIZ) => execFileSync('git', args, { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const existeCommit = (ref, raiz) => { try { git(['cat-file', '-e', `${ref}^{commit}`], raiz); return true; } catch { return false; } };

/**
 * elegirReferencia({ entorno, raiz, referencia }) → { ref, motivo, aviso } o { error }. `referencia` es la rama del
 * sitio (`origin/main` en el hub, `main` en Shopify): en local, tal cual; en GitHub, su rama en origin.
 */
export function elegirReferencia({ entorno = process.env, raiz = RAIZ, referencia = 'origin/main' } = {}) {
  const ceros = /^0+$/;
  const rama = referencia.replace(/^origin\//, '');
  const remota = referencia.startsWith('origin/');
  if (entorno.GITHUB_ACTIONS) {
    if (entorno.GITHUB_EVENT_NAME === 'pull_request') {
      const base = entorno.GITHUB_BASE_SHA;
      return base && existeCommit(base, raiz) ? { ref: base, motivo: 'la base de la propuesta de cambio' } : { error: 'no se encuentra la base de la propuesta de cambio' };
    }
    if (entorno.GITHUB_REF_NAME === rama) {
      const antes = entorno.GITHUB_EVENT_BEFORE;
      if (antes && !ceros.test(antes) && existeCommit(antes, raiz)) return { ref: antes, motivo: `el commit anterior a la subida a ${rama}` };
      return { error: `no se encuentra el commit anterior a la subida a ${rama} (¿un force-push?)` };
    }
    try { return { ref: git(['merge-base', 'HEAD', `origin/${rama}`], raiz), motivo: `la base de la rama con origin/${rama}` }; } catch { return { error: `no se encuentra la base de la rama con origin/${rama}` }; }
  }
  if (!existeCommit(referencia, raiz)) return { error: remota ? `no hay ${referencia}: trae ${rama} de GitHub antes de medir` : `no hay rama ${referencia} en este clon` };
  // Una rama local es la que es; de una de origin importa cuándo se trajo.
  if (!remota) return { ref: git(['rev-parse', referencia], raiz), motivo: referencia, aviso: null };
  let traido = null;
  try { traido = git(['log', '-g', '-1', '--format=%ct', `refs/remotes/${referencia}`], raiz); } catch { /* sin registro */ }
  if (!traido && existsSync(join(raiz, '.git', 'FETCH_HEAD'))) traido = String(Math.floor(statSync(join(raiz, '.git', 'FETCH_HEAD')).mtimeMs / 1000));
  const horas = traido ? (Date.now() / 1000 - Number(traido)) / 3600 : null;
  return {
    ref: git(['rev-parse', referencia], raiz),
    motivo: `${referencia}${traido ? `, traído ${new Date(Number(traido) * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC` : ''}`,
    aviso: horas == null || horas > 24 ? `${referencia} se trajo hace más de un día (o no se sabe cuándo): trae ${rama} para medir contra lo publicado` : null,
  };
}

function prepararReferencia(config, raiz = RAIZ) {
  const r = elegirReferencia({ raiz, referencia: config.referencia });
  if (r.error) return r;
  const destino = join(ARNES, 'referencia');
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  try {
    execFileSync('sh', ['-c', `git archive ${r.ref} -- . ':!.arnes' | tar -x -C '${destino}'`], { cwd: raiz, stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) {
    return { error: `no se pudo extraer la referencia ${r.ref.slice(0, 7)}: ${e.message}` };
  }
  // Lo que sirve la web sin lo que no se ve (`servido` del sitio): si no cambia nada de eso, no hay nada que medir.
  let igual = false;
  try { git(['diff', '--quiet', r.ref, '--', ...config.servido], raiz); igual = true; } catch { /* hay cambios */ }
  if (process.env.ARNES_MEDIR_SIEMPRE) igual = false; // para comprobar el ruido de la medida sin cambios
  return { ...r, dir: destino, igual };
}

// --- Ejecutar Playwright ---

function playwright(tanda, args, entorno = {}) {
  const r = spawnSync(join(RAIZ, 'node_modules', '.bin', 'playwright'),
    ['test', '-c', join(AQUI, 'playwright.config.js'), '--pass-with-no-tests', ...args],
    { cwd: RAIZ, stdio: 'inherit', env: { ...process.env, ARNES_TANDA: tanda, ...entorno } });
  return r.status;
}

/** Los resultados de una tanda: por prueba, su título, capa, estado y mensaje de error. */
export function resultadosDe(fichero) {
  if (!existsSync(fichero)) return null;
  const json = JSON.parse(readFileSync(fichero, 'utf8'));
  const pruebas = [];
  const recorrer = (suite) => {
    for (const s of suite.suites || []) recorrer(s);
    for (const spec of suite.specs || []) {
      for (const t of spec.tests || []) {
        const r = t.results.at(-1) || {};
        const mensajes = (r.errors || []).map((e) => (e.message || '').replace(/\u001b\[[0-9;]*m/g, ''));
        pruebas.push({ titulo: spec.title, capa: t.projectName, estado: r.status || t.status, mensajes, adjuntos: r.attachments || [],
          anotaciones: [...new Map([...(t.annotations || []), ...(r.annotations || [])].map((x) => [`${x.type}|${x.description}`, x])).values()] });
      }
    }
  };
  for (const s of json.suites || []) recorrer(s);
  return { pruebas, erroresGlobales: (json.errors || []).map((e) => e.message) };
}

// --- Deuda: sobrantes y propuestas (research R8) ---

export function leerRegistrosSolidez(dir = join(ARNES, 'resultados', 'solidez-registro')) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
}

export function sobrantes(deuda, registros) {
  const usadas = new Set(registros.flatMap((r) => r.usadas));
  return deuda.map((e, i) => ({ ...e, indice: i })).filter((e) => !usadas.has(e.indice));
}

export function propuestas(registros) {
  const grupos = new Map();
  for (const r of registros) {
    for (const f of r.sinCubrir) {
      const clave = `${f.comprobacion}|${f.propuesta}`;
      if (!grupos.has(clave)) grupos.set(clave, { comprobacion: f.comprobacion, elemento: f.propuesta, casos: 0, rutas: new Set(), idiomas: new Set(), anchos: new Set(), ejemplo: f.detalle });
      const g = grupos.get(clave);
      g.casos++; g.rutas.add(r.ruta); g.idiomas.add(r.idioma); g.anchos.add(r.ancho);
    }
  }
  return [...grupos.values()].sort((a, b) => b.casos - a.casos)
    .map((g) => ({ comprobacion: g.comprobacion, elemento: g.elemento, rutas: [...g.rutas].sort(), idiomas: [...g.idiomas].sort(), anchos: [...g.anchos].sort((a, b) => a - b), casos: g.casos, ejemplo: g.ejemplo, motivo: '' }));
}

// --- Resumen (research R14) ---

// El mensaje de un fallo en una línea, sin el código fuente que añade Playwright.
export function explicar(msg) {
  const falta = msg.match(/A snapshot doesn't exist at \S*?(\.arnes\/referencias\/[^\s]+?)\.?(\s|$)/);
  if (falta) return `falta la referencia ${falta[1]} (si el cambio es buscado: check:design -- aprobar)`;
  // Una lista comparada con [] (sistema, solidez): lo que importa son sus elementos.
  const recibidos = msg.split('\n').map((l) => l.trim()).filter((l) => /^\+\s+"/.test(l)).map((l) => l.replace(/^\+\s+"|",?$/g, ''));
  const lineas = msg.split('\n').map((l) => l.trim())
    .filter((l) => l && !/^(>?\s*\d+\s*\||\||at |Call log|- |\+|expect\(|Expected|Received|Error Context)/.test(l) && !/^\^/.test(l) && !/^[\[\]]$/.test(l));
  const cabeza = lineas.slice(0, recibidos.length ? 1 : 3).join(' · ').replace(/^Error: /, '');
  return recibidos.length ? `${cabeza}: ${recibidos.slice(0, 5).join(' | ')}${recibidos.length > 5 ? ` (y ${recibidos.length - 5} más)` : ''}` : cabeza;
}

export function resumir({ raiz, tandas, deudaSobrante = [], huerfanas = [], referencia = null, avisos = [] }) {
  const fallos = [];
  const errores = [];
  if (raiz?.error) errores.push(raiz.error);
  if (referencia?.error) errores.push(`referencia de rendimiento: ${referencia.error}`);
  if (raiz?.distintos?.length) fallos.push({ capa: 'raíz', texto: `raíz no está al día (${raiz.distintos.slice(0, 5).join(', ')}${raiz.distintos.length > 5 ? '…' : ''}); npm run build` });
  for (const t of tandas) {
    if (!t.resultados) { errores.push(`la tanda ${t.nombre} no dejó resultados`); continue; }
    for (const e of t.resultados.erroresGlobales) errores.push(e.split('\n')[0]);
    for (const p of t.resultados.pruebas) {
      if (p.estado === 'passed' || p.estado === 'skipped' || p.estado === 'expected') continue;
      const msg = p.mensajes.join('\n');
      if (/\[ARNÉS\]/.test(msg) || p.estado === 'timedOut') errores.push(`${p.titulo}: ${(msg.match(/\[ARNÉS\][^\n]*/) || ['tiempo agotado'])[0]}`);
      else fallos.push({ capa: p.capa, texto: `${p.titulo}: ${explicar(msg)}` });
    }
  }
  for (const f of huerfanas) fallos.push({ capa: 'visual', texto: `referencia huérfana: .arnes/referencias/${f} (ninguna prueba la compara: quítala)` });
  for (const e of deudaSobrante) fallos.push({ capa: 'solidez', texto: `sobra en .arnes/deuda.json: ${e.comprobacion} «${e.elemento}» (no cubre ningún fallo: quítala)` });
  let primera;
  if (errores.length) primera = `ERROR DEL ARNÉS: ${errores[0]}${errores.length > 1 ? ` (y ${errores.length - 1} más)` : ''}`;
  else if (fallos.length) primera = `FALLA (${fallos.length} ${fallos.length === 1 ? 'fallo' : 'fallos'}: ${[...new Set(fallos.map((f) => f.capa))].join(', ')})`;
  else primera = 'PASA';
  const lineas = [primera];
  for (const e of errores) lineas.push(`  error del arnés: ${e}`);
  for (const f of fallos) lineas.push(`  [${f.capa}] ${f.texto}`);
  const medidas = tandas.flatMap((t) => t.resultados?.pruebas || []).flatMap((p) => p.anotaciones
    .filter((x) => x.type === 'rendimiento' || x.type === 'sistema').map((x) => `${p.titulo}: ${x.description}`));
  if (medidas.length) lineas.push('', ...medidas);
  if (referencia) lineas.push('', `Referencia de rendimiento: ${referencia.error ? `—, ${referencia.error}` : `${referencia.ref.slice(0, 7)} (${referencia.motivo})${referencia.igual ? '; sin cambios que medir' : ''}`}`);
  for (const a of avisos) lineas.push(`Aviso: ${a}`);
  lineas.push('', `Informe: .arnes/informe/html-capas/index.html${tandas.some((t) => t.nombre === 'rendimiento') ? ' y .arnes/informe/html-rendimiento/index.html' : ''} (npx playwright show-report <carpeta>); capturas distintas: .arnes/resultados/`);
  return { texto: lineas.join('\n'), codigo: errores.length ? 2 : fallos.length ? 1 : 0 };
}

async function dentro(a) {
  let config;
  try { config = await cargarConfig(); } catch (e) { errorArnes(e.message); }
  if (!existsSync(join(RAIZ, 'node_modules', '.bin', 'playwright'))) errorArnes('el sitio no tiene @playwright/test en sus devDependencies');
  const pideContratos = a.inventario || (!a.aprobar && !a.deuda && (!a.capas.length || a.capas.includes('contratos')));
  if (pideContratos && config.contratos && !existsSync(rutaDelSitio(config.contratos))) errorArnes(`no existe la capa de contratos ${config.contratos} (clave contratos de arnes.config.js)`);
  mkdirSync(INFORME, { recursive: true });
  for (const f of readdirSync(INFORME)) rmSync(join(INFORME, f), { recursive: true, force: true });
  rmSync(join(ARNES, 'resultados'), { recursive: true, force: true });

  const { filtroAprobar } = await import('./paginas.js');
  const raiz = await raizAlDia(RAIZ, { construir: config.construir });
  if (raiz.error || raiz.distintos.length) {
    const { texto, codigo } = resumir({ raiz, tandas: [] });
    console.log(texto); writeFileSync(join(INFORME, 'resumen.txt'), `${texto}\n`); process.exit(codigo);
  }

  // Inventario: la capa de contratos sobre main (la misma referencia que el rendimiento), grabando lo que ve en
  // test/inventario/contratos/ en lugar de comparar (spec 123, research R8). Se pasa una vez, antes de migrar.
  if (a.inventario) {
    const ref = prepararReferencia(config);
    if (ref.error) errorArnes(`inventario: ${ref.error}`);
    const codigo = playwright('capas', ['--project=contratos'], { ARNES_RAIZ: ref.dir, ARNES_GRABAR: '1', ...(a.solo ? { ARNES_SOLO: a.solo } : {}) });
    console.log(codigo === 0 ? `Inventario de contratos grabado sobre ${ref.ref.slice(0, 7)} (revisa \`git status test/inventario\`).` : 'ERROR DEL ARNÉS: la grabación del inventario falló (mira el informe)');
    process.exit(codigo === 0 ? 0 : 2);
  }

  // Aprobar: solo la capa visual de lo indicado, escribiendo las referencias (research R10).
  if (a.aprobar) {
    const filtro = a.todas ? [] : ['--grep', filtroAprobar('visual', a.aprobar, { idioma: a.idioma, ancho: a.ancho })];
    const codigo = playwright('capas', ['--project=visual', '--update-snapshots=all', ...filtro]);
    const res = resultadosDe(join(INFORME, 'resultados-capas.json'));
    const n = res ? res.pruebas.length : 0;
    console.log(n ? `Aprobadas ${n} referencias (revisa \`git status .arnes/referencias\`).` : 'ERROR DEL ARNÉS: ninguna prueba coincide con esa ruta, idioma o ancho');
    process.exit(n ? (codigo === 0 ? 0 : 1) : 2);
  }

  const capas = a.capas.length ? a.capas : CAPAS;
  const entorno = { ...(a.solo ? { ARNES_SOLO: a.solo } : {}), ...(a.deuda ? { ARNES_DEUDA: '1' } : {}) };
  const tandas = [];
  const avisos = [];
  const primeras = a.deuda ? ['solidez'] : capas.filter((c) => c !== 'rendimiento');
  if (primeras.length) {
    playwright('capas', primeras.map((c) => `--project=${c}`), entorno);
    tandas.push({ nombre: 'capas', resultados: resultadosDe(join(INFORME, 'resultados-capas.json')) });
  }

  const registros = leerRegistrosSolidez();
  if (a.deuda) {
    const lista = propuestas(registros);
    console.log(lista.length ? JSON.stringify(lista, null, 2) : '[]  (todo lo que falla está cubierto por .arnes/deuda.json)');
    process.exit(0);
  }

  // Entradas de deuda sobrantes: solo con la capa de solidez entera y sin errores del arnés en ella (R8).
  let deudaSobrante = [];
  const solidezEntera = primeras.includes('solidez') && !a.solo;
  const tanda1 = tandas[0]?.resultados;
  const erroresSolidez = !tanda1 || tanda1.pruebas.some((p) => p.capa === 'solidez' && (/\[ARNÉS\]/.test(p.mensajes.join(' ')) || p.estado === 'timedOut'));
  if (solidezEntera && !erroresSolidez) {
    const { leerDeuda } = await import('./deuda.js');
    deudaSobrante = sobrantes(leerDeuda(), registros);
  }

  // Referencias huérfanas: solo con la capa visual entera (R10).
  let huerfanas = [];
  if (primeras.includes('visual') && !a.solo) {
    const { RUTAS, ANCHOS, casosDe, nombreCaptura } = await import('./paginas.js');
    const esperadas = new Set(RUTAS.flatMap((r) => casosDe(r).flatMap(({ idioma }) => ANCHOS.visual.map((w) => nombreCaptura(r, idioma, w)))));
    const dir = join(ARNES, 'referencias');
    huerfanas = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.png') && !esperadas.has(f)) : [];
  }

  let referencia = null;
  // La capa de rendimiento solo mide las rutas de `rendimiento`: con --solo de otra página no hay nada que medir.
  const PAGINAS_MEDIDAS = config.rendimiento;
  if (capas.includes('rendimiento') && a.solo && !PAGINAS_MEDIDAS.includes(a.solo)) avisos.push(`rendimiento: solo mide ${PAGINAS_MEDIDAS.join(' y ')}; ${a.solo} no se mide`);
  else if (capas.includes('rendimiento')) {
    referencia = prepararReferencia(config);
    if (referencia.aviso) avisos.push(referencia.aviso);
    if (!referencia.error) {
      playwright('rendimiento', ['--project=rendimiento'], { ...entorno, ARNES_REFERENCIA: referencia.dir, ARNES_REFERENCIA_IGUAL: referencia.igual ? '1' : '' });
      tandas.push({ nombre: 'rendimiento', resultados: resultadosDe(join(INFORME, 'resultados-rendimiento.json')) });
    }
  }

  const { texto, codigo } = resumir({ raiz, tandas, deudaSobrante, huerfanas, referencia, avisos });
  console.log(`\n${texto}`);
  writeFileSync(join(INFORME, 'resumen.txt'), `${texto}\n`);
  process.exit(codigo);
}

/** El comando: fuera, al contenedor; dentro sin `--dentro`, instalar y pasar al arnés del contenedor; con él, las capas. */
export async function main(argv = process.argv.slice(2)) {
  let a;
  try { a = leerArgumentos(argv); } catch (e) { errorArnes(e.message); }
  const resto = argv.filter((x) => x !== '--dentro');
  if (!process.env.ARNES_EN_CONTENEDOR) relanzarEnDocker(resto);
  else if (!a.dentro) { instalarSiHaceFalta(); lanzarDentro(resto); }
  else await dentro(a);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
