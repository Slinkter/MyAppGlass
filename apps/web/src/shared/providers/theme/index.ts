/**
 * @file index.ts
 * @description Aura Design System v2 - Chakra UI v3 Core Configuration.
 * Single source of truth for design tokens, component recipes, and semantic themes.
 * Marca v2: Lora + Inter, marino, coral y azul hielo (ADR 0005), fondo blanco.
 */

import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";
import { tokens } from "./tokens";
import { recipes, slotRecipes } from "./recipes";
import { semanticTokens } from "./semanticTokens";

const focusVisibleSelectors = ["a", "button", '[role="button"]', "input", "select", "textarea", "summary", "[tabindex]"]
  .map((selector) => `${selector}:focus-visible`)
  .join(", ");

const config = defineConfig({
  cssVarsRoot: ":where(:root, :host)",
  globalCss: {
    ":where(:root, :host)": {
      "--chakra-colors-surface-card": "var(--chakra-colors-surface\\.card)",
      "--chakra-colors-border-default": "var(--chakra-colors-border\\.default)",
      // Sin este alias el foco queda del color del texto (blanco sobre blanco en el botón primario).
      "--chakra-colors-ring-primary": "var(--chakra-colors-ring\\.primary)",
    },
    "html, body": {
      margin: 0,
      padding: 0,
      bg: "bg.page",
      color: "text.body",
      // Solo dos propiedades (presupuesto de movimiento): el cambio de tema se desvanece en lugar de saltar.
      transitionProperty: "background-color, color",
      transitionDuration: "200ms",
      textRendering: "optimizeLegibility",
      touchAction: "manipulation",
    },
    // Las anclas de sección no deben quedar pegadas al borde superior al navegar con el chevron o el menú.
    "section[id]": {
      scrollMarginTop: "8",
    },
    [focusVisibleSelectors]: {
      _focusVisible: {
        outline: "2px solid",
        outlineColor: "ring.primary",
        outlineOffset: "2px",
      },
    },
    a: {
      _focusVisible: {
        outline: "2px solid",
        outlineColor: "ring.primary",
        outlineOffset: "2px",
        borderRadius: "sm",
      },
    },
  },
  conditions: {
    light: "[data-theme=light] &",
    dark: "[data-theme=dark] &",
  },
  theme: {
    tokens,
    semanticTokens,
    recipes,
    slotRecipes,
  },
});

export const system = createSystem(defaultConfig, config);

export * from "./tokens";
export * from "./recipes";
export * from "./semanticTokens";
