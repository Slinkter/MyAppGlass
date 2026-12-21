/**
 * @file localImages.ts
 * @description Cambia una foto conocida (Storage o /images) por su versión local en WebP.
 * El manifiesto lo genera `scripts/imagenes-locales.mjs`. Lo que no esté en él se sirve tal cual.
 */
import manifest from "@/shared/config/imageManifest.json";

interface LocalImage {
  n: string;
  w: number[];
  b: string;
}

const entries: Record<string, LocalImage> = manifest;

const keyOf = (src: string): string => {
  const storage = src.match(/^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/[^/]+\/o\/([^?]+)(\?.*)?$/);
  const name = (storage ? decodeURIComponent(storage[1]) : src).replace(/-(480|960)w\.webp$/, ".webp");
  if (!storage) return name;
  return `${name}|${new URLSearchParams(storage[2] ?? "").get("token") ?? ""}`;
};

const find = (src?: string): LocalImage | undefined => (src ? entries[keyOf(src)] : undefined);

export const hasLocalImage = (src?: string): boolean => Boolean(find(src));

/** Miniatura borrosa (data URL) para mostrar mientras llega la foto. */
export const blurFor = (src?: string): string | undefined => find(src)?.b;

/** Versión local más chica que cubre `width`; si no hay copia, devuelve `src`. */
export const localImageUrl = (src: string, width: number): string => {
  const image = find(src);
  if (!image) return src;
  const size = image.w.find((candidate) => candidate >= width) ?? image.w[image.w.length - 1];
  return `/images/opt/${image.n}-${size}.webp`;
};

/** Para precargas desde el navegador: elige el tamaño según la pantalla. */
export const prefetchImageUrl = (src: string): string =>
  localImageUrl(src, window.innerWidth * window.devicePixelRatio > 800 ? 1600 : 800);
