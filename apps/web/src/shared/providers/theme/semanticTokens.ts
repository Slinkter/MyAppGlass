/**
 * @file semanticTokens.ts
 * @description Tokens semánticos dependientes del tema (claro/oscuro) para Aura v2.
 */

export const semanticTokens = {
  colors: {
    /* Fondo blanco decidido por el dueño (2026-11-09); modo oscuro en Titanio Oscuro (2026-12-21). */
    "bg.page": { value: { _light: "white", _dark: "{colors.titanio.950}" } },
    "bg.section": { value: { _light: "white", _dark: "{colors.titanio.900}" } },
    "bg.surface": { value: { _light: "white", _dark: "{colors.titanio.800}" } },
    "bg.subtle": { value: { _light: "{colors.hielo.100}", _dark: "{colors.titanio.900}" } },
    /* Bloque destacado: azul hielo. */
    "bg.tint": { value: { _light: "{colors.hielo.200}", _dark: "{colors.titanio.800}" } },
    "bg.hielo": { value: { _light: "{colors.hielo.200}", _dark: "{colors.titanio.700}" } },
    "bg.inverse": { value: { _light: "{colors.marino.800}", _dark: "{colors.hielo.200}" } },
    "fg.onInverse": { value: { _light: "white", _dark: "{colors.marino.800}" } },
    /* Coral: acento unico. En texto, usar solo tamano grande o accent.coralText. */
    "accent.coral": { value: { _light: "{colors.coral.500}", _dark: "{colors.coral.400}" } },
    "accent.coralText": { value: { _light: "{colors.coral.600}", _dark: "{colors.coral.400}" } },
    /* Texto sobre fondo coral: marino (5,2:1); el blanco solo da 3,05:1. */
    "accent.onCoral": { value: "{colors.marino.800}" },

    // Brand
    "brand.primary": { value: { _light: "{colors.marino.800}", _dark: "white" } },
    "accent.ink": { value: { _light: "{colors.brand.ink}", _dark: "white" } },
    "accent.inkContrast": { value: { _light: "white", _dark: "{colors.brand.ink}" } },

    "surface.card": { value: "{colors.bg.surface}" },
    "surface.container": { value: { _light: "white", _dark: "{colors.titanio.800}" } },
    "surface.icon": { value: { _light: "{colors.hielo.100}", _dark: "{colors.titanio.800}" } },
    "surface.iconHover": { value: { _light: "{colors.hielo.200}", _dark: "{colors.titanio.700}" } },

    // Borders (escala line / line-strong en claro; titanio.* en oscuro según apps/web/DESIGN.md)
    "border.default": { value: { _light: "{colors.brand.line}", _dark: "{colors.titanio.border}" } },
    "border.input": { value: { _light: "{colors.brand.lineInput}", _dark: "{colors.titanio.borderInput}" } },
    "border.inputHover": { value: { _light: "{colors.brand.ink}", _dark: "whiteAlpha.800" } },
    "border.emphasized": { value: { _light: "{colors.brand.lineInput}", _dark: "{colors.titanio.borderInput}" } },
    "border.subtle": { value: { _light: "{colors.hielo.200}", _dark: "{colors.titanio.border}" } },
    "border.strong": { value: { _light: "{colors.brand.lineStrong}", _dark: "{colors.titanio.borderStrong}" } },
    "border.warm": { value: { _light: "{colors.brand.line}", _dark: "{colors.titanio.border}" } },
    "border.warmStrong": { value: { _light: "{colors.brand.lineStrong}", _dark: "{colors.titanio.borderStrong}" } },
    "border.line": { value: { _light: "{colors.brand.line}", _dark: "{colors.titanio.border}" } },
    "border.lineStrong": { value: { _light: "{colors.brand.lineStrong}", _dark: "{colors.titanio.borderStrong}" } },
    "border.line-strong": { value: { _light: "{colors.brand.lineStrong}", _dark: "{colors.titanio.borderStrong}" } },
    line: { value: { _light: "{colors.brand.line}", _dark: "{colors.titanio.border}" } },
    "line-strong": { value: { _light: "{colors.brand.lineStrong}", _dark: "{colors.titanio.borderStrong}" } },
    lineStrong: { value: { _light: "{colors.brand.lineStrong}", _dark: "{colors.titanio.borderStrong}" } },

    // Status Borders
    "status.dangerBorder": { value: "rgba(248, 113, 113, 0.25)" },
    "status.warningBorder": { value: "rgba(245, 158, 11, 0.3)" },
    "status.successBorder": { value: "rgba(52, 211, 153, 0.3)" },

    // Status Text (contraste >= 4.5:1 sobre blanco y fondos Soft en claro y oscuro, WCAG 1.4.3)
    "status.dangerText": { value: { _light: "{colors.statusFg.dangerLight}", _dark: "{colors.statusFg.dangerDark}" } },
    "status.successText": { value: { _light: "{colors.statusFg.successLight}", _dark: "{colors.statusFg.successDark}" } },
    "status.warningText": { value: { _light: "{colors.statusFg.warningLight}", _dark: "{colors.statusFg.warningDark}" } },
    "status.infoText": { value: { _light: "{colors.statusFg.infoLight}", _dark: "{colors.statusFg.infoDark}" } },
    // Texto de error de Field/Input: el rojo por defecto de Chakra (red.500) da 3,76:1 sobre blanco
    fg: { error: { value: "{colors.status.dangerText}" } },

    // Focus (>= 3:1 sobre el fondo en ambos temas, WCAG 1.4.11)
    "ring.primary": { value: { _light: "{colors.marino.700}", _dark: "{colors.hielo.300}" } },

    // Material Design 3 State Layers (capas tonales sobre superficie: hover 8%, focus 10%, pressed 10%)
    "state.hover": { value: { _light: "rgba(11, 31, 75, 0.08)", _dark: "rgba(255, 255, 255, 0.08)" } },
    "state.focus": { value: { _light: "rgba(11, 31, 75, 0.10)", _dark: "rgba(255, 255, 255, 0.10)" } },
    "state.pressed": { value: { _light: "rgba(11, 31, 75, 0.10)", _dark: "rgba(255, 255, 255, 0.10)" } },
    "state.drag": { value: { _light: "rgba(11, 31, 75, 0.16)", _dark: "rgba(255, 255, 255, 0.16)" } },

    // Text (marino en claro; titanio.* y hielo.200 en oscuro)
    "text.body": { value: { _light: "{colors.brand.inkSoft}", _dark: "{colors.hielo.200}" } },
    "text.heading": { value: { _light: "{colors.brand.ink}", _dark: "{colors.titanio.text}" } },
    "text.muted": { value: { _light: "{colors.brand.grisTexto}", _dark: "{colors.titanio.textMuted}" } },
    "text.accent": { value: { _light: "{colors.marino.600}", _dark: "{colors.hielo.300}" } },

    /* Hoja del presupuesto (diseño de Figma, nodos 21:2 y 21:142). La hoja es papel: no cambia con el modo oscuro.
       Mapeo Figma → marca v2: navy→marino, red→coral, soft→grisTexto, line→line, tint→gris neutro (el dueño no quiere fondos celestes), ink→marino.
       Para copiar los valores exactos de Figma, solo se cambian estas referencias. */
    sheet: {
      paper: { value: "white" },
      ink: { value: "{colors.brand.ink}" },
      soft: { value: "{colors.brand.grisTexto}" },
      line: { value: "{colors.brand.line}" },
      tint: { value: "{colors.primary.100}" },
      navy: { value: "{colors.marino.800}" },
      /* El coral solo va en texto grande (el título PRESUPUESTO de 28 px). */
      red: { value: "{colors.coral.500}" },
    },

    // Payment
    payment: {
      yape: { value: "{colors.payment.yape}" },
    },
  },
};
