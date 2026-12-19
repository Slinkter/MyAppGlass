"use client";

import { GLASS_FALLBACK_CSS } from "@/shared/constants/layout";

/**
 * Superficie de tarjeta flotante sobre el mapa: casi opaca (`bg.surface` al 88 %).
 * El desenfoque del fondo aparece solo desde `md`; en móvil la superficie es sólida.
 * Con transparencia o contraste reducidos (`GLASS_FALLBACK_CSS`) queda opaca del todo.
 */
export const floatingCardSurface = {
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

/** Posicionamiento de la tarjeta flotante: flujo normal en móvil, superpuesta sobre el mapa desde `md`. */
export const floatingCardAnchor = {
  position: { base: "relative", md: "absolute" },
  top: { base: "auto", md: "3", lg: "5" },
  left: { base: "auto", md: "3", lg: "5" },
  right: { base: "auto", md: "auto" },
  w: { base: "full", md: "336px", lg: "356px" },
  zIndex: 2,
} as const;
