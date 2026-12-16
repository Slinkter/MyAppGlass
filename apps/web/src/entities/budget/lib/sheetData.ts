/**
 * @file sheetData.ts
 * @description Adaptador del presupuesto guardado (`Presupuesto`) a los datos de la hoja A4.
 * @module entities/budget/lib
 */
import type { Presupuesto } from "../model";
import type { BudgetSheetData } from "./sheetLayout";
import { splitNotas } from "./condiciones";

export function budgetToSheetData(b: Presupuesto): BudgetSheetData {
  const { notas, condiciones } = splitNotas(b.notas);
  return {
    numero: b.numero,
    estado: b.estado,
    fecha: b.enviadoEl ?? b.updatedAt ?? b.createdAt,
    validezDias: b.validezDias,
    venceEl: b.venceEl,
    cliente: b.cliente,
    items: b.items.map((i) => ({
      categoria: i.categoria,
      descripcion: i.descripcion,
      unidad: i.unidad,
      cantidad: i.cantidad,
      precioUnitario: i.precioUnitario,
      importe: i.importe,
      vano: i.vano,
    })),
    subtotal: b.subtotal,
    igv: b.igv,
    igvRate: b.igvRate,
    total: b.total,
    notas,
    condiciones,
  };
}
