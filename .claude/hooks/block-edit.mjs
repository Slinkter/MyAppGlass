// PreToolUse (Edit/Write): protege reglas de Firebase, firebase.json y .env*.
import { readInput, block } from './_io.mjs';
const input = await readInput();
const p = String(input.tool_input?.file_path ?? '').replace(/\\/g, '/');
const name = p.split('/').pop() ?? '';
if (/(^|\/)(firestore\.rules|storage\.rules|firebase\.json)$/.test(p)) block(`Bloqueado: ${name} no se toca sin orden de Luis.`);
if (/^\.env/.test(name) && !/\.example$/.test(name)) block(`Bloqueado: no se editan archivos ${name}.`);
process.exit(0);
