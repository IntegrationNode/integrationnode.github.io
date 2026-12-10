// Sitios temporales para las pruebas: carpetas reales en el directorio temporal del sistema.
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const UI = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const importar = (rel) => import(pathToFileURL(join(UI, rel)).href);

export function sitioTemporal(ficheros) {
  const raiz = mkdtempSync(join(tmpdir(), 'ui-sitio-'));
  for (const [ruta, contenido] of Object.entries(ficheros)) {
    const p = join(raiz, ruta);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, typeof contenido === 'string' ? contenido : JSON.stringify(contenido));
  }
  return { raiz, borrar: () => rmSync(raiz, { recursive: true, force: true }) };
}

// Página mínima: usa html`` del paquete por ruta absoluta (el sitio temporal no tiene node_modules).
export const pagina = ({ ruta, extra = '', cuerpo = '<main><h1>${t("titulo")}</h1></main>' }) => `
import { html, raw } from ${JSON.stringify(pathToFileURL(join(UI, 'src', 'html.js')).href)};
export const ruta = ${JSON.stringify(ruta)};
${extra}
export const meta = (t) => ({ titulo: t('titulo'), descripcion: t('descripcion') });
export const cuerpo = ({ t }) => raw(\`${cuerpo}\`);
`;
