/**
 * @file brandPalette.ts
 * @description Datos del manual de marca v2 que muestran /marca y /design-system.
 * Los hex salen de los tokens del tema (única fuente); aquí solo se describen usos y reglas.
 * Contrastes calculados con la fórmula WCAG 2.x.
 */

import { colors } from "@/shared/providers/theme/tokens/colors";

export interface BrandSwatch {
  id: string;
  nombre: string;
  /** Token de Chakra para pintar la muestra (sin hex). */
  token: string;
  hex: string;
  uso: string;
  /** Contraste frente a blanco, o nota si es un fondo. */
  contraste: string;
}

export const BRAND_SWATCHES: BrandSwatch[] = [
  { id: "marino", nombre: "Marino", token: "brand.marino", hex: colors.brand.marino.value, uso: "Títulos, texto principal, botones primarios y fondos oscuros", contraste: "16,0 a 1 con blanco" },
  { id: "coral", nombre: "Coral", token: "brand.coral", hex: colors.brand.coral.value, uso: "Único acento: una vez por bloque; botones con texto marino y líneas de acento", contraste: "3,05 a 1 con blanco: no usar en texto pequeño; con texto marino, 5,2 a 1" },
  { id: "hielo", nombre: "Azul hielo", token: "brand.hielo", hex: colors.brand.hielo.value, uso: "Fondos de tarjetas, tablas y bloques destacados", contraste: "Fondo; texto marino encima, 13,2 a 1" },
  { id: "coralText", nombre: "Rojo para texto", token: "brand.coralText", hex: colors.brand.coralText.value, uso: "Rojo cuando hay que escribir con él sobre blanco", contraste: "6,1 a 1 con blanco" },
  { id: "grisTexto", nombre: "Gris de texto", token: "brand.grisTexto", hex: colors.brand.grisTexto.value, uso: "Texto secundario y pies de página", contraste: "5,9 a 1 con blanco" },
  { id: "aluminio", nombre: "Gris aluminio", token: "brand.aluminio", hex: colors.brand.aluminio.value, uso: "Bordes e íconos; no para texto", contraste: "3,1 a 1 con blanco" },
  { id: "whatsapp", nombre: "Verde WhatsApp", token: "brand.whatsappAccessible", hex: colors.brand.whatsappAccessible.value, uso: "Solo el botón de WhatsApp", contraste: "5,0 a 1 con texto blanco" },
];

export const BRAND_TYPOGRAPHY = [
  { id: "titulos", nombre: "Lora 700", familia: "heading", uso: "Títulos de página y de bloque", muestra: "Vidrio y aluminio, bien instalados" },
  { id: "texto", nombre: "Inter 400 / 600", familia: "body", uso: "Texto de cuerpo, tablas, botones y etiquetas", muestra: "Medidas exactas, precio claro y plazos cumplidos" },
] as const;

export const BRAND_DOS = [
  "Usar el coral una sola vez por bloque, como acento.",
  "Escribir en marino sobre blanco o sobre azul hielo.",
  "Poner texto marino sobre los botones coral.",
  "Usar el verde solo en el botón de WhatsApp.",
];

export const BRAND_DONTS = [
  "Escribir texto pequeño en coral sobre blanco (3,05 a 1).",
  "Usar el coral como fondo grande.",
  "Estirar, girar o cambiar el color del logo, ni ponerle sombras.",
  "Mezclar otros rojos: #D62828 y #FF5A5A quedaron retirados.",
];
