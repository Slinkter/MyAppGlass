/**
 * @file sheetUnits.ts
 * @description Unidades de la hoja del presupuesto: los px del diseño de Figma pasan a rem.
 * @module entities/budget/ui/sheet
 */

/** Convierte los px del diseño de Figma a rem. */
export const rem = (px: number): string => `${px / 16}rem`;

/** Columnas de la tabla del cliente: CANT. e IMPORTE (DESCRIPCIÓN ocupa el resto). */
export const SHEET_COLS = { cant: rem(48), importe: rem(104) } as const;
