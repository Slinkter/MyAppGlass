"use client";

/**
 * @file BudgetSheet.tsx
 * @description Hojas A4 del presupuesto formal para el cliente (diseño de Figma): hoja 1 y anexo de
 * croquis. Sirven de vista previa y de PDF: el navegador las imprime con `window.print()` (Guardar como
 * PDF). Es un documento: siempre papel claro, también en modo oscuro.
 */

import React from "react";
import { Box } from "@chakra-ui/react";
import { BudgetSheetPages } from "./sheet/BudgetSheetPage1";
import type { BudgetSheetData } from "../lib/sheetLayout";

/** Impresión: solo las hojas, a tamaño A4, sin página en blanco extra al final. */
const PRINT_CSS = `
@media print {
  @page { size: A4; margin: 0; }
  body * { visibility: hidden !important; }
  .budget-sheet-print, .budget-sheet-print * { visibility: visible !important; }
  .budget-sheet-print { position: absolute; left: 0; top: 0; width: 210mm; }
  .budget-sheet-page { width: 210mm !important; max-width: none !important; min-height: 297mm !important; box-shadow: none !important; margin: 0 !important; break-after: page; page-break-after: always; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  /* Los puntos de quiebre de Chakra solo valen en pantalla: al imprimir se fuerza el diseño ancho. */
  .budget-sheet-page { padding: 2.5rem 2.75rem !important; }
  .sheet-annex-grid { grid-template-columns: repeat(3, 1fr) !important; }
  .sheet-qr { flex-wrap: nowrap !important; }
  .sheet-client-grid { grid-template-columns: 1fr 11.875rem !important; }
  .sheet-terms-cols { flex-direction: row !important; }
  .sheet-qr-divider { display: block !important; }
  .sheet-head-right { align-items: flex-end !important; }
  .budget-sheet-page:last-child { break-after: auto; page-break-after: auto; }
}
`;

interface BudgetSheetProps {
  data: BudgetSheetData;
}

export const BudgetSheet: React.FC<BudgetSheetProps> = ({ data }) => (
  <Box className="budget-sheet-print" role="group" aria-label="Hojas A4 del presupuesto">
    <style>{PRINT_CSS}</style>
    <BudgetSheetPages data={data} />
  </Box>
);
