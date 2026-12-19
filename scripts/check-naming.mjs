#!/usr/bin/env node
/**
 * Falla si apps/web/src contiene nombres que no describen lo que se ve o que contradicen la marca:
 * estilos de terceros ("Liquid Glass", GlassEffect), citas a guías externas ("maps.md ›") o el
 * nombre corto de la empresa ("GYA Company"). Ver docs/12-auditorias/2026-12-19-componentes-por-corregir.md.
 *
 * Uso: node scripts/check-naming.mjs   (código de salida 1 si hay coincidencias)
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "apps", "web", "src");
const EXTENSIONS = new Set([".ts", ".tsx", ".css"]);
/** Rutas de laboratorio que no llegan al sitio público. */
const SKIP_DIRS = new Set(["node_modules"]);

const RULES = [
  { name: "estilo de terceros (Liquid Glass)", pattern: /liquid[\s_-]?glass/i },
  { name: "componente de Apple (GlassEffect)", pattern: /GlassEffect/ },
  { name: "cita a guía externa (archivo.md ›)", pattern: /\b[\w-]+\.md\s*›/ },
  { name: "nombre corto de la empresa", pattern: /\bGYA\s+Company\b/ },
];

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (EXTENSIONS.has(path.extname(entry))) yield full;
  }
}

const hits = [];
for (const file of walk(ROOT)) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const rule of RULES) {
      if (rule.pattern.test(line)) {
        hits.push(`${path.relative(process.cwd(), file)}:${i + 1}  [${rule.name}]  ${line.trim().slice(0, 100)}`);
      }
    }
  });
}

if (hits.length > 0) {
  console.error(`check-naming: ${hits.length} coincidencia(s)\n${hits.join("\n")}`);
  console.error("\nNombre los componentes por lo que se ve y use el nombre completo: Glass & Aluminum Company S.A.C.");
  process.exit(1);
}
console.log("check-naming: sin coincidencias");
