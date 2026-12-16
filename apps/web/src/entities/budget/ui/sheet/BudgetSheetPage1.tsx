/**
 * @file BudgetSheetPage1.tsx
 * @description Hoja 1 del presupuesto del cliente en solo lectura (diseño de Figma, nodo 21:2): sin
 * medidas ni precio unitario. La usan el detalle y la impresión; el editor compone los mismos bloques.
 * @module entities/budget/ui/sheet
 */
import React, { useMemo } from "react";
import { Text } from "@chakra-ui/react";
import { buildSheetModel } from "../../lib/sheetModel";
import type { BudgetSheetData } from "../../lib/sheetLayout";
import {
  SheetAnnexPage,
  SheetClientCard,
  SheetDetailTitle,
  SheetFooter,
  SheetHeader,
  SheetItemsTable,
  SheetNotes,
  SheetPayQr,
  SheetPaper,
  SheetPaymentStrip,
  SheetSignatures,
  SheetStages,
  SheetTerms,
} from "./SheetParts";
import { rem } from "./sheetUnits";

export const BudgetSheetPage1: React.FC<{ data: BudgetSheetData }> = ({ data }) => {
  const m = useMemo(() => buildSheetModel(data), [data]);
  return (
    <SheetPaper label="Hoja 1 del presupuesto">
      <SheetHeader numero={m.numero} fecha={m.fecha} />
      {data.estado === "borrador" && (
        <Text fontSize={rem(10)} fontWeight="700" color="sheet.soft" textAlign="right">
          Borrador interno · No válido como presupuesto definitivo
        </Text>
      )}
      <SheetClientCard nombre={m.clienteNombre} dniRuc={m.dniRuc} telefono={m.telefono} comprobante={m.comprobante} direccion={m.direccion} />
      <SheetStages />
      <SheetDetailTitle conDibujo={m.conDibujo > 0} />
      <SheetItemsTable items={m.items} />
      <SheetNotes notas={m.notas} />
      <SheetPaymentStrip total={m.total} pct={m.anticipoPct} anticipo={m.anticipo} finiquito={m.finiquito} />
      <SheetTerms terms={m.terms} />
      <SheetPayQr anticipo={m.anticipo} />
      <SheetSignatures />
      <SheetFooter hoja={1} hojas={m.hojas} />
    </SheetPaper>
  );
};

/** Hoja 1 y, si hay croquis, las hojas de anexo (9 tarjetas por hoja, sin perder ningún vano). */
export const BudgetSheetPages: React.FC<{ data: BudgetSheetData }> = ({ data }) => {
  const m = useMemo(() => buildSheetModel(data), [data]);
  const todas = m.croquis.flat();
  const totalImporte = todas.reduce((s, t) => s + t.importe, 0);
  return (
    <>
      <BudgetSheetPage1 data={data} />
      {m.croquis.map((tarjetas, i) => (
        <SheetAnnexPage
          key={i}
          numero={m.numero}
          fecha={m.fecha}
          cliente={m.clienteNombre}
          tarjetas={tarjetas}
          totalVanos={todas.length}
          totalImporte={totalImporte}
          hoja={i + 2}
          hojas={m.hojas}
        />
      ))}
    </>
  );
};
