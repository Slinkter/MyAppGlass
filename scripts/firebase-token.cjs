// Obtiene un access token OAuth de la sesión de la CLI de Firebase (`firebase login`).
// Se usa solo desde scripts locales; nunca imprime el token.
// Busca firebase-tools instalado con npm (`npm root -g`) o con pnpm (ruta que usa el lanzador `firebase`).
const { execSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

function firebaseToolsLibCandidates() {
  const candidates = [];
  try {
    candidates.push(path.join(execSync("npm root -g").toString().trim(), "firebase-tools", "lib"));
  } catch {
    // npm no disponible: se prueba el lanzador.
  }
  try {
    const bin = execSync("command -v firebase", { shell: "/bin/sh" }).toString().trim();
    const shim = fs.readFileSync(bin, "utf8");
    // Lanzador de pnpm: contiene la ruta relativa a node_modules/firebase-tools/lib/bin/firebase.js.
    const match = shim.match(/['"]?([^'"\s]*node_modules\/firebase-tools)\/lib\/bin\/firebase\.js/);
    if (match) {
      const rel = match[1].replace(/^\$basedir_(abs|win)"?\/?'?/, "");
      candidates.push(path.join(path.dirname(fs.realpathSync(bin)), rel, "lib"));
    } else {
      // Lanzador de npm: enlace simbólico a .../firebase-tools/lib/bin/firebase.js.
      candidates.push(path.resolve(path.dirname(fs.realpathSync(bin)), ".."));
    }
  } catch {
    // Sin lanzador `firebase` en el PATH.
  }
  return candidates;
}

async function getFirebaseCliAccessToken() {
  const ft = firebaseToolsLibCandidates().find((dir) => fs.existsSync(path.join(dir, "configstore.js")));
  if (!ft) throw new Error("No se encontró firebase-tools (npm ni pnpm global). Instálalo o ejecuta `firebase login`.");
  const { configstore } = require(path.join(ft, "configstore"));
  const auth = require(path.join(ft, "auth"));
  const tokens = configstore.get("tokens");
  if (!tokens?.refresh_token) throw new Error("No hay sesión de Firebase CLI: ejecuta `firebase login`.");
  const result = await auth.getAccessToken(tokens.refresh_token, []);
  return result.access_token;
}

module.exports = { getFirebaseCliAccessToken };
