/**
 * @file projectLayoutLabData.ts
 * @description Datos reales de Residencial Palmer (/proyectos/14) y catálogo de 10 variantes
 * completas de layout + estilo visual (Glassmorphism, Neon, Bento, Editorial, Brutalismo, etc.).
 */

import { PALMER_PHOTOS } from "./projectCatalogLabData";

export const PALMER_PROJECT = {
  id: "14",
  residencial: "Residencial Palmer",
  client: "Grupo DYM Constructora S.A.C.",
  address: "Breña, Lima",
  year: "2025",
  lat: -12.0564,
  lng: -77.0512,
  scope: "Ventanas corredizas, mamparas templadas, barandas y cerramientos de fachada en aluminio 6063-T5.",
  photos: PALMER_PHOTOS,
} as const;

export type ProjectLayoutStyleId =
  | "editorial-cinema-tabs"
  | "glassmorphism"
  | "dark-neon"
  | "editorial-magazine"
  | "bento-pro"
  | "split-sticky"
  | "swiss-brutalist"
  | "cinema-dark"
  | "scandi-minimal"
  | "animated-tabs"
  | "marino-luxury";

export interface ProjectLayoutStyleMeta {
  id: ProjectLayoutStyleId;
  number: string;
  name: string;
  styleTag: string;
  summary: string;
}

export const PROJECT_LAYOUT_STYLES: readonly ProjectLayoutStyleMeta[] = [
  {
    id: "editorial-cinema-tabs",
    number: "11",
    name: "Editorial + Cinema + Foto/Mapa",
    styleTag: "Combinación elegida · 03 + 07 + 09",
    summary: "Estructura editorial limpia (03), visor principal con galería y tira horizontal (07) y botón animado para alternar entre Foto principal y Mapa (09).",
  },
  {
    id: "glassmorphism",
    number: "01",
    name: "Glassmorphism Arquitectónico",
    styleTag: "Vidrio esmerilado · Blur",
    summary: "Superficies translúcidas con backdrop-filter sobre fondo marino/hielo, hero flotante, ficha y mapa integrados.",
  },
  {
    id: "dark-neon",
    number: "02",
    name: "Dark Neon / Cyber-Studio",
    styleTag: "Oscuro · Acentos Neón",
    summary: "Estética nocturna de alto contraste con bordes luminosos cian/coral, tipografía técnica y galería reactiva.",
  },
  {
    id: "editorial-magazine",
    number: "03",
    name: "Editorial Revista (ArchDaily)",
    styleTag: "Panorámico · Serif",
    summary: "Hero 21:9 a ancho completo, metadatos en 4 columnas con líneas finas, galería asimétrica y mapa al cierre.",
  },
  {
    id: "bento-pro",
    number: "04",
    name: "Bento Grid Pro",
    styleTag: "Modular · Apple/Linear",
    summary: "Una sola cuadrícula Bento unificada: portada 2×2, bloque de datos, mapa embebido y tomas de obra.",
  },
  {
    id: "split-sticky",
    number: "05",
    name: "Split 50/50 Fijo",
    styleTag: "Ficha Sticky + Scroll",
    summary: "Izquierda fija con título, datos, WhatsApp y mapa; derecha con galería vertical grande a sangre.",
  },
  {
    id: "swiss-brutalist",
    number: "06",
    name: "Brutalismo Suizo",
    styleTag: "Grid técnico · 0 sombras",
    summary: "Líneas sólidas de 1.5 px, numeración gigante en mono (14 / 2025) y bloques con precisión de plano.",
  },
  {
    id: "cinema-dark",
    number: "07",
    name: "Cinema Full-Bleed",
    styleTag: "Inmersivo · Filmstrip",
    summary: "Visor cinematográfico 16:9 con crossfade Motion, tira de miniaturas abajo y ficha + mapa al costado.",
  },
  {
    id: "scandi-minimal",
    number: "08",
    name: "Minimalismo Escandinavo",
    styleTag: "Aire · Calma · Hielo",
    summary: "Respiro generoso, superficies suaves en azul hielo, fotografías 4:5 sin peso visual y mapa limpio.",
  },
  {
    id: "animated-tabs",
    number: "09",
    name: "Pestañas Animadas Pro",
    styleTag: "Cero fatiga · Móvil + Web",
    summary: "Selector segmentado animado (Resumen · Galería · Mapa) que mantiene todo a un clic sin scroll infinito.",
  },
  {
    id: "marino-luxury",
    number: "10",
    name: "Lujo Arquitectónico Marino",
    styleTag: "Marca v2 · Museo",
    summary: "Base marino profundo (#0B1F4B), serif Lora en blanco, acento coral preciso y encuadre tipo exposición.",
  },
] as const;
