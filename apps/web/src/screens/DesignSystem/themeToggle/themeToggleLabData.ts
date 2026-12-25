/**
 * @file themeToggleLabData.ts
 * @description Catálogo de 10 variantes minimalistas para reemplazar `ThemeToggle.tsx`
 * manteniendo coherencia con Marca v2 (vidrio, aluminio, Marino, Azul Hielo y Titanio Oscuro).
 */

export type ThemeToggleVariantId =
  | "cristal-circular"
  | "segmentado-capsula"
  | "pildora-editorial"
  | "marco-aluminio"
  | "track-solar-lunar"
  | "minimal-ghost"
  | "circulo-marino"
  | "punto-editorial"
  | "split-texto"
  | "micro-dock-cristal";

export interface ThemeToggleVariantMeta {
  id: ThemeToggleVariantId;
  code: string;
  name: string;
  tagline: string;
  bestFor: string;
}

export const THEME_TOGGLE_VARIANTS: readonly ThemeToggleVariantMeta[] = [
  {
    id: "cristal-circular",
    code: "01",
    name: "Cristal Circular",
    tagline: "Botón circular de vidrio esmerilado con borde fino 1 px y transición limpia Sol/Luna.",
    bestFor: "Máxima ligereza visual",
  },
  {
    id: "segmentado-capsula",
    code: "02",
    name: "Cápsula Segmentada",
    tagline: "Dos iconos (Sol | Luna) con indicador activo en Marino; estado evidente al instante.",
    bestFor: "Claridad inmediata sin texto",
  },
  {
    id: "pildora-editorial",
    code: "03",
    name: "Píldora Editorial",
    tagline: "Vidrio esmerilado + icono sutil + etiqueta corta «Claro / Oscuro» en Inter 12 px.",
    bestFor: "Coherencia con chips Marca v2",
  },
  {
    id: "marco-aluminio",
    code: "04",
    name: "Marco de Aluminio",
    tagline: "Cuadrado redondeado arquitectónico (borderRadius card) que evoca perfil de aluminio.",
    bestFor: "Identidad geométrica de vidriería",
  },
  {
    id: "track-solar-lunar",
    code: "05",
    name: "Track Solar / Lunar",
    tagline: "Evolución minimalista del switch actual: riel fino con Sol y Luna integrados.",
    bestFor: "Familiaridad táctil mejorada",
  },
  {
    id: "minimal-ghost",
    code: "06",
    name: "Minimal Ghost",
    tagline: "Solo el icono en reposo, sin bordes ni caja; revela un halo suave al pasar el cursor.",
    bestFor: "Cero ruido sobre fotos y héroes",
  },
  {
    id: "circulo-marino",
    code: "07",
    name: "Círculo Marino Invertido",
    tagline: "Contraste alto y limpio: fondo Marino en modo claro y superficie clara en Titanio Oscuro.",
    bestFor: "Visibilidad alta sobre cualquier fondo",
  },
  {
    id: "punto-editorial",
    code: "08",
    name: "Punto Editorial Suizo",
    tagline: "Sin iconos: solo un punto cromático y texto tipográfico limpio «Claro» / «Oscuro».",
    bestFor: "Estética minimalista tipográfica",
  },
  {
    id: "split-texto",
    code: "09",
    name: "Split Claro / Oscuro",
    tagline: "Dos botones compactos con icono + texto; imposible dudar cómo cambiar de tema.",
    bestFor: "Máxima usabilidad para todo público",
  },
  {
    id: "micro-dock-cristal",
    code: "10",
    name: "Micro-Dock de Cristal",
    tagline: "Cápsula de vidrio esmerilado con sombra suave y pulso discreto del modo activo.",
    bestFor: "Esquina superior derecha flotante",
  },
] as const;
