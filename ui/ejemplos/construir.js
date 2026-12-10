// npm run ejemplos: construye los dos sitios de ejemplo. Enlaza el paquete en su node_modules como haría
// `npm install` con "file:../.." (sin red), y lanza el build.js de cada uno.
import { mkdirSync, symlinkSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
for (const sitio of ['hub', 'gmail']) {
  const destino = join(aqui, sitio, 'node_modules', '@integrationnode', 'ui');
  if (!existsSync(destino)) {
    mkdirSync(dirname(destino), { recursive: true });
    symlinkSync(join(aqui, '..'), destino, 'dir');
  }
  process.stdout.write(`${sitio}: `);
  execFileSync(process.execPath, [join(aqui, sitio, 'build.js')], { stdio: 'inherit' });
}
