"use client";

/**
 * @file BudgetSheetPage1.tsx
 * @description Hoja 1 del presupuesto del cliente en solo lectura (diseño de Figma, nodo 21:2): sin
 * medidas ni precio unitario. La usan el detalle y la impresión; el editor compone los mismos bloques.
 * @module entities/budget/ui/sheet
 */
import React, { useEffect, useMemo, useRef, useState } from "react";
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
  SheetTotal,
  SheetSignatures,
  SheetTerms,
} from "./SheetParts";
import { rem } from "./sheetUnits";

/** Alto nominal de una hoja A4 a 96 dpi (297 mm ≈ 1122.5 px). */
const A4_HEIGHT_PX = 1122.5;
/** Margen de tolerancia (3 %) para evitar saltos por redondeo subpíxel. */
const A4_OVERFLOW_TOLERANCE = 1.03;

function calcA4Pages(heightPx: number): number {
  if (heightPx <= A4_HEIGHT_PX * A4_OVERFLOW_TOLERANCE) return 1;
  return Math.max(1, Math.ceil(heightPx / A4_HEIGHT_PX));
}

export const BudgetSheetPage1: React.FC<{
  data: BudgetSheetData;
  paperRef?: React.Ref<HTMLDivElement>;
  page1Pages?: number;
  totalPages?: number;
}> = ({ data, paperRef, page1Pages = 1, totalPages }) => {
  const m = useMemo(() => buildSheetModel(data), [data]);
  const hojas = totalPages ?? m.hojas;
  const hojaLabel = page1Pages > 1 ? `1–${page1Pages}` : 1;

  return (
    <SheetPaper label="Hoja 1 del presupuesto" paperRef={paperRef}>
      <SheetHeader numero={m.numero} fecha={m.fecha} />
      {data.estado === "borrador" && (
        <Text className="sheet-print-xs" fontSize={rem(12)} fontWeight="700" color="sheet.soft" textAlign="right">
          Borrador interno · No válido como presupuesto definitivo
        </Text>
      )}
      <SheetClientCard nombre={m.clienteNombre} dniRuc={m.dniRuc} telefono={m.telefono} direccion={m.direccion} />
      <SheetDetailTitle />
      <SheetItemsTable items={m.items} />
      <SheetNotes notas={m.notas} />
      <SheetTotal total={m.total} />
      <SheetTerms terms={m.terms} />
      <SheetPayQr />
      <SheetSignatures />
      <SheetFooter hoja={hojaLabel} hojas={hojas} />
    </SheetPaper>
  );
};

/** Hoja 1 y, si hay croquis, las hojas de anexo (9 tarjetas por hoja, sin perder ningún vano). */
export const BudgetSheetPages: React.FC<{ data: BudgetSheetData }> = ({ data }) => {
  const m = useMemo(() => buildSheetModel(data), [data]);
  const page1Ref = useRef<HTMLDivElement | null>(null);
  const [page1Pages, setPage1Pages] = useState(1);

  useEffect(() => {
    const el = page1Ref.current;
    if (!el) return;
    const update = () => {
      const next = calcA4Pages(el.getBoundingClientRect().height);
      setPage1Pages((prev) => (prev === next ? prev : next));
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [m.items.length, m.notas]);

  const totalPages = page1Pages + m.croquis.length;
  const todas = m.croquis.flat();
  const totalImporte = todas.reduce((s, t) => s + t.importe, 0);

  return (
    <>
      <BudgetSheetPage1 data={data} paperRef={page1Ref} page1Pages={page1Pages} totalPages={totalPages} />
      {m.croquis.map((tarjetas, i) => (
        <SheetAnnexPage
          key={tarjetas.map((t) => t.codigo).join("|")}
          numero={m.numero}
          fecha={m.fecha}
          cliente={m.clienteNombre}
          tarjetas={tarjetas}
          totalVanos={todas.length}
          totalImporte={totalImporte}
          hoja={page1Pages + i + 1}
          hojas={totalPages}
        />
      ))}
    </>
  );
};
