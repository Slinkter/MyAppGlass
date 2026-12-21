/**
 * Copia al hosting las fotos que usa el sitio y genera sus versiones WebP.
 *   pnpm run build && node scripts/imagenes-locales.mjs && pnpm run build
 * Lee apps/web/out; escribe apps/web/public/images/opt y src/shared/config/imageManifest.json.
 * No borra ni modifica nada en Firebase.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT = "apps/web/out";
const DEST = "apps/web/public/images/opt";
const MANIFEST = "apps/web/src/shared/config/imageManifest.json";
const CACHE = "docs/09-seo-y-contenido/optimizacion-imagenes/originales/cache";
/* Miniatura, celular y escritorio. */
const WIDTHS = [240, 800, 1600];
const SKIP_PAGES = /^(admin|design-system|imagen-generator|navbarmobil|_next|images|auth|presupuesto|marca)/;
const SKIP_IMAGES = /logo|qr|brand|favicon|\/pago\//i;

async function htmlFiles(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (SKIP_PAGES.test(path.relative(OUT, full))) continue;
    if (entry.isDirectory()) found.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith(".html")) found.push(full);
  }
  return found;
}

/** Clave -> URL de origen. La clave de Storage incluye el token: una foto resubida no coincide. */
async function collect() {
  const sources = new Map();
  for (const file of await htmlFiles(OUT)) {
    const html = (await readFile(file, "utf8"))
      .replace(/\\\//g, "/")
      .replace(/\\u0026/g, "&")
      .replace(/&amp;/g, "&");
    for (const [url, bucket, object, query = ""] of html.matchAll(
      /https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/([A-Za-z0-9._-]+)\/o\/([^"'\\\s<>)?]+)(\?[^"'\\\s<>)]*)?/g,
    )) {
      const name = decodeURIComponent(object).replace(/-(480|960)w\.webp$/, ".webp");
      if (SKIP_IMAGES.test(name)) continue;
      const token = new URLSearchParams(query).get("token") ?? "";
      const original = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(name)}?alt=media`;
      const key = `${name}|${token}`;
      if (!sources.has(key) && url) sources.set(key, original + (token ? `&token=${token}` : ""));
    }
    for (const [found] of html.matchAll(/(?<![\w%./-])\/images\/(?!opt\/)[A-Za-z0-9._/-]+\.(?:webp|jpe?g|png)/g)) {
      const name = found.replace(/-(480|960)w\.webp$/, ".webp");
      if (!SKIP_IMAGES.test(name)) sources.set(name, null);
    }
  }
  return sources;
}

async function load(key, url) {
  if (!url) {
    const local = path.join("apps/web/public", key);
    return existsSync(local) ? readFile(local) : null;
  }
  const cached = path.join(CACHE, createHash("sha1").update(key).digest("hex"));
  if (existsSync(cached)) return readFile(cached);
  const response = await fetch(url);
  if (!response.ok) return null;
  const data = Buffer.from(await response.arrayBuffer());
  await writeFile(cached, data);
  return data;
}

const sources = await collect();
if (sources.size === 0) throw new Error("No hay imágenes: ejecute antes pnpm run build.");
await mkdir(CACHE, { recursive: true });
await rm(DEST, { recursive: true, force: true });
await mkdir(DEST, { recursive: true });

const manifest = {};
let bytes = 0;
for (const [key, url] of [...sources].sort(([a], [b]) => a.localeCompare(b))) {
  const data = await load(key, url);
  if (!data) {
    console.log(`SIN ORIGEN ${key.split("|")[0]}`);
    continue;
  }
  const slug = key.split("|")[0].replace(/^\/?images\//, "").replace(/\.\w+$/, "").replace(/[^A-Za-z0-9]+/g, "-").toLowerCase();
  const name = `${slug}-${createHash("sha1").update(key).digest("hex").slice(0, 6)}`;
  const { width } = await sharp(data).metadata();
  const widths = [...new Set(WIDTHS.map((w) => Math.min(w, width)))];
  for (const w of widths) {
    const info = await sharp(data).rotate().resize({ width: w }).webp({ quality: 78 }).toFile(path.join(DEST, `${name}-${w}.webp`));
    bytes += info.size;
  }
  const blur = await sharp(data).rotate().resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
  manifest[key] = { n: name, w: widths, b: `data:image/webp;base64,${blur.toString("base64")}` };
}
await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 1)}\n`);
console.log(`Fotos: ${Object.keys(manifest).length}. Peso de las versiones: ${(bytes / 1048576).toFixed(1)} MB`);
