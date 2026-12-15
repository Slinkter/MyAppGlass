// Stop: si hay cambios sin registrar en docs, recuerda PENDIENTES y CHANGELOG (una sola vez por parada).
import { execSync } from 'node:child_process';
import { readInput } from './_io.mjs';
const input = await readInput();
if (input.stop_hook_active) process.exit(0);
let changed = '';
try { changed = execSync('git status --porcelain', { encoding: 'utf8' }); } catch { process.exit(0); }
const touchesCode = /apps\/|packages\/|scripts\//.test(changed);
const touchesLog = /docs\/(10-planes\/PENDIENTES|11-changelog\/CHANGELOG)\.md/.test(changed);
if (touchesCode && !touchesLog) {
  process.stderr.write('Recordatorio: hubo cambios de código; actualiza docs/10-planes/PENDIENTES.md y docs/11-changelog/CHANGELOG.md.\n');
  process.exit(2);
}
process.exit(0);
