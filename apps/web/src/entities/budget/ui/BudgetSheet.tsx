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

/** Impresión: solo las hojas, a tamaño A4, sin altura fantasma ni página en blanco extra al final. */
const PRINT_CSS = `
@media print {
  body:has(.budget-sheet-print) *:not(:has(.budget-sheet-print)):not(.budget-sheet-print):not(.budget-sheet-print *) {
    display: none !important;
  }
  body:has(.budget-sheet-print) *:has(.budget-sheet-print) {
    display: block !important;
    width: auto !important;
    max-width: none !important;
    min-height: 0 !important;
    padding: 0 !important;
    margin: 0 !important;
    border: none !important;
    box-shadow: none !important;
  }
  .budget-sheet-print { width: 210mm !important; margin: 0 !important; padding: 0 !important; }
  .budget-sheet-page { width: 210mm !important; max-width: none !important; min-height: 296.5mm !important; box-shadow: none !important; margin: 0 !important; break-after: page; page-break-after: always; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  /* Los puntos de quiebre de Chakra solo valen en pantalla: al imprimir se fuerza el diseño ancho y la escala A4 compacta. */
  .budget-sheet-page { padding: 2.5rem 2.75rem !important; }
  .sheet-print-xs { font-size: 0.625rem !important; line-height: 0.875rem !important; }
  .sheet-print-sm { font-size: 0.6875rem !important; line-height: 0.9375rem !important; }
  .sheet-annex-grid { grid-template-columns: repeat(3, 1fr) !important; }
  /* El bloque de pago conserva la fila de pantalla (QR, texto y transferencia) también al imprimir. */
  .sheet-qr { flex-direction: row !important; flex-wrap: nowrap !important; }
  .sheet-qr-code { width: 6.5rem !important; height: 6.5rem !important; flex: 0 0 6.5rem !important; }
  .sheet-qr-info { flex: 1 1 auto !important; min-width: 0 !important; }
  .sheet-qr-transfer { width: auto !important; flex: 0 0 auto !important; }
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
  <Box className="budget-sheet-print budget-sheet-root" role="group" aria-label="Hojas A4 del presupuesto">
    <style>{PRINT_CSS}</style>
    <BudgetSheetPages data={data} />
  </Box>
);
