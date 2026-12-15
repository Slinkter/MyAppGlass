"use client";

/**
 * @file BudgetSheet.tsx
 * @description Hoja A4 del presupuesto formal en SVG. Sirve de vista previa en vivo y de PDF: el
 * navegador la imprime con `window.print()` (Guardar como PDF). Es un documento: siempre papel
 * claro, también en modo oscuro. La maqueta sale de `lib/sheetLayout.ts`.
 */

import React, { useMemo } from "react";
import { Box } from "@chakra-ui/react";
import { layoutBudgetSheet, type BudgetSheetData, type SheetPrim, type SheetRole } from "../lib/sheetLayout";

/** Cada rol de color apunta a un token del tema (los hex viven solo en `theme/tokens`). */
const ROLE_COLOR: Record<SheetRole, string> = {
  ink: "var(--chakra-colors-brand-marino)",
  muted: "var(--chakra-colors-brand-gris-texto)",
  navy: "var(--chakra-colors-brand-marino)",
  coral: "var(--chakra-colors-brand-coral)",
  line: "var(--chakra-colors-brand-line)",
  hielo: "var(--chakra-colors-brand-hielo)",
  white: "var(--chakra-colors-white)",
};

const PT = 0.3528;

/** Rol del tema o color propio del dibujo (#rrggbb). */
const color = (value: string): string => (ROLE_COLOR as Record<string, string>)[value] ?? value;

const Prim: React.FC<{ p: SheetPrim }> = ({ p }) => {
  if (p.t === "rect") {
    return (
      <rect
        x={p.x}
        y={p.y}
        width={p.w}
        height={p.h}
        rx={p.rx}
        fill={p.fill ? color(p.fill) : "none"}
        stroke={p.stroke ? color(p.stroke) : "none"}
        strokeWidth={p.lw ?? 0}
      />
    );
  }
  if (p.t === "line") {
    return (
      <line
        x1={p.x1}
        y1={p.y1}
        x2={p.x2}
        y2={p.y2}
        stroke={color(p.role)}
        strokeWidth={p.lw}
        strokeDasharray={p.dash ? "1 .8" : undefined}
        strokeLinecap={p.round ? "round" : undefined}
        opacity={p.opacity}
      />
    );
  }
  if (p.t === "img") {
    return <image href={p.src} x={p.x} y={p.y} width={p.w} height={p.h} preserveAspectRatio="xMidYMid meet" />;
  }
  return (
    <text
      x={p.x}
      y={p.y}
      fill={color(p.role)}
      textAnchor={p.align === "right" ? "end" : p.align === "center" ? "middle" : "start"}
      // En estilo en línea: las reglas globales de texto pisan los atributos de presentación del SVG.
      style={{
        fontSize: p.size * PT,
        fontWeight: p.bold ? 700 : 400,
        fontFamily: p.serif ? "var(--chakra-fonts-heading), Georgia, serif" : "var(--chakra-fonts-body), Helvetica, Arial, sans-serif",
        letterSpacing: p.cs ? p.cs * PT : undefined,
      }}
    >
      {p.s}
    </text>
  );
};

/** Impresión: solo la hoja, a tamaño A4, una página SVG por hoja de papel. */
const PRINT_CSS = `
@media print {
  @page { size: A4; margin: 0; }
  body * { visibility: hidden !important; }
  .budget-sheet-print, .budget-sheet-print * { visibility: visible !important; }
  .budget-sheet-print { position: absolute; left: 0; top: 0; width: 210mm; }
  .budget-sheet-page { width: 210mm !important; height: 297mm !important; box-shadow: none !important; margin: 0 !important; break-after: page; }
}
`;

interface BudgetSheetProps {
  data: BudgetSheetData;
}

export const BudgetSheet: React.FC<BudgetSheetProps> = ({ data }) => {
  const pages = useMemo(() => layoutBudgetSheet(data), [data]);
  return (
    <Box className="budget-sheet-print" role="group" aria-label="Hoja A4 del presupuesto">
      <style>{PRINT_CSS}</style>
      {pages.map((prims, i) => (
        <Box
          key={i}
          className="budget-sheet-page"
          bg="white"
          boxShadow="md"
          mx="auto"
          mb="4"
          maxW="794px"
          css={{ aspectRatio: "210 / 297" }}
        >
          <svg viewBox="0 0 210 297" width="100%" height="100%" role="img" aria-label={`Página ${i + 1} de ${pages.length}`} style={{ display: "block" }}>
            {prims.map((p, k) => (
              <Prim key={k} p={p} />
            ))}
          </svg>
        </Box>
      ))}
    </Box>
  );
};
