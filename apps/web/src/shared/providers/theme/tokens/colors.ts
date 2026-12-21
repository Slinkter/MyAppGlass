/**
 * @file colors.ts
 * @description Paletas y tokens de color crudos. Marca v2: marino, coral y azul hielo (ADR 0005). Único lugar con hex.
 */

export const colors = {
  /* Escalas de marca v2. 800 = color oficial. */
  /* Modo oscuro anterior (se conserva por compatibilidad). */
  noche: {
    900: { value: "#121212" },
    800: { value: "#1E1E1E" },
    700: { value: "#2A2A2A" },
  },
  /* Modo oscuro vigente: Titanio Oscuro / Aluminio Anodizado (2026-12-21). */
  titanio: {
    950: { value: "#0D0E11" },
    900: { value: "#14161A" },
    800: { value: "#1C1F24" },
    700: { value: "#2B3038" },
    border: { value: "#2B3038" },
    borderStrong: { value: "#4A5260" },
    /* Borde accesible para inputs y casillas (3.63:1 sobre titanio.800, WCAG 1.4.11). */
    borderInput: { value: "#6B7787" },
    text: { value: "#F3F5F7" },
    textMuted: { value: "#9BA3B0" },
  },
  marino: {
    50: { value: "#EEF2F8" },
    100: { value: "#D9E0EE" },
    200: { value: "#B3C0DB" },
    300: { value: "#8497BC" },
    400: { value: "#576E9B" },
    500: { value: "#334A73" },
    600: { value: "#1A3068" },
    700: { value: "#12285A" },
    800: { value: "#0B1F4B" },
    900: { value: "#07153A" },
  },
  hielo: {
    50: { value: "#F7F9FB" },
    100: { value: "#EDF4F9" },
    200: { value: "#DCEBF5" },
    300: { value: "#C3DAEA" },
    400: { value: "#9FBFD8" },
  },
  coral: {
    100: { value: "#FFE5E6" },
    300: { value: "#FFB3B6" },
    400: { value: "#FF8A8E" },
    500: { value: "#FF5A5F" },
    600: { value: "#BA2A31" },
  },
  primary: {
    50: { value: "#fafafa" },
    100: { value: "#f4f4f5" },
    200: { value: "#e4e4e7" },
    300: { value: "#d4d4d8" },
    400: { value: "#a1a1aa" },
    500: { value: "#71717a" },
    600: { value: "#52525b" },
    700: { value: "#3f3f46" },
    800: { value: "#27272a" },
    900: { value: "#18181b" },
  },
  brand: {
    whatsapp: { value: "#25D366" },
    whatsappHover: { value: "#1DAE54" },
    whatsappActive: { value: "#178B43" },
    // Tokens accesibles v2 (>= 4.5:1 con texto blanco) para prototipos en /design-system
    whatsappAccessible: { value: "#15803d" },
    whatsappAccessibleHover: { value: "#166534" },
    whatsappAccessibleActive: { value: "#14532d" },
    /* Marca v2 (docs/02-marca, ADR 0005). Los nombres ink* son alias de marino hasta migrar. */
    marino: { value: "#0B1F4B" },
    coral: { value: "#FF5A5F" },
    hielo: { value: "#DCEBF5" },
    /* Rojo para escribir sobre blanco (6,06:1). El coral puro solo va en texto grande. */
    coralText: { value: "#BA2A31" },
    /* Morado de Yape (círculo del ícono en la hoja del presupuesto). */
    yape: { value: "#9117A0" },
    /* Grises de la marca: texto secundario (5,9:1) y aluminio (bordes e íconos, no texto). */
    grisTexto: { value: "#5B6573" },
    aluminio: { value: "#8A94A0" },
    ink: { value: "#0B1F4B" },
    inkHover: { value: "#1A3068" },
    inkActive: { value: "#07153A" },
    inkSoft: { value: "#3B4A66" },
    /* Líneas frías derivadas del azul hielo. */
    line: { value: "#D5E0EA" },
    lineStrong: { value: "#B6C6D6" },
    /* Borde de campos y casillas: >= 3:1 (WCAG 1.4.11) sobre blanco y sobre el relleno hielo. */
    lineInput: { value: "#6B7F99" },
    /* Igual en modo oscuro: gris neutro (sin tinte azul) sobre #121212 y sobre el relleno de 6 %. */
    lineInputDark: { value: "#8A8A8A" },
  },
  status: {
    info: { value: "#38bdf8" },
    infoSoft: { value: "rgba(56, 189, 248, 0.1)" },
    infoSubtle: { value: "rgba(56, 189, 248, 0.12)" },
    infoBorder: { value: "rgba(56, 189, 248, 0.25)" },
    danger: { value: "#f87171" },
    dangerSoft: { value: "rgba(239, 68, 68, 0.1)" },
    success: { value: "#34d399" },
    successSoft: { value: "rgba(52, 211, 153, 0.1)" },
    warning: { value: "#fbbf24" },
    warningSoft: { value: "rgba(245, 158, 11, 0.1)" },
  },
  /* Texto de estado (>= 4,5:1 sobre blanco y sobre los fondos Soft). */
  statusFg: {
    dangerLight: { value: "#b91c1c" },
    dangerDark: { value: "#f87171" },
    successLight: { value: "#047857" },
    successDark: { value: "#34d399" },
    warningLight: { value: "#b45309" },
    warningDark: { value: "#fbbf24" },
    infoLight: { value: "#0369a1" },
    infoDark: { value: "#38bdf8" },
  },
  accent: {
    violet: { value: "#a855f7" },
    violetSoft: { value: "#a78bfa" },
  },
  overlay: {
    subtle: { value: "rgba(0, 0, 0, 0.04)" },
    faint: { value: "rgba(0, 0, 0, 0.08)" },
    dim: { value: "rgba(0, 0, 0, 0.3)" },
    scrim: { value: "rgba(0, 0, 0, 0.5)" },
    glass: { value: "rgba(0, 0, 0, 0.6)" },
    strong: { value: "rgba(0, 0, 0, 0.78)" },
  },
  payment: {
    yape: { value: "#9117A0" },
  },
};
