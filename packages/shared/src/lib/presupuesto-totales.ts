/**
 * @file presupuesto-totales.ts
 * @description Cálculo de totales del presupuesto formal (PRES-0001). Es la única fórmula:
 * la usa la Cloud Function (resultado que se guarda) y la web (solo vista previa).
 * Se calcula en céntimos enteros para no arrastrar errores de coma flotante.
 */

/** IGV vigente en Perú. */
export const IGV_RATE = 0.18;

export interface LineaCalculable {
  cantidad: number;
  precioUnitario: number;
}

export interface TotalesPresupuesto {
  /** Importe de cada línea (cantidad × precio unitario), en soles, con IGV incluido. */
  importes: number[];
  subtotal: number;
  igv: number;
  total: number;
}

/** Redondea a céntimos enteros tolerando el error binario (1.005 × 100 = 100.4999…). */
function aCentimos(soles: number): number {
  return Math.round(Number((soles * 100).toFixed(4)));
}

/**
 * Totales de un presupuesto. Los precios unitarios ya incluyen IGV: el total es la suma de los
 * importes y el IGV se desglosa aparte (subtotal = total ÷ 1,18), sin sumarse al total.
 */
export function calcularTotales(
  items: readonly LineaCalculable[],
  igvRate: number = IGV_RATE
): TotalesPresupuesto {
  const importesCent = items.map((item) => aCentimos(item.cantidad * item.precioUnitario));
  const totalCent = importesCent.reduce((suma, importe) => suma + importe, 0);
  const subtotalCent = Math.round(Number((totalCent / (1 + igvRate)).toFixed(4)));
  return {
    importes: importesCent.map((c) => c / 100),
    subtotal: subtotalCent / 100,
    igv: (totalCent - subtotalCent) / 100,
    total: totalCent / 100,
  };
}

/** Correlativo corrido del presupuesto formal: 1 → "PRES-0001". */
export function formatNumeroPresupuesto(seq: number): string {
  return `PRES-${String(seq).padStart(4, "0")}`;
}
