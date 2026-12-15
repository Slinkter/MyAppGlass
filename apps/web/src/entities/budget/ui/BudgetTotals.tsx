"use client";

import React from "react";
import { formatSoles } from "@/entities/quote";
import {
  TotalsNote,
  TotalsRoot,
  TotalsRow,
  TotalsLabel,
  TotalsValue,
  TotalsTotal,
  TotalsTotalLabel,
  TotalsTotalValue,
} from "@/shared/ui/totals";
import { IGV_RATE } from "../model";

interface BudgetTotalsProps {
  subtotal: number;
  igv: number;
  total: number;
  igvRate?: number;
  /** true mientras se edita: los importes son una vista previa; el servidor fija los definitivos. */
  preview?: boolean;
}

/** Subtotal, IGV y total del presupuesto formal, con cifras tabulares (receta `totals`). */
export const BudgetTotals: React.FC<BudgetTotalsProps> = ({ subtotal, igv, total, igvRate = IGV_RATE, preview = false }) => (
  <TotalsRoot>
    <TotalsRow>
      <TotalsLabel>Subtotal</TotalsLabel>
      <TotalsValue>{formatSoles(subtotal)}</TotalsValue>
    </TotalsRow>
    <TotalsRow>
      <TotalsLabel>IGV ({Math.round(igvRate * 100)} %)</TotalsLabel>
      <TotalsValue>{formatSoles(igv)}</TotalsValue>
    </TotalsRow>
    <TotalsTotal>
      <TotalsTotalLabel>Total</TotalsTotalLabel>
      <TotalsTotalValue>{formatSoles(total)}</TotalsTotalValue>
    </TotalsTotal>
    {preview && <TotalsNote>Vista previa. El total definitivo se calcula al guardar.</TotalsNote>}
  </TotalsRoot>
);
