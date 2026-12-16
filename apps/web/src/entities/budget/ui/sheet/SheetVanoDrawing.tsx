/**
 * @file SheetVanoDrawing.tsx
 * @description Plano 2D de un vano para la tabla del presupuesto. Con `conMedidas` pinta las cotas (solo el
 * editor); sin ellas, el esquema nominal que recibe el cliente. Pinta las primitivas de `@gya/shared`.
 * @module entities/budget/ui/sheet
 */
import React, { useMemo } from "react";
import { vanoPrimitivas, type VanoDibujoInput } from "@gya/shared/lib/vano-dibujo";

const PT = 0.3528;

const svgColor = (color?: string): string => {
  if (!color) return "none";
  if (color === "ink") return "var(--chakra-colors-brand-marino)";
  return color;
};

export const SheetVanoDrawing: React.FC<{ vano: VanoDibujoInput; conMedidas?: boolean; label?: string }> = ({ vano, conMedidas = false, label }) => {
  const prims = useMemo(() => vanoPrimitivas(vano, 2, 2, 72, 46, PT, conMedidas), [vano, conMedidas]);
  return (
    <svg viewBox="0 0 76 50" width="100%" role="img" aria-label={label ?? "Plano 2D del vano"} style={{ display: "block" }}>
      {prims.map((p, i) =>
        p.t === "rect" ? (
          <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} fill={svgColor(p.fill)} stroke={svgColor(p.stroke)} strokeWidth={p.lw} />
        ) : p.t === "line" ? (
          <line
            key={i}
            x1={p.x1}
            y1={p.y1}
            x2={p.x2}
            y2={p.y2}
            stroke={svgColor(p.stroke)}
            strokeWidth={p.lw}
            strokeDasharray={p.dash ? "1.4 1.0" : undefined}
            strokeLinecap={p.round ? "round" : undefined}
            opacity={p.opacity}
          />
        ) : (
          <text
            key={i}
            x={p.x}
            y={p.y}
            fill={p.muted ? "var(--chakra-colors-brand-gris-texto)" : "var(--chakra-colors-brand-marino)"}
            textAnchor={p.align === "center" ? "middle" : p.align === "right" ? "end" : "start"}
            style={{ fontSize: p.size * PT, fontWeight: p.bold ? 700 : 400 }}
          >
            {p.s}
          </text>
        ),
      )}
    </svg>
  );
};
