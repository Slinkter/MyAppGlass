import { defineSlotRecipe } from "@chakra-ui/react";

/** Bloque de totales (subtotal, IGV, total): cifras tabulares y total destacado. */
export const totalsRecipe = defineSlotRecipe({
  slots: ["root", "row", "label", "value", "total", "totalLabel", "totalValue", "note"],
  base: {
    root: { display: "flex", flexDirection: "column", gap: "2", fontVariantNumeric: "tabular-nums" },
    row: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "4" },
    label: { fontSize: "sm", color: "text.muted" },
    value: { fontSize: "sm", color: "text.heading" },
    total: { display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "4", borderTopWidth: "1px", borderColor: "border.default", pt: "2" },
    totalLabel: { fontWeight: "700", color: "text.heading" },
    totalValue: { fontSize: "2xl", fontWeight: "700", color: "text.heading" },
    note: { fontSize: "xs", color: "text.muted" },
  },
  variants: {
    emphasis: {
      plain: {},
      hielo: { root: { bg: "bg.hielo", borderRadius: "card", p: "4" } },
    },
  },
  defaultVariants: { emphasis: "plain" },
});
