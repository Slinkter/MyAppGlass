/**
 * @file adminLayout.ts
 * @description Medidas comunes de las pantallas de /admin (Presupuestos, Inventario y detalle de presupuesto)
 * para que márgenes, ancho de contenido y tarjetas coincidan entre sí.
 */

/** Contenedor de página: ancho `pageWide`, gutter 16 px en móvil y 32 px desde `md`. */
export const adminPageProps = {
  maxW: "pageWide",
  mx: "auto",
  px: { base: "4", md: "8" },
  pt: { base: "5", md: "8" },
  pb: "12",
} as const;

/** Tarjeta plana: borde fino, sin sombra en reposo (DESIGN.md, Flat-By-Default). */
export const adminCardProps = {
  p: "5",
  borderRadius: "card",
  bg: "bg.surface",
  border: "1px solid",
  borderColor: "border.default",
} as const;
