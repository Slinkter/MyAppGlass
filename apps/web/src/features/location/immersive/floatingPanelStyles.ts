"use client";

import { GLASS_FALLBACK_CSS } from "@/shared/constants/layout";

/**
 * Superficie Liquid Glass Regular (`liquid-glass.md › Cross-platform translation`):
 * - `blur(24px) saturate(1.4)` con relleno translúcido y borde de 1px.
 * - Respeta `prefers-reduced-transparency` y `prefers-contrast: more` cayendo a superficie opaca.
 */
export const liquidGlassRegular = {
  bg: { base: "bg.surface", md: "bg.surface/88" },
  backdropFilter: { base: "none", md: "blur(24px) saturate(1.4)" },
  borderWidth: { base: "0", md: "1px" },
  borderBottomWidth: "1px",
  borderColor: "border.default",
  borderRadius: { base: "none", md: "card" },
  boxShadow: { base: "none", md: "xl" },
  css: {
    "@media (min-width: 768px)": {
      WebkitBackdropFilter: "blur(24px) saturate(1.4)",
    },
    ...GLASS_FALLBACK_CSS,
  },
} as const;

/** Posicionamiento Place Card (`maps.md › Place cards` y `layout.md › Visual hierarchy`). */
export const placeCardAnchor = {
  position: { base: "relative", md: "absolute" },
  top: { base: "auto", md: "3", lg: "5" },
  left: { base: "auto", md: "3", lg: "5" },
  right: { base: "auto", md: "auto" },
  w: { base: "full", md: "336px", lg: "356px" },
  zIndex: 2,
} as const;
