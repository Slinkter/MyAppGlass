// Lee el JSON que Claude Code manda por stdin.
export async function readInput() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  try { return JSON.parse(raw || '{}'); } catch { return {}; }
}
export function block(reason) {
  process.stderr.write(reason + '\n');
  process.exit(2);
}
