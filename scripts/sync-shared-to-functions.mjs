/**
 * Copia a `apps/functions/src/shared/` los módulos de `@gya/shared` que usan las Cloud Functions,
 * transpilados a CommonJS con el compilador de TypeScript.
 *
 * Por qué: las functions son CommonJS y se despliegan solas (`firebase.json` → `source: apps/functions`),
 * así que no pueden resolver un paquete del workspace escrito en TypeScript. La fuente sigue siendo
 * `packages/shared/src`; los archivos generados no se editan a mano.
 *
 * Uso:
 *   pnpm run shared:sync           regenera los archivos
 *   node scripts/sync-shared-to-functions.mjs --check   falla si están desactualizados
 *
 * `apps/functions/test/sharedSync.test.js` ejecuta el modo --check.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIR = join(ROOT, "packages", "shared", "src");
const TARGET_DIR = join(ROOT, "apps", "functions", "src", "shared");
const TSC_BIN = join(ROOT, "node_modules", ".bin", process.platform === "win32" ? "tsc.cmd" : "tsc");

/** Módulos que consumen las functions. No deben importarse entre sí con rutas relativas. */
const MODULES = [
  "company-data.ts",
  "lib/presupuesto-totales.ts",
  "lib/vano-dibujo.ts",
  "lib/hoja-presupuesto.ts",
  "schemas/presupuesto-schema.ts",
  "schemas/cliente-crm-schema.ts",
];

const normalize = (text) => text.replace(/\r\n/g, "\n");

function transpileAll() {
  for (const relativePath of MODULES) {
    const source = readFileSync(join(SOURCE_DIR, relativePath), "utf8");
    if (/from\s+["']\.\.?\//.test(source)) {
      throw new Error(`${relativePath} tiene imports relativos: agréguelos a MODULES y ajuste el script.`);
    }
  }

  const outDir = mkdtempSync(join(tmpdir(), "gya-shared-sync-"));
  try {
    execFileSync(
      TSC_BIN,
      [
        "--module", "commonjs",
        "--target", "es2022",
        "--esModuleInterop",
        "--isolatedModules",
        "--skipLibCheck",
        "--noCheck",
        "--rootDir", SOURCE_DIR,
        "--outDir", outDir,
        ...MODULES.map((m) => join(SOURCE_DIR, m)),
      ],
      { cwd: ROOT, stdio: "pipe" }
    );

    const outputs = new Map();
    for (const relativePath of MODULES) {
      const emitted = readFileSync(join(outDir, relativePath.replace(/\.ts$/, ".js")), "utf8");
      const header = `/* eslint-disable */\n// GENERADO desde packages/shared/src/${relativePath}. No editar: correr \`pnpm run shared:sync\`.\n`;
      outputs.set(relativePath, normalize(header + emitted));
    }
    return outputs;
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

const check = process.argv.includes("--check");
const stale = [];
const outputs = transpileAll();

for (const relativePath of MODULES) {
  const fileName = relativePath.split("/").pop().replace(/\.ts$/, ".js");
  const target = join(TARGET_DIR, fileName);
  const output = outputs.get(relativePath);
  const current = existsSync(target) ? normalize(readFileSync(target, "utf8")) : null;
  if (current === output) continue;
  if (check) {
    stale.push(fileName);
  } else {
    mkdirSync(TARGET_DIR, { recursive: true });
    writeFileSync(target, output, "utf8");
    console.log(`actualizado apps/functions/src/shared/${fileName}`);
  }
}

if (check && stale.length > 0) {
  console.error(`Desactualizados: ${stale.join(", ")}. Corra \`pnpm run shared:sync\`.`);
  process.exit(1);
}
