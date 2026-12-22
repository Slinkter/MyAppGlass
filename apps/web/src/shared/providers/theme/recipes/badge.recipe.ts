import { defineRecipe } from "@chakra-ui/react";

/**
 * Receta propia para Badge: variantes semánticas v2 (`neutral`, `ink`, `success`, `warning`,
 * `danger`, `info`) y píldoras `chip*` / `state*` unificadas sin alterar `subtle`/`outline`/`solid`.
 */
const chipBase = {
  minH: "7",
  px: "3",
  borderRadius: "full",
  fontSize: "xs",
  fontWeight: "600",
  letterSpacing: "normal",
  textTransform: "none",
  borderWidth: "1px",
  borderColor: "border.warm",
} as const;

const chipNeutral = { ...chipBase, bg: "bg.subtle", color: "text.body" };
const chipSuccess = { ...chipBase, bg: "status.successSoft", color: "status.successText", borderColor: "status.successBorder" };
const chipWarning = { ...chipBase, bg: "status.warningSoft", color: "status.warningText", borderColor: "status.warningBorder" };
const chipDanger = { ...chipBase, bg: "status.dangerSoft", color: "status.dangerText", borderColor: "status.dangerBorder" };
const chipInfo = { ...chipBase, bg: "status.infoSoft", color: "status.infoText", borderColor: "status.infoBorder" };

export const badgeRecipe = defineRecipe({
  variants: {
    variant: {
      chip: chipNeutral,
      chipInk: { ...chipBase, bg: "brand.ink", color: "white", borderColor: "brand.ink", _dark: { bg: "white", color: "brand.ink", borderColor: "white" } },
      chipSuccess,
      chipWarning,
      chipDanger,
      chipInfo,
      neutral: {
        bg: "bg.subtle",
        color: "text.body",
        borderWidth: "1px",
        borderColor: "border.default",
      },
      ink: {
        bg: "bg.tint",
        color: "accent.ink",
        borderWidth: "1px",
        borderColor: "border.default",
      },
      inkSolid: {
        bg: "accent.ink",
        color: "accent.inkContrast",
      },
      success: {
        bg: "status.successSoft",
        color: "status.successText",
        borderWidth: "1px",
        borderColor: "status.successBorder",
      },
      warning: {
        bg: "status.warningSoft",
        color: "status.warningText",
        borderWidth: "1px",
        borderColor: "status.warningBorder",
      },
      danger: {
        bg: "status.dangerSoft",
        color: "status.dangerText",
        borderWidth: "1px",
        borderColor: "status.dangerBorder",
      },
      info: {
        bg: "status.infoSoft",
        color: "status.infoText",
        borderWidth: "1px",
        borderColor: "status.infoBorder",
      },
      /* Alias semánticos de estado de presupuesto (comparten la definición `chip*`). */
      stateDraft: chipNeutral,
      stateActive: chipInfo,
      stateWon: chipSuccess,
      stateAttention: chipWarning,
      stateLost: chipDanger,
    },
  },
});
