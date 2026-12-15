// PreToolUse (Bash): bloquea push, merge, deploy y rm -rf fuera de node_modules/.next/out.
import { readInput, block } from './_io.mjs';
const input = await readInput();
const full = String(input.tool_input?.command ?? '');
// Ignora cuerpos de heredoc y texto entre comillas: ahí solo hay datos, no comandos.
const cmd = full
  .replace(/<<-?\s*['"]?(\w+)['"]?[\s\S]*?\n\s*\1\b/g, '')
  .replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, '""');
const SEGMENTS = cmd.split(/&&|\|\||;|\n/);
for (const raw of SEGMENTS) {
  const s = raw.trim();
  if (/^git\s+(-\S+\s+)*push\b/.test(s)) block('Bloqueado: git push requiere orden escrita de Luis.');
  if (/^git\s+(-\S+\s+)*merge\b/.test(s)) block('Bloqueado: git merge requiere orden escrita de Luis.');
  if (/\bfirebase(\.cmd)?\s+deploy\b/.test(s) || /\bpnpm\s+run\s+deploy:/.test(s)) block('Bloqueado: los deploys son manuales y los pide Luis.');
  if (/\brm\s+(-\S*[rR]\S*\s+)+/.test(s) && /-\S*f/.test(s)) {
    const targets = s.replace(/^.*?\brm\s+(-\S+\s+)+/, '').split(/\s+/).filter(Boolean);
    const ok = targets.length > 0 && targets.every((t) => /(^|\/)(node_modules|\.next|out)(\/|$)/.test(t.replace(/\\/g, '/')));
    if (!ok) block('Bloqueado: rm -rf solo se permite sobre node_modules, .next u out.');
  }
}
process.exit(0);
