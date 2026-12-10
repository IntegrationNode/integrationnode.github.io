// US2-1 (T042): dos sitios en la misma versión; se publica una versión con un token cambiado y solo uno la
// adopta: solo ese sitio cambia. Se empaqueta de verdad con `npm pack` y se instala el .tgz desempaquetado
// en node_modules (como npm install, sin red; sharp se enlaza desde el paquete).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, rmSync, readFileSync, writeFileSync, mkdirSync, symlinkSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { UI } from './ayuda/sitio.js';

const npm = (args, cwd) => execFileSync('npm', args, { cwd, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();

function instalar(tgz, sitio) {
  const destino = join(sitio, 'node_modules', '@integrationnode');
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  execFileSync('tar', ['-xzf', tgz, '-C', destino]);
  execFileSync('mv', [join(destino, 'package'), join(destino, 'ui')]);
  const sharp = join(sitio, 'node_modules', 'sharp');
  rmSync(sharp, { recursive: true, force: true });
  symlinkSync(join(UI, 'node_modules', 'sharp'), sharp, 'dir');
}
const construir = (sitio) => execFileSync(process.execPath, [join(sitio, 'build.js')], { stdio: 'ignore' });
const css = (sitio) => {
  const dir = join(sitio, 'dist', 'assets', 'ui');
  return readFileSync(join(dir, readdirSync(dir).find((f) => /^sitio\..*\.css$/.test(f))), 'utf8');
};

test('una versión nueva solo llega al sitio que la adopta', { timeout: 120000 }, () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ui-versiones-'));
  try {
    // la versión actual, tal cual
    const v1 = join(tmp, npm(['pack', '--pack-destination', tmp, '--silent'], UI));
    // la menor siguiente, con el gris de fondo cambiado (copia del paquete; otro nombre de .tgz)
    const copia = join(tmp, 'ui-siguiente');
    cpSync(UI, copia, { recursive: true, filter: (f) => !/node_modules|[/\\](dist|\.cache)([/\\]|$)/.test(f) });
    const tokens = JSON.parse(readFileSync(join(copia, 'tokens', 'tokens.json'), 'utf8'));
    tokens.color['fondo-2'].$value = '#EEEEF0';
    writeFileSync(join(copia, 'tokens', 'tokens.json'), JSON.stringify(tokens, null, 2));
    execFileSync(process.execPath, [join(copia, 'scripts', 'tokens.js')]);
    const pkg = JSON.parse(readFileSync(join(copia, 'package.json'), 'utf8'));
    const [mayor, menor] = pkg.version.split('.').map(Number);
    pkg.version = `${mayor}.${menor + 1}.0`;
    writeFileSync(join(copia, 'package.json'), JSON.stringify(pkg, null, 2));
    const v2 = join(tmp, npm(['pack', '--pack-destination', tmp, '--silent'], copia));

    const ejemplos = join(tmp, 'ejemplos');
    cpSync(join(UI, 'ejemplos'), ejemplos, { recursive: true, filter: (f) => !/node_modules|[/\\]dist([/\\]|$)/.test(f) });
    const hub = join(ejemplos, 'hub');
    const gmail = join(ejemplos, 'gmail');
    instalar(v1, hub); instalar(v1, gmail);
    construir(hub); construir(gmail);
    const hubAntes = css(hub);
    assert.match(hubAntes, /--color-fondo-2:#F5F5F7/);
    const gmailAntes = css(gmail);
    assert.match(gmailAntes, /--color-fondo-2:#F5F5F7/);

    instalar(v2, gmail);
    construir(hub); construir(gmail);
    assert.match(css(gmail), /--color-fondo-2:#EEEEF0/, 'gmail adopta la versión nueva');
    assert.equal(css(hub), hubAntes, 'el hub, en la versión anterior, queda idéntico');
    assert.equal(css(gmail).replace('--color-fondo-2:#EEEEF0', '--color-fondo-2:#F5F5F7'), gmailAntes, 'en gmail no cambia nada más que ese valor');
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});
