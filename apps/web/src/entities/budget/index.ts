/**
 * @file index.ts
 * @description API pública de la entidad `budget`: presupuesto formal PRES-0001 que arma el admin.
 * No confundir con `entities/quote`, que es el cotizador público (/presupuesto, GYA-AAAA-XXXX).
 * @module entities/budget
 */

export * from "./model";
export { subscribeToBudgets, subscribeToBudget, getBudget } from "./api/budgetsRepository";
export {
  saveBudget,
  changeBudgetStatus,
  changeBudgetStage,
  generateBudgetPdf,
  getBudgetPdfUrl,
  budgetErrorMessage,
} from "./api/budgetFunctions";
export { toDate, formatBudgetDate, isBudgetExpired } from "./lib/budgetDates";
export { BudgetStatusBadge } from "./ui/BudgetStatusBadge";
export { BudgetTotals } from "./ui/BudgetTotals";
export { BudgetTimeline } from "./ui/BudgetTimeline";
export { buildBudgetTimeline } from "./lib/budgetTimeline";
export { budgetWhatsappText, sheetSoles, type BudgetSheetData, type BudgetSheetItem } from "./lib/sheetLayout";
export { budgetToSheetData } from "./lib/sheetData";
export { joinNotas, splitNotas, emptyCondiciones, type Condiciones } from "./lib/condiciones";
export { BudgetSheet } from "./ui/BudgetSheet";
export { buildSheetModel, buildCroquisPages, buildSheetTerms, calcularAnticipo, parseAnticipoPct, formatSheetDate, formatVigencia, hojasDeCroquis, CROQUIS_POR_HOJA } from "./lib/sheetModel";
export {
  SheetPaper,
  SheetHeader,
  SheetField,
  ClientCardFrame,
  SheetDetailTitle,
  SheetNotes,
  SheetTotal,
  SheetSection,
  SheetTerms,
  SheetPayQr,
  SheetSignatures,
  SheetFooter,
} from "./ui/sheet/SheetParts";
export { SheetVanoDrawing } from "./ui/sheet/SheetVanoDrawing";
export { SheetAnnexPage } from "./ui/sheet/SheetParts";
export { rem as sheetRem } from "./ui/sheet/sheetUnits";
export { statsByStatus, statsByMonth } from "./lib/budgetStats";
export type { StatusStat, MonthStat } from "./lib/budgetStats";
