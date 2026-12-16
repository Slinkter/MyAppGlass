/**
 * @file sheetUnits.ts
 * @description Unidades de la hoja del presupuesto: los px del diseño de Figma pasan a rem.
 * @module entities/budget/ui/sheet
 */

/** Convierte los px del diseño de Figma a rem. */
export const rem = (px: number): string => `${px / 16}rem`;

/** Columnas de la tabla del cliente: REFERENCIA (plano), CANT. e IMPORTE (DESCRIPCIÓN ocupa el resto). */
export const SHEET_COLS = { ref: rem(104), cant: rem(48), importe: rem(104) } as const;

/** Alto de la etiqueta de medidas del editor; en la hoja del cliente se deja vacío para no desalinear. */
export const SHEET_CHIP_H = rem(26);
