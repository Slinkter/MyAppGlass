/**
 * @file windowIcons.tsx
 * @description Íconos referenciales de vidrio y accesorios de ventana. Trazo con `currentColor`.
 */

import React from "react";
import { chakra } from "@chakra-ui/react";

const Icon: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <chakra.svg
    viewBox="0 0 48 48"
    boxSize="12"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    color="text.heading"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </chakra.svg>
);

/** Paño simple con sus reflejos. */
export const GlassIcon = () => (
  <Icon>
    <rect x="9" y="6" width="30" height="36" rx="2" />
    <path d="M15 20l9-9M15 29l15-15" />
  </Icon>
);

/** Dos paños unidos por la lámina intermedia. */
export const LaminatedGlassIcon = () => (
  <Icon>
    <rect x="9" y="6" width="12" height="36" rx="1" />
    <rect x="27" y="6" width="12" height="36" rx="1" />
    <path d="M24 6v36" strokeDasharray="3 4" />
  </Icon>
);

/** Paño con marcas de calor: tratamiento térmico. */
export const TemperedGlassIcon = () => (
  <Icon>
    <rect x="9" y="6" width="30" height="36" rx="2" />
    <path d="M24 14l8 4v7c0 5-4 8-8 9-4-1-8-4-8-9v-7z" />
  </Icon>
);

/** Paño con grano: arenado. */
export const FrostedGlassIcon = () => (
  <Icon>
    <rect x="9" y="6" width="30" height="36" rx="2" />
    <path d="M16 14h.01M24 17h.01M32 13h.01M18 24h.01M29 25h.01M15 33h.01M24 31h.01M33 35h.01M22 38h.01" strokeWidth="3" />
  </Icon>
);

/** Seguro de hoja: base atornillada y aleta. */
export const LockIcon = () => (
  <Icon>
    <rect x="14" y="6" width="14" height="36" rx="4" />
    <path d="M21 12h.01M21 36h.01" strokeWidth="3" />
    <path d="M21 24h17" strokeWidth="5" />
  </Icon>
);

/** Felpa: tira con cerdas. */
export const FeltIcon = () => (
  <Icon>
    <rect x="6" y="30" width="36" height="8" rx="2" />
    <path d="M10 30l-2-15M16 30l-1-17M22 30V12M28 30l1-18M34 30l2-16M40 30l2-14" />
  </Icon>
);

/** Garrucha simple: rueda en su caja, sobre el riel. */
export const RollerIcon = () => (
  <Icon>
    <path d="M8 26V14a3 3 0 013-3h26a3 3 0 013 3v12" />
    <circle cx="24" cy="27" r="10" />
    <circle cx="24" cy="27" r="2" />
    <path d="M6 41h36" />
  </Icon>
);
