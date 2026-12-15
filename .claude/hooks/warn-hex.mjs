// PostToolUse (Edit/Write): avisa si apps/web/src (fuera de theme/tokens) recibe un hex literal.
import { readInput } from './_io.mjs';
const input = await readInput();
const ti = input.tool_input ?? {};
const p = String(ti.file_path ?? '').replace(/\\/g, '/');
if (!/apps\/web\/src\//.test(p) || /shared\/providers\/theme\/tokens\//.test(p) || !/\.(tsx?|css)$/.test(p)) process.exit(0);
const added = String(ti.new_string ?? ti.content ?? '');
const hits = added.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g);
if (hits) {
  process.stderr.write(`Aviso: hex literal (${[...new Set(hits)].join(', ')}) en ${p}. Los colores van como tokens en theme/tokens/.\n`);
  process.exit(2);
}
process.exit(0);
