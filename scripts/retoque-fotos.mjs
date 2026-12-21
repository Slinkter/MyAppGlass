/**
 * Retoque de fotos de la galería de ventana (sin tocar la foto original).
 *   node scripts/retoque-fotos.mjs lienzos   -> crea lienzos/<foto>-<desktop|mobile>.png
 *   node scripts/retoque-fotos.mjs final     -> retocadas/*.png -> optimizadas/*.webp
 */
import { existsSync } from "node:fs";
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const BASE = "docs/09-seo-y-contenido/retoque-fotos-ventana";
const TARGETS = {
  desktop: { w: 1600, h: 1200, maxKb: 220 },
  mobile: { w: 1080, h: 1350, maxKb: 160 },
};
/* No se amplían: ver el motivo en README.md. */
const SKIP = new Set(["nova-11", "serie25-06", "serie25-04", "serie62-01", "serie20-01", "serie3831-01"]);

/** Tamaño del lienzo y posición de la foto. Nunca amplía el original. */
async function layout(name, kind) {
  const file = path.join(BASE, "originales", `${name}.jpg`);
  const { width, height } = await sharp(file).metadata();
  const t = TARGETS[kind];
  const scale = Math.min(1, t.w / width, t.h / height);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const ratio = t.w / t.h;
  const cw = Math.max(w, Math.round(h * ratio));
  const ch = Math.max(h, Math.round(w / ratio));
  const photo = await sharp(file).resize(w, h).png().toBuffer();
  return { cw, ch, w, h, left: Math.round((cw - w) / 2), top: Math.round((ch - h) / 2), photo };
}

async function canvases() {
  await mkdir(path.join(BASE, "lienzos"), { recursive: true });
  const names = (await readdir(path.join(BASE, "originales"))).map((f) => path.parse(f).name).sort();
  for (const name of names.filter((n) => !SKIP.has(n))) {
    for (const kind of Object.keys(TARGETS)) {
      const l = await layout(name, kind);
      await sharp({ create: { width: l.cw, height: l.ch, channels: 3, background: "#808080" } })
        .composite([{ input: l.photo, left: l.left, top: l.top }])
        .png()
        .toFile(path.join(BASE, "lienzos", `${name}-${kind}.png`));
    }
  }
  console.log(`Lienzos listos: ${(names.length - SKIP.size) * 2}`);
}

/** Diferencia media (0-255) entre la IA y el original en la zona de la foto. */
async function drift(ai, l) {
  const small = (img) => sharp(img).resize(64, 64, { fit: "fill" }).greyscale().raw().toBuffer();
  const [a, b] = await Promise.all([
    small(await sharp(ai).extract({ left: l.left, top: l.top, width: l.w, height: l.h }).toBuffer()),
    small(l.photo),
  ]);
  return a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
}

async function final() {
  await mkdir(path.join(BASE, "optimizadas"), { recursive: true });
  const files = (await readdir(path.join(BASE, "retocadas"))).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
  for (const file of files.sort()) {
    const match = path.parse(file).name.match(/^(.+)-(desktop|mobile)$/);
    if (!match || !existsSync(path.join(BASE, "originales", `${match[1]}.jpg`))) {
      console.log(`IGNORADA  ${file}: el nombre debe ser <foto>-desktop o <foto>-mobile`);
      continue;
    }
    const [, name, kind] = match;
    const l = await layout(name, kind);
    const source = path.join(BASE, "retocadas", file);
    const meta = await sharp(source).metadata();
    if (Math.abs(meta.width / meta.height / (l.cw / l.ch) - 1) > 0.03) {
      console.log(`RECHAZADA ${file}: cambió la proporción del lienzo`);
      continue;
    }
    const ai = await sharp(source).resize(l.cw, l.ch, { fit: "fill" }).png().toBuffer();
    const d = await drift(ai, l);
    if (d > 18) {
      console.log(`RECHAZADA ${file}: la IA movió o redibujó la foto (diferencia ${d.toFixed(0)})`);
      continue;
    }
    const merged = await sharp(ai).composite([{ input: l.photo, left: l.left, top: l.top }]).png().toBuffer();
    const out = path.join(BASE, "optimizadas", `${name}-${kind}.webp`);
    let quality = 82;
    let kb;
    do {
      await sharp(merged).webp({ quality }).toFile(out);
      kb = (await stat(out)).size / 1024;
      quality -= 6;
    } while (kb > TARGETS[kind].maxKb && quality >= 58);
    console.log(`OK        ${out} ${l.cw}x${l.ch} ${kb.toFixed(0)} KB`);
  }
}

const mode = process.argv[2];
if (mode === "lienzos") await canvases();
else if (mode === "final") await final();
else console.log("Uso: node scripts/retoque-fotos.mjs <lienzos|final>");
