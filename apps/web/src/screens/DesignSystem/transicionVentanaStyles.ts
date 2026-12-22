/**
 * @file transicionVentanaStyles.ts
 * @description Reglas CSS de View Transitions y keyframes para las 10 variantes del laboratorio
 * escritorio `/design-system/transicion-ventana`. Respeta `prefers-reduced-motion`.
 */

export type TransitionVariantId =
  | "shared-photo"
  | "shared-photo-title"
  | "sliding-sash"
  | "split-reveal"
  | "frame-expand"
  | "clip-wipe"
  | "depth-crossfade"
  | "sheet-lift"
  | "brand-curtain"
  | "dry-cascade";

export interface TransitionVariantMeta {
  id: TransitionVariantId;
  number: string;
  name: string;
  tag: string;
  summary: string;
  tech: string;
  recommended?: boolean;
}

export const TRANSITION_VARIANTS: readonly TransitionVariantMeta[] = [
  {
    id: "shared-photo",
    number: "01",
    name: "Morph de foto compartida",
    tag: "Shared Element",
    summary: "La foto de la card viaja y crece hasta ocupar el escenario izquierdo; la ficha entra limpia a la derecha.",
    tech: "ViewTransition name + share (0 KB)",
    recommended: true,
  },
  {
    id: "shared-photo-title",
    number: "02",
    name: "Morph doble (foto + título)",
    tag: "Shared Element ×2",
    summary: "Tanto la imagen como el título «Ventana» se desplazan a su posición final y luego aparecen las series.",
    tech: "2× ViewTransition name + share (0 KB)",
  },
  {
    id: "sliding-sash",
    number: "03",
    name: "Hoja corrediza horizontal",
    tag: "Direccional",
    summary: "La grilla sale hacia la izquierda y el detalle entra desde la derecha como una hoja de ventana corrediza.",
    tech: "ViewTransition translateX + opacity",
  },
  {
    id: "split-reveal",
    number: "04",
    name: "Apertura en 2 columnas",
    tag: "Split Layout",
    summary: "La galería entra con escala sutil (0,97 → 1) y la columna de texto entra 70 ms después desde abajo.",
    tech: "ViewTransition + cascada por columna",
  },
  {
    id: "frame-expand",
    number: "05",
    name: "Expansión de marco",
    tag: "Container Morph",
    summary: "El marco completo de la card se expande hasta el ancho del escenario conservando la proporción 4:3.",
    tech: "ViewTransition name en contenedor",
  },
  {
    id: "clip-wipe",
    number: "06",
    name: "Cortina geométrica",
    tag: "Clip-Path",
    summary: "Revelación arquitectónica limpia de izquierda a derecha mediante clip-path inset.",
    tech: "ViewTransition clip-path inset",
  },
  {
    id: "depth-crossfade",
    number: "07",
    name: "Profundidad editorial",
    tag: "Escala + Opacidad",
    summary: "El catálogo retrocede levemente (0,985) mientras la página del servicio emerge al frente (1,015 → 1).",
    tech: "ViewTransition scale + opacity",
  },
  {
    id: "sheet-lift",
    number: "08",
    name: "Lámina ascendente",
    tag: "Ficha técnica",
    summary: "El detalle sube 32 px desde abajo como un plano arquitectónico que se coloca sobre el catálogo.",
    tech: "ViewTransition translateY",
  },
  {
    id: "brand-curtain",
    number: "09",
    name: "Velo marino / hielo",
    tag: "Cortina de marca",
    summary: "Un barrido rápido con color de marca cruza el escenario y descubre el detalle ya montado.",
    tech: "Overlay CSS + ViewTransition",
  },
  {
    id: "dry-cascade",
    number: "10",
    name: "Cruce seco + cascada interna",
    tag: "Minimalista",
    summary: "Fundido corto (150 ms) sin mover la página completa; solo se revelan foto, título y selector.",
    tech: "Crossfade + staggered CSS",
  },
];

