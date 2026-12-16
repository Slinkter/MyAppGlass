/**
 * @file sheetUnits.ts
 * @description Unidades de la hoja del presupuesto: los px del diseño de Figma pasan a rem.
 * @module entities/budget/ui/sheet
 */

/** Convierte los px del diseño de Figma a rem. */
export const rem = (px: number): string => `${px / 16}rem`;

/** Columnas de la tabla del cliente: ÍT., CANT. e IMPORTE (DESCRIPCIÓN ocupa el resto). */
export const SHEET_COLS = { n: rem(24), cant: rem(36), importe: rem(84) } as const;
