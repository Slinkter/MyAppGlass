/**
 * @file coverStatus.ts
 * @description Estado de la portada de un servicio o proyecto, para avisar en el panel admin.
 */

/**
 * `true` si la portada falta o es una imagen de reserva (`*-placeholder.webp`).
 * Una pieza publicada en ese estado se ve en la web con una foto que no es la real.
 */
export function needsCoverPhoto(cover?: string | null): boolean {
  return !cover || /placeholder/i.test(cover);
}