export function buildLabTransitionCss(slowMotion: boolean): string {
  const factor = slowMotion ? 2.5 : 1;
  const ms = (n: number) => `${Math.round(n * factor)}ms`;
  const ease = "cubic-bezier(0.22, 1, 0.36, 1)";

  return `
    /* Shared Element Morph (01, 02, 05) */
    ::view-transition-group(.lab-morph) {
      animation-duration: ${ms(420)};
      animation-timing-function: ${ease};
    }
    ::view-transition-old(.lab-morph),
    ::view-transition-new(.lab-morph) {
      animation-duration: ${ms(420)};
      animation-timing-function: ${ease};
      height: 100%;
      object-fit: cover;
    }

    ::view-transition-group(.lab-frame) {
      animation-duration: ${ms(440)};
      animation-timing-function: ${ease};
    }
    ::view-transition-old(.lab-frame),
    ::view-transition-new(.lab-frame) {
      animation-duration: ${ms(360)};
      animation-timing-function: ${ease};
    }

    /* 03 · Hoja corrediza horizontal */
    @keyframes labSashOutFwd { from { opacity: 1; transform: translateX(0); } to { opacity: 0; transform: translateX(-36px); } }
    @keyframes labSashInFwd  { from { opacity: 0; transform: translateX(36px); } to { opacity: 1; transform: translateX(0); } }
    @keyframes labSashOutBck { from { opacity: 1; transform: translateX(0); } to { opacity: 0; transform: translateX(36px); } }
    @keyframes labSashInBck  { from { opacity: 0; transform: translateX(-36px); } to { opacity: 1; transform: translateX(0); } }

    ::view-transition-old(.lab-sash-fwd) { animation: ${ms(220)} ease-in both labSashOutFwd; }
    ::view-transition-new(.lab-sash-fwd) { animation: ${ms(380)} ${ease} both labSashInFwd; }
    ::view-transition-old(.lab-sash-bck) { animation: ${ms(220)} ease-in both labSashOutBck; }
    ::view-transition-new(.lab-sash-bck) { animation: ${ms(380)} ${ease} both labSashInBck; }

    /* 06 · Cortina geométrica clip-path */
    @keyframes labClipInFwd  { from { clip-path: inset(0 100% 0 0); opacity: 0.9; } to { clip-path: inset(0 0 0 0); opacity: 1; } }
    @keyframes labClipInBck  { from { clip-path: inset(0 0 0 100%); opacity: 0.9; } to { clip-path: inset(0 0 0 0); opacity: 1; } }
    @keyframes labFadeOut    { from { opacity: 1; } to { opacity: 0; } }
    @keyframes labFadeIn     { from { opacity: 0; } to { opacity: 1; } }

    ::view-transition-old(.lab-clip-fwd) { animation: ${ms(200)} ease-in both labFadeOut; }
    ::view-transition-new(.lab-clip-fwd) { animation: ${ms(400)} ${ease} both labClipInFwd; }
    ::view-transition-old(.lab-clip-bck) { animation: ${ms(200)} ease-in both labFadeOut; }
    ::view-transition-new(.lab-clip-bck) { animation: ${ms(400)} ${ease} both labClipInBck; }

    /* 07 · Profundidad editorial */
    @keyframes labDepthOut { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(0.975); } }
    @keyframes labDepthIn  { from { opacity: 0; transform: scale(1.02); } to { opacity: 1; transform: scale(1); } }

    ::view-transition-old(.lab-depth) { animation: ${ms(220)} ease-in both labDepthOut; }
    ::view-transition-new(.lab-depth) { animation: ${ms(380)} ${ease} both labDepthIn; }

    /* 08 · Lámina ascendente */
    @keyframes labLiftOutFwd { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-14px); } }
    @keyframes labLiftInFwd  { from { opacity: 0; transform: translateY(34px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes labLiftOutBck { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(24px); } }
    @keyframes labLiftInBck  { from { opacity: 0; transform: translateY(-16px); } to { opacity: 1; transform: translateY(0); } }

    ::view-transition-old(.lab-lift-fwd) { animation: ${ms(200)} ease-in both labLiftOutFwd; }
    ::view-transition-new(.lab-lift-fwd) { animation: ${ms(380)} ${ease} both labLiftInFwd; }
    ::view-transition-old(.lab-lift-bck) { animation: ${ms(200)} ease-in both labLiftOutBck; }
    ::view-transition-new(.lab-lift-bck) { animation: ${ms(340)} ${ease} both labLiftInBck; }

    /* 10 · Cruce seco */
    ::view-transition-old(.lab-dry) { animation: ${ms(150)} ease-in both labFadeOut; }
    ::view-transition-new(.lab-dry) { animation: ${ms(220)} ease-out both labFadeIn; }

    /* Animaciones internas de entrada (04 Split Reveal y 10 Cascada interna) */
    @keyframes labColMedia { from { opacity: 0; transform: scale(0.97); } to { opacity: 1; transform: scale(1); } }
    @keyframes labColCopy  { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes labCurtainSweep {
      0%   { transform: translateX(-100%); opacity: 0.96; }
      45%  { transform: translateX(0%); opacity: 0.98; }
      100% { transform: translateX(100%); opacity: 0.96; }
    }

    .lab-split-media { animation: labColMedia ${ms(360)} ${ease} both; }
    .lab-split-copy  { animation: labColCopy ${ms(360)} ${ease} ${ms(70)} both; }

    .lab-cascade-1 { animation: labColCopy ${ms(280)} ${ease} ${ms(30)} both; }
    .lab-cascade-2 { animation: labColCopy ${ms(280)} ${ease} ${ms(90)} both; }
    .lab-cascade-3 { animation: labColCopy ${ms(280)} ${ease} ${ms(150)} both; }

    .lab-curtain-bar {
      animation: labCurtainSweep ${ms(440)} ${ease} forwards;
    }

    @media (prefers-reduced-motion: reduce) {
      .lab-split-media,
      .lab-split-copy,
      .lab-cascade-1,
      .lab-cascade-2,
      .lab-cascade-3,
      .lab-curtain-bar {
        animation: none !important;
      }
    }
  `;
}
