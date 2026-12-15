"use client";

import * as React from "react";
import { createSlotRecipeContext } from "@chakra-ui/react";

type Part = React.ComponentType<React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<never>; emphasis?: "plain" | "hielo"; tone?: "neutral" | "active" | "success" | "warning" | "danger" }>;
const { withProvider, withContext } = createSlotRecipeContext({ key: "totals" });

/** Bloque de totales con cifras tabulares (ver totalsRecipe). */
export const TotalsRoot = withProvider("div", "root") as Part;
export const TotalsRow = withContext("div", "row") as Part;
export const TotalsLabel = withContext("span", "label") as Part;
export const TotalsValue = withContext("span", "value") as Part;
export const TotalsTotal = withContext("div", "total") as Part;
export const TotalsTotalLabel = withContext("span", "totalLabel") as Part;
export const TotalsTotalValue = withContext("span", "totalValue") as Part;
export const TotalsNote = withContext("p", "note") as Part;
