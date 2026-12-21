/**
 * Genera las versiones de escritorio (4:3) y celular (4:5) en WebP, sin IA generativa.
 *   node scripts/recortar-imagenes.mjs <inicio|servicios|proyectos>
 * Lee recortes/<lote>.json: [{ "id": "...", "sujeto": [x0, y0, x1, y1] }]
 * El sujeto va en fracciones de 0 a 1 y es lo que nunca se puede cortar.
 */
import { mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const BASE = "docs/09-seo-y-contenido/optimizacion-imagenes";
const TARGETS = {
  desktop: { w: 1600, ratio: 4 / 3, maxKb: 220 },
  mobile: { w: 1080, ratio: 4 / 5, maxKb: 160 },
};

const lote = process.argv[2];
if (!lote) throw new Error("Uso: node scripts/recortar-imagenes.mjs <inicio|servicios|proyectos>");
const inventory = JSON.parse(await readFile(path.join(BASE, "inventario.json"), "utf8")).filter((i) => i.lote === lote);
const boxes = new Map(JSON.parse(await readFile(path.join(BASE, "recortes", `${lote}.json`), "utf8")).map((r) => [r.id, r.sujeto]));
await mkdir(path.join(BASE, "salida"), { recursive: true });

for (const item of inventory) {
  const box = boxes.get(item.id);
  if (!box || box.length !== 4 || box.some((v) => !(v >= 0 && v <= 1)) || box[0] >= box[2] || box[1] >= box[3]) {
    console.log(`FALTA     ${item.id}: sin sujeto válido en recortes/${lote}.json`);
    continue;
  }
  const { ancho: W, alto: H } = item;
  const [x0, y0, x1, y1] = [box[0] * W, box[1] * H, box[2] * W, box[3] * H];
  for (const [kind, t] of Object.entries(TARGETS)) {
    let w = Math.min(W, Math.round(H * t.ratio));
    let h = Math.min(H, Math.round(W / t.ratio));
    // Si el sujeto no cabe en el formato, se deja la foto entera: nunca se corta el producto.
    const fits = x1 - x0 <= w + 1 && y1 - y0 <= h + 1;
    if (!fits) [w, h] = [W, H];
    const clamp = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
    const left = clamp((x0 + x1) / 2 - w / 2, W - w);
    const top = clamp((y0 + y1) / 2 - h / 2, H - h);
    const out = path.join(BASE, "salida", `${item.id}-${kind}.webp`);
    let quality = 82;
    let kb;
    do {
      await sharp(path.join(BASE, item.archivo))
        .extract({ left, top, width: w, height: h })
        .resize({ width: t.w, withoutEnlargement: true })
        .webp({ quality })
        .toFile(out);
      kb = (await stat(out)).size / 1024;
      quality -= 6;
    } while (kb > t.maxKb && quality >= 58);
    console.log(`${fits ? "OK       " : "ENTERA   "} ${item.id}-${kind} ${kb.toFixed(0)} KB`);
  }
}
