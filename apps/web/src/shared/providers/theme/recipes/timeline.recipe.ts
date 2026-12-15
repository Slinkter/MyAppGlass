import { defineSlotRecipe } from "@chakra-ui/react";

/** Línea de tiempo vertical (historial de estados): punto, conector, fecha y motivo. */
export const timelineRecipe = defineSlotRecipe({
  slots: ["root", "item", "dot", "connector", "content", "title", "meta", "note"],
  base: {
    root: { display: "flex", flexDirection: "column", listStyle: "none", m: "0", p: "0" },
    item: { display: "grid", gridTemplateColumns: "1.5rem 1fr", columnGap: "3", position: "relative", pb: "5", _last: { pb: "0" } },
    dot: { w: "3", h: "3", mt: "1.5", justifySelf: "center", borderRadius: "full", bg: "border.strong", borderWidth: "2px", borderColor: "bg.page" },
    connector: { position: "absolute", left: "0.7rem", top: "5", bottom: "0", w: "2px", bg: "border.default", _last: { display: "none" } },
    content: { display: "flex", flexDirection: "column", gap: "0.5", minW: "0" },
    title: { fontSize: "sm", fontWeight: "600", color: "text.heading" },
    meta: { fontSize: "xs", color: "text.muted", fontVariantNumeric: "tabular-nums" },
    note: { fontSize: "sm", color: "text.body" },
  },
  variants: {
    tone: {
      neutral: {},
      active: { dot: { bg: "status.infoText" } },
      success: { dot: { bg: "status.successText" } },
      warning: { dot: { bg: "status.warningText" } },
      danger: { dot: { bg: "status.dangerText" } },
    },
  },
  defaultVariants: { tone: "neutral" },
});
