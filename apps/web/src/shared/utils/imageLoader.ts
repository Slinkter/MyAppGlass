/**
 * Custom Next.js Image loader for MyAppGlass.
 * Handles responsive variants for Firebase Storage covers and local client images.
 */
import { hasLocalImage, localImageUrl } from "./localImages";

export default function gyaImageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (!src || src.startsWith('data:') || src.endsWith('.svg')) {
    return src;
  }

  // Case 0: hay copia local de la foto (Storage o /images)
  if (hasLocalImage(src)) {
    return localImageUrl(src, width);
  }

  // Case 1: Firebase Storage covers
  if (src.includes('firebasestorage.googleapis.com') && src.includes('cover.webp')) {
    // Regla: cada variante solo cubre su ancho nominal (480 o 960 px). Si el ancho
    // pedido lo supera, se sirve cover.webp (el original) para no ampliar una
    // variante y verla blanda.
    if (width <= 480) {
      return src.replace(/cover\.webp/, 'cover-480w.webp');
    }
    if (width <= 960) {
      return src.replace(/cover\.webp/, 'cover-960w.webp');
    }
    return src;
  }

  // Case 2: Local client images matching /^\/images\/clients-[a-z]+\.webp$/
  const clientImageRegex = /^\/images\/clients-[a-z]+\.webp$/;
  if (clientImageRegex.test(src)) {
    if (width <= 640) {
      return src.replace(/\.webp$/, '-480w.webp');
    }
    if (width <= 1080) {
      return src.replace(/\.webp$/, '-960w.webp');
    }
    return src;
  }

  // Case 3: Local service renders in /images/renders/<servicio>/<archivo>.webp
  const renderImageRegex = /^\/images\/renders\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/;
  if (renderImageRegex.test(src)) {
    if (width <= 640) {
      return src.replace(/\.webp$/, '-480w.webp');
    }
    if (width <= 1080) {
      return src.replace(/\.webp$/, '-960w.webp');
    }
    return src;
  }

  return src;
}

/** `true` si el loader puede servir una variante distinta según el ancho solicitado. */
export function hasImageVariants(src: string): boolean {
  if (!src || src.startsWith("data:") || src.endsWith(".svg")) {
    return false;
  }
  if (hasLocalImage(src)) {
    return true;
  }
  if (src.includes("firebasestorage.googleapis.com") && src.includes("cover.webp")) {
    return true;
  }
  return (
    /^\/images\/clients-[a-z]+\.webp$/.test(src) ||
    /^\/images\/renders\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/.test(src)
  );
}
