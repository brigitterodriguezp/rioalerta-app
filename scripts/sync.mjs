// npm run sync                  → trae lo último de main a su rama
// npm run sync -- "qué hice"    → guarda sus cambios, trae lo último y los sube
//
// Después de subir, GitHub (Actions) une su rama a main, comprueba que compile,
// pasa main a las 4 ramas y publica la app.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const RAMAS = ['lady', 'brigitte', 'andy', 'axel'];
const ACTIONS = 'https://github.com/brigitterodriguezp/rioalerta-app/actions';
const mensaje = process.argv.slice(2).join(' ').trim();

function git(...args) {
  const r = spawnSync('git', args, { encoding: 'utf8' });
  return { ok: r.status === 0, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() };
}
function gitVisible(...args) {
  return spawnSync('git', args, { stdio: 'inherit' }).status === 0;
}
function parar(texto) {
  console.error(`\n✖ ${texto}\n`);
  process.exit(1);
}
function enConflicto() {
  return git('diff', '--name-only', '--diff-filter=U').out.split('\n').filter(Boolean);
}
function pararPorConflicto(archivos) {
  parar(
    'Sus cambios chocan con los de otra persona en:\n' +
      archivos.map((a) => `    - ${a}`).join('\n') +
      '\n\n  Ábranlos en VS Code, elijan la versión correcta (o "Accept Both"), guarden\n' +
      '  y vuelvan a correr:  npm run sync -- "resolver conflicto"'
  );
}

// 1. Carpeta correcta: tiene que ser el repositorio rioalerta-app.
const raiz = git('rev-parse', '--show-toplevel');
if (!raiz.ok) parar('Esta carpeta no es un repositorio de git. Abran la carpeta rioalerta-app.');
const remoto = git('remote', 'get-url', 'origin').out;
if (!/[/:]brigitterodriguezp\/rioalerta-app(\.git)?$/.test(remoto)) {
  parar(
    `Esta carpeta (${raiz.out}) está conectada a "${remoto || 'ningún repositorio'}", no a rioalerta-app.\n` +
      '  Abran la carpeta Documentos\\rioalerta-app y corran el comando ahí.'
  );
}

// 2. Rama correcta: la de cada persona, nunca main.
const rama = git('branch', '--show-current').out;
if (!RAMAS.includes(rama)) {
  parar(
    `Están en la rama "${rama || '(ninguna)'}". Cámbiense a la suya con:\n` +
      '    git checkout SU-NOMBRE      (lady, brigitte, andy o axel)'
  );
}

// 3. Si quedó un conflicto a medias, terminarlo.
const gitDir = path.resolve(raiz.out, git('rev-parse', '--git-dir').out);
if (existsSync(path.join(gitDir, 'MERGE_HEAD'))) {
  const archivos = enConflicto();
  if (archivos.length) pararPorConflicto(archivos);
  git('add', '-A');
  if (!gitVisible('commit', '--no-edit')) parar('No se pudo cerrar la unión pendiente.');
  console.log('✔ Conflicto resuelto.');
}

// 4. Guardar sus cambios.
const hayCambios = git('status', '--porcelain').out !== '';
if (mensaje && hayCambios) {
  git('add', '-A');
  if (!gitVisible('commit', '-m', mensaje)) parar('No se pudieron guardar los cambios.');
  console.log(`✔ Cambios guardados: "${mensaje}"`);
} else if (hayCambios) {
  console.log('• Tienen cambios sin subir. Para subirlos: npm run sync -- "qué hice"');
}

// 5. Traer lo último (su rama en GitHub y main).
console.log('• Trayendo lo último de GitHub…');
if (!gitVisible('fetch', 'origin')) parar('No se pudo conectar con GitHub. Revisen su internet.');
for (const ref of [`origin/${rama}`, 'origin/main']) {
  if (!git('rev-parse', '--verify', '--quiet', ref).ok) continue;
  const r = git('merge', '--no-edit', ref);
  if (!r.ok) {
    const archivos = enConflicto();
    if (archivos.length) pararPorConflicto(archivos);
    parar(`No se pudo traer ${ref}:\n${r.err || r.out}\n\n  Guarden sus cambios con: npm run sync -- "qué hice"`);
  }
}
console.log('✔ Ya tienen lo último de todos.');

// 6. Subir si hay algo nuevo.
const existeRemota = git('rev-parse', '--verify', '--quiet', `origin/${rama}`).ok;
const adelante = existeRemota ? Number(git('rev-list', '--count', `origin/${rama}..HEAD`).out) : 1;
if (adelante > 0) {
  if (!gitVisible('push', '-u', 'origin', rama)) parar('No se pudo subir. Vuelvan a correr npm run sync.');
  console.log(`\n✔ Subido a la rama ${rama}. En 1–2 minutos revisen Actions:\n  ${ACTIONS}`);
  console.log('  ✅ verde = ya está en main y publicado · ❌ = abran el error y lean el motivo');
} else {
  console.log('✔ No había nada nuevo para subir.');
}
